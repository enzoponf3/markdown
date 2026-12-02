import { describe, expect, it } from 'vitest';
import {
  create_asset_markdown,
  create_asset_reference,
  extract_asset_ids,
  parse_asset_reference,
} from '../src/services/markdown.service';

const ASSET_ID = '550e8400-e29b-41d4-a716-446655440000';
const OTHER_ASSET_ID = '550e8400-e29b-41d4-a716-446655440001';

describe('markdown service', () => {
  it('creates and parses asset references', () => {
    const reference = create_asset_reference(ASSET_ID);

    expect(reference).toBe(`asset:${ASSET_ID}`);
    expect(parse_asset_reference(reference)).toBe(ASSET_ID);
  });

  it('rejects remote urls and malformed references', () => {
    expect(parse_asset_reference('https://example.com/image.png')).toBeNull();
    expect(parse_asset_reference('asset:not-a-uuid')).toBeNull();
  });

  it('extracts unique asset ids from markdown', () => {
    const source = [
      `![One](asset:${ASSET_ID})`,
      `![Again](asset:${ASSET_ID})`,
      `![Two](asset:${OTHER_ASSET_ID})`,
      '![Remote](https://example.com/image.png)',
    ].join('\n');

    expect(extract_asset_ids(source)).toEqual([ASSET_ID, OTHER_ASSET_ID]);
  });

  it('creates markdown image syntax with escaped labels', () => {
    const markdown = create_asset_markdown({ id: ASSET_ID, name: 'cover[1].png' });

    expect(markdown).toBe(`![cover\\[1\\].png](asset:${ASSET_ID})`);
  });
});
