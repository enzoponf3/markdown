import { useAssetUrl } from '../../hooks/useAssetUrl';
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

  return (
    <article className="flex flex-col gap-3 rounded-xl border border-neutral-200 p-3">
      <div className="flex items-start gap-3">
        {object_url ? (
          <img
            src={object_url}
            alt={asset.name}
            className="size-16 shrink-0 rounded-lg bg-neutral-100 object-cover"
          />
        ) : (
          <div className="size-16 shrink-0 animate-pulse rounded-lg bg-neutral-100" aria-hidden="true" />
        )}
        <div className="min-w-0">
          <p className="title-4 truncate text-neutral-900" title={asset.name}>
            {asset.name}
          </p>
          <p className="caption-2 mt-1 text-neutral-500">{format_file_size(asset.size)}</p>
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          className="button-base button-secondary flex-1"
          onClick={() => on_insert(asset)}
        >
          Insert
        </button>
        <button
          type="button"
          className="button-base button-secondary flex-1"
          onClick={() => on_copy(asset)}
        >
          Copy reference
        </button>
        <button
          type="button"
          className="button-base button-ghost text-red-700 hover:bg-red-50 focus-visible:outline-red-700"
          onClick={() => on_delete(asset.id)}
        >
          Delete
        </button>
      </div>
    </article>
  );
}
