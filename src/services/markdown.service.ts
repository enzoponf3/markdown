import type { Asset } from '../types/asset';

const ASSET_ID_SOURCE =
  '([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})';
const ASSET_REFERENCE_PATTERN = new RegExp(`asset:${ASSET_ID_SOURCE}`, 'g');
const EXACT_ASSET_REFERENCE_PATTERN = new RegExp(`^asset:${ASSET_ID_SOURCE}$`);

export function create_asset_reference(asset_id: string): string {
  return `asset:${asset_id}`;
}

export function parse_asset_reference(reference: string): string | null {
  const match = EXACT_ASSET_REFERENCE_PATTERN.exec(reference);
  return match ? match[1] : null;
}

export function extract_asset_ids(markdown: string): string[] {
  const asset_ids = new Set<string>();

  for (const match of markdown.matchAll(ASSET_REFERENCE_PATTERN)) {
    asset_ids.add(match[1]);
  }

  return [...asset_ids];
}

export function create_asset_markdown(asset: Pick<Asset, 'id' | 'name'>): string {
  const label = asset.name.replace(/[\\[\]]/g, '\\$&');
  return `![${label}](${create_asset_reference(asset.id)})`;
}
