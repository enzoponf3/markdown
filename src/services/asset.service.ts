export const MAX_ASSET_SIZE_BYTES = 20 * 1024 * 1024;

const SUPPORTED_IMAGE_TYPES = new Set([
  'image/png',
  'image/jpeg',
  'image/webp',
  'image/svg+xml',
]);

export type AssetValidationCode = 'unsupported_type' | 'too_large';

export class AssetValidationError extends Error {
  readonly code: AssetValidationCode;

  constructor(code: AssetValidationCode, message: string) {
    super(message);
    this.name = 'AssetValidationError';
    this.code = code;
  }
}

export function is_supported_image(file: Pick<File, 'type'>): boolean {
  return SUPPORTED_IMAGE_TYPES.has(file.type);
}

export function validate_image(file: Pick<File, 'type' | 'size'>): void {
  if (!is_supported_image(file)) {
    throw new AssetValidationError(
      'unsupported_type',
      'This file is not a supported image. Use PNG, JPG, WebP, or SVG.',
    );
  }

  if (file.size > MAX_ASSET_SIZE_BYTES) {
    throw new AssetValidationError('too_large', 'This image is larger than 20 MB.');
  }
}

export function format_file_size(size: number): string {
  if (!Number.isFinite(size) || size < 0) {
    throw new RangeError('File size must be a positive number.');
  }

  if (size < 1024) {
    return `${size} B`;
  }

  const units = ['KB', 'MB', 'GB'];
  let value = size / 1024;
  let unit_index = 0;

  while (value >= 1024 && unit_index < units.length - 1) {
    value /= 1024;
    unit_index += 1;
  }

  const rounded = value >= 10 ? value.toFixed(0) : value.toFixed(1);
  return `${rounded} ${units[unit_index]}`;
}
