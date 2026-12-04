import { useAssetUrl } from '../../hooks/useAssetUrl';
import { useLanguage } from '../../hooks/useLanguage';
import { format_file_size } from '../../services/asset.service';
import type { Asset } from '../../types/asset';

interface AssetItemProps {
  asset: Asset;
  on_insert: (asset: Asset) => void;
  on_copy: (asset: Asset) => void;
  on_delete: (asset_id: string) => void;
}

export function AssetItem({ asset, on_insert, on_copy, on_delete }: AssetItemProps) {
  const object_url = useAssetUrl(asset.id);
  const { t } = useLanguage();

  return (
    <article className="flex flex-col gap-3 rounded-xl border border-line p-3">
      <div className="flex items-start gap-3">
        {object_url ? (
          <img
            src={object_url}
            alt={asset.name}
            className="size-16 shrink-0 rounded-lg bg-surface-muted object-cover"
          />
        ) : (
          <div className="size-16 shrink-0 animate-pulse rounded-lg bg-surface-muted" aria-hidden="true" />
        )}
        <div className="min-w-0">
          <p className="title-4 truncate text-ink" title={asset.name}>
            {asset.name}
          </p>
          <p className="caption-2 mt-1 text-ink-subtle">{format_file_size(asset.size)}</p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          className="button-base button-secondary flex-1"
          onClick={() => on_insert(asset)}
        >
          {t('assets.insert')}
        </button>
        <button
          type="button"
          className="button-base button-secondary flex-1"
          onClick={() => on_copy(asset)}
        >
          {t('assets.copyReference')}
        </button>
        <button
          type="button"
          className="button-base button-ghost text-danger hover:bg-danger/10 focus-visible:outline-danger"
          onClick={() => on_delete(asset.id)}
        >
          {t('assets.delete')}
        </button>
      </div>
    </article>
  );
}
