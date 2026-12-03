import { beforeEach, describe, expect, it } from 'vitest';
import {
  AssetNotFoundError,
  delete_asset,
  get_asset,
  list_assets,
  save_asset,
} from '../src/db/assets';
import { database } from '../src/db/database';
import {
  AssetValidationError,
  MAX_ASSET_SIZE_BYTES,
} from '../src/services/asset.service';

function create_image_file(name = 'pixel.png'): File {
  return new File([new Uint8Array([137, 80, 78, 71])], name, { type: 'image/png' });
}

beforeEach(async () => {
  await database.assets.clear();
});

describe('assets', () => {
  it('stores image metadata and data as a Blob', async () => {
    const file = create_image_file();

    const asset = await save_asset(file);
    const stored = await get_asset(asset.id);

    expect(stored.name).toBe('pixel.png');
    expect(stored.mimeType).toBe('image/png');
    expect(stored.size).toBe(4);
    expect(stored.blob).toBeInstanceOf(Blob);
    expect(stored.blob.size).toBe(4);
    expect(stored.blob.type).toBe('image/png');
  });

  it('rejects unsupported files before persisting them', async () => {
    const file = new File(['hello'], 'notes.txt', { type: 'text/plain' });

    await expect(save_asset(file)).rejects.toBeInstanceOf(AssetValidationError);
    expect(await database.assets.count()).toBe(0);
  });

  it('rejects images larger than the size limit', async () => {
    const file = new File(
      [new Uint8Array(MAX_ASSET_SIZE_BYTES + 1)],
      'huge.png',
      { type: 'image/png' },
    );

    await expect(save_asset(file)).rejects.toBeInstanceOf(AssetValidationError);
    expect(await database.assets.count()).toBe(0);
  });

  it('lists saved assets newest first', async () => {
    const first = await save_asset(create_image_file('first.png'));
    await new Promise((resolve) => setTimeout(resolve, 5));
    const second = await save_asset(create_image_file('second.png'));

    const assets = await list_assets();

    expect(assets.map((asset) => asset.id)).toEqual([second.id, first.id]);
  });

  it('deletes an asset and its stored Blob', async () => {
    const asset = await save_asset(create_image_file());

    await delete_asset(asset.id);

    expect(await database.assets.get(asset.id)).toBeUndefined();
    expect(await database.assets.count()).toBe(0);
    await expect(get_asset(asset.id)).rejects.toBeInstanceOf(AssetNotFoundError);
    await expect(delete_asset(asset.id)).rejects.toBeInstanceOf(AssetNotFoundError);
  });
});
