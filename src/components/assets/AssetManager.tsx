import { useState } from 'react';
import { useLanguage } from '../../hooks/useLanguage';
import { delete_asset, list_assets, save_asset } from '../../db/assets';
import { AssetValidationError } from '../../services/asset.service';
import { ClipboardError, write_clipboard_text } from '../../services/clipboard.service';
import { create_asset_reference } from '../../services/markdown.service';
import { useWorkspaceStore } from '../../store/workspace-store';
import type { Asset } from '../../types/asset';
import { AssetItem } from './AssetItem';
import { AssetUploader } from './AssetUploader';

interface AssetManagerProps {
  on_insert: (asset: Asset) => void;
  is_collapsed: boolean;
  on_toggle_collapsed: () => void;
}

export function AssetManager({
  on_insert,
  is_collapsed,
  on_toggle_collapsed,
}: AssetManagerProps) {
  const { t } = useLanguage();
  const assets = useWorkspaceStore((state) => state.assets);
  const set_assets = useWorkspaceStore((state) => state.set_assets);
  const remove_asset = useWorkspaceStore((state) => state.remove_asset);
  const [is_uploading, set_uploading] = useState(false);
  const [error, set_error] = useState<string | null>(null);
  const [status_message, set_status_message] = useState<string | null>(null);

  async function refresh_assets() {
    set_assets(await list_assets());
  }

  async function handle_files(files: File[]) {
    set_error(null);
    set_status_message(null);
    set_uploading(true);

    try {
      for (const file of files) {
        await save_asset(file);
      }

      await refresh_assets();
    } catch (cause) {
      if (cause instanceof AssetValidationError) {
        set_error(
          cause.code === 'too_large'
            ? t('errors.assetTooLarge')
            : t('errors.assetInvalidType'),
        );
      } else {
        set_error(t('errors.assetUpload'));
      }
    } finally {
      set_uploading(false);
    }
  }

  async function handle_copy(asset: Asset) {
    set_error(null);
    set_status_message(null);

    const reference = create_asset_reference(asset.id);

    try {
      await write_clipboard_text(reference);
      set_status_message(t('assets.copied', { reference }));
    } catch (cause) {
      set_error(
        cause instanceof ClipboardError
          ? t('errors.clipboard')
          : t('errors.copyReference'),
      );
    }
  }

  async function handle_delete(asset_id: string) {
    set_error(null);
    set_status_message(null);

    try {
      await delete_asset(asset_id);
      remove_asset(asset_id);
    } catch {
      set_error(t('errors.assetDelete'));
    }
  }

  if (is_collapsed) {
    return (
      <aside
        id="assets-panel"
        className="flex h-full min-h-0 min-w-0 flex-row items-center justify-center gap-3 overflow-hidden rounded-2xl border border-line bg-surface px-3 py-2 lg:flex-col lg:px-0 lg:py-3"
      >
        <button
          type="button"
          className="button-base button-ghost size-8 p-0"
          aria-label={t('assets.expandPanel')}
          aria-expanded={false}
          aria-controls="assets-panel"
          onClick={on_toggle_collapsed}
        >
          <span aria-hidden="true" className="text-lg leading-none">
            ›
          </span>
        </button>
        <span className="caption-4 uppercase tracking-widest text-ink-subtle lg:[writing-mode:vertical-rl]">
          {t('assets.images')}
        </span>
      </aside>
    );
  }

  return (
    <aside
      id="assets-panel"
      className="flex h-full min-h-0 min-w-0 flex-col overflow-hidden rounded-2xl border border-line bg-surface"
    >
      <div className="flex items-center justify-between border-b border-line px-4 py-3">
        <h2 className="title-3 text-ink">{t('assets.title')}</h2>
        <div className="flex items-center gap-2">
          <span className="caption-4 text-ink-subtle">{assets.length}</span>
          <button
            type="button"
            className="button-base button-ghost size-8 p-0"
            aria-label={t('assets.collapsePanel')}
            aria-expanded={true}
            aria-controls="assets-panel"
            onClick={on_toggle_collapsed}
          >
            <span aria-hidden="true" className="text-lg leading-none">
              ‹
            </span>
          </button>
        </div>
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4">
        <AssetUploader on_files={handle_files} is_uploading={is_uploading} />

        {error ? (
          <p className="caption-2 text-danger" role="alert">
            {error}
          </p>
        ) : null}

        {status_message ? (
          <p className="caption-2 text-ink-muted" role="status">
            {status_message}
          </p>
        ) : null}

        {assets.length === 0 ? (
          <div className="rounded-xl border border-line bg-surface-muted p-4">
            <p className="title-4 text-ink">{t('assets.emptyTitle')}</p>
            <p className="body-6 mt-1 text-ink-muted">
              {t('assets.emptyDescription')}
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {assets.map((asset) => (
              <AssetItem
                key={asset.id}
                asset={asset}
                on_insert={on_insert}
                on_copy={handle_copy}
                on_delete={handle_delete}
              />
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}
