import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AssetNotFoundError, save_asset } from '../src/db/assets';
import { database } from '../src/db/database';
import { load_asset_object_url } from '../src/services/asset-url.service';

function create_image_file(name = 'pixel.png'): File {
  return new File([new Uint8Array([1, 2, 3])], name, { type: 'image/png' });
}

beforeEach(async () => {
  await database.assets.clear();
});

describe('asset url service', () => {
  it('creates an object URL from the stored Blob', async () => {
    const asset = await save_asset(create_image_file());
    const create_object_url = vi.fn().mockReturnValue('blob:asset-url');

    const url = await load_asset_object_url(asset.id, create_object_url);

    expect(url).toBe('blob:asset-url');
    expect(create_object_url).toHaveBeenCalledTimes(1);

    const blob = create_object_url.mock.calls[0][0] as Blob;
    expect(blob.size).toBe(3);
    expect(blob.type).toBe('image/png');
  });

  it('throws AssetNotFoundError without creating a URL for a missing asset', async () => {
    const create_object_url = vi.fn();

    await expect(
      load_asset_object_url('missing-asset', create_object_url),
    ).rejects.toBeInstanceOf(AssetNotFoundError);
    expect(create_object_url).not.toHaveBeenCalled();
  });
});
