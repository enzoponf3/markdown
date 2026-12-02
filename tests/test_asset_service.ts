import { describe, expect, it } from 'vitest';
import {
  AssetValidationError,
  MAX_ASSET_SIZE_BYTES,
  format_file_size,
  is_supported_image,
  validate_image,
} from '../src/services/asset.service';

describe('asset service', () => {
  it('accepts the supported image formats', () => {
    expect(is_supported_image({ type: 'image/png' })).toBe(true);
    expect(is_supported_image({ type: 'image/jpeg' })).toBe(true);
    expect(is_supported_image({ type: 'image/webp' })).toBe(true);
    expect(is_supported_image({ type: 'image/svg+xml' })).toBe(true);
  });

  it('rejects unsupported formats and oversized files', () => {
    expect(() => validate_image({ type: 'text/plain', size: 10 })).toThrow(
      AssetValidationError,
    );
    expect(() =>
      validate_image({ type: 'image/png', size: MAX_ASSET_SIZE_BYTES + 1 }),
    ).toThrow(AssetValidationError);
  });

  it('formats file sizes with the right unit', () => {
    expect(format_file_size(512)).toBe('512 B');
    expect(format_file_size(1536)).toBe('1.5 KB');
    expect(format_file_size(MAX_ASSET_SIZE_BYTES)).toBe('20 MB');
  });

  it('rejects negative sizes', () => {
    expect(() => format_file_size(-1)).toThrow(RangeError);
  });
});
