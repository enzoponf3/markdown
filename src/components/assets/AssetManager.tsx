import { useState } from 'react';
import { delete_asset, list_assets, save_asset } from '../../db/assets';
import { useWorkspaceStore } from '../../store/workspace-store';
import type { Asset } from '../../types/asset';
import { AssetItem } from './AssetItem';
import { AssetUploader } from './AssetUploader';

interface AssetManagerProps {
  on_insert: (asset: Asset) => void;
}

export function AssetManager({ on_insert }: AssetManagerProps) {
  const assets = useWorkspaceStore((state) => state.assets);
  const set_assets = useWorkspaceStore((state) => state.set_assets);
  const remove_asset = useWorkspaceStore((state) => state.remove_asset);
  const [is_uploading, set_uploading] = useState(false);
  const [error, set_error] = useState<string | null>(null);

  async function refresh_assets() {
    set_assets(await list_assets());
  }

  async function handle_files(files: File[]) {
    set_error(null);
    set_uploading(true);

    try {
      for (const file of files) {
        await save_asset(file);
      }

      await refresh_assets();
    } catch (cause) {
      set_error(cause instanceof Error ? cause.message : 'The image could not be uploaded.');
    } finally {
      set_uploading(false);
    }
  }

  async function handle_delete(asset_id: string) {
    set_error(null);

    try {
      await delete_asset(asset_id);
      remove_asset(asset_id);
    } catch (cause) {
      set_error(cause instanceof Error ? cause.message : 'The image could not be deleted.');
    }
  }

  return (
    <aside className="flex h-full min-h-0 min-w-0 flex-col overflow-hidden rounded-2xl border border-neutral-200 bg-white">
      <div className="flex items-center justify-between border-b border-neutral-200 px-4 py-3">
        <h2 className="title-3 text-neutral-900">Assets</h2>
        <span className="caption-4 text-neutral-500">{assets.length}</span>
      </div>
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto p-4">
        <AssetUploader on_files={handle_files} is_uploading={is_uploading} />

        {error ? (
          <p className="caption-2 text-red-700" role="alert">
            {error}
          </p>
        ) : null}

        {assets.length === 0 ? (
          <div className="rounded-xl border border-neutral-200 bg-neutral-50 p-4">
            <p className="title-4 text-neutral-900">No images yet</p>
            <p className="body-6 mt-1 text-neutral-600">
              Drop an image to build a reference you can insert into the article.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {assets.map((asset) => (
              <AssetItem
                key={asset.id}
                asset={asset}
                on_insert={on_insert}
                on_delete={handle_delete}
              />
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}
