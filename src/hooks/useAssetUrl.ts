import { useEffect, useState } from 'react';
import { load_asset_object_url } from '../services/asset-url.service';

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

    load_asset_object_url(asset_id)
      .then((url) => {
        if (cancelled) {
          URL.revokeObjectURL(url);
          return;
        }

        created_url = url;
        set_object_url(url);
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
