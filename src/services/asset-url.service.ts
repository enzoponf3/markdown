import { get_asset } from '../db/assets';

export type ObjectUrlFactory = (blob: Blob) => string;

export async function load_asset_object_url(
  asset_id: string,
  create_object_url: ObjectUrlFactory = (blob) => URL.createObjectURL(blob),
): Promise<string> {
  const asset = await get_asset(asset_id);
  return create_object_url(asset.blob);
}
