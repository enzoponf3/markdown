import type { Asset } from '../types/asset';
import { validate_image } from '../services/asset.service';
import { database } from './database';

export class AssetNotFoundError extends Error {
  constructor(asset_id: string) {
    super(`Asset ${asset_id} was not found.`);
    this.name = 'AssetNotFoundError';
  }
}

export async function save_asset(file: File): Promise<Asset> {
  validate_image(file);

  const asset: Asset = {
    id: crypto.randomUUID(),
    name: file.name,
    mimeType: file.type,
    size: file.size,
    blob: file.slice(0, file.size, file.type),
    createdAt: new Date(),
  };

  await database.assets.add(asset);
  return asset;
}

export async function list_assets(): Promise<Asset[]> {
  return database.assets.orderBy('createdAt').reverse().toArray();
}

export async function get_asset(asset_id: string): Promise<Asset> {
  const asset = await database.assets.get(asset_id);

  if (!asset) {
    throw new AssetNotFoundError(asset_id);
  }

  return asset;
}

export async function delete_asset(asset_id: string): Promise<void> {
  const deleted = await database.assets.where('id').equals(asset_id).delete();

  if (deleted === 0) {
    throw new AssetNotFoundError(asset_id);
  }
}
