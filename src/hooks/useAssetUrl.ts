import { useEffect, useState } from 'react';
import { get_asset } from '../db/assets';

export function useAssetUrl(asset_id: string | null): string | null {
  const [object_url, set_object_url] = useState<string | null>(null);

  useEffect(() => {
    if (!asset_id) {
      set_object_url(null);
      return;
    }

    set_object_url(null);
    let cancelled = false;
    let created_url: string | null = null;

    get_asset(asset_id)
      .then((asset) => {
        if (cancelled) {
          return;
        }

        created_url = URL.createObjectURL(asset.blob);
        set_object_url(created_url);
      })
      .catch(() => {
        if (!cancelled) {
          set_object_url(null);
        }
      });

    return () => {
      cancelled = true;

      if (created_url) {
        URL.revokeObjectURL(created_url);
      }
    };
  }, [asset_id]);

  return object_url;
}
