export const MAX_SHARE_URL_LENGTH = 8000;

export class SharedContentError extends Error {
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = 'SharedContentError';
  }
}

function bytes_to_base64url(bytes: Uint8Array): string {
  const chunk_size = 0x8000;
  let binary = '';

  for (let index = 0; index < bytes.length; index += chunk_size) {
    binary += String.fromCharCode(...bytes.subarray(index, index + chunk_size));
  }

  return btoa(binary).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
}

function base64url_to_bytes(value: string): Uint8Array {
  const normalized = value.replaceAll('-', '+').replaceAll('_', '/');
  const padding = (4 - (normalized.length % 4)) % 4;
  const binary = atob(normalized.padEnd(normalized.length + padding, '='));
  const bytes = new Uint8Array(binary.length);

  for (let index = 0; index < binary.length; index += 1) {
    bytes[index] = binary.charCodeAt(index);
  }

  return bytes;
}

export function encode_markdown(markdown: string): string {
  return bytes_to_base64url(new TextEncoder().encode(markdown));
}

export function decode_markdown(encoded: string): string {
  if (!encoded) {
    throw new SharedContentError('The shared link does not contain Markdown.');
  }

  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(base64url_to_bytes(encoded));
  } catch (cause) {
    throw new SharedContentError('The shared link does not contain valid Markdown.', {
      cause,
    });
  }
}

export function build_share_url(markdown: string, base_url?: string): string {
  const url = new URL(base_url ?? window.location.href);
  url.hash = `content=${encode_markdown(markdown)}`;
  return url.toString();
}

export function is_share_url_too_long(url: string): boolean {
  return url.length > MAX_SHARE_URL_LENGTH;
}

export function read_shared_markdown(hash: string): string | null {
  if (!hash) {
    return null;
  }

  const params = new URLSearchParams(hash.startsWith('#') ? hash.slice(1) : hash);
  const encoded = params.get('content');

  if (encoded === null) {
    return null;
  }

  if (encoded === '') {
    return '';
  }

  return decode_markdown(encoded);
}

export interface SharedMarkdownResult {
  content: string | null;
  error: string | null;
}

export function read_shared_markdown_safely(hash: string): SharedMarkdownResult {
  try {
    return { content: read_shared_markdown(hash), error: null };
  } catch (cause) {
    return {
      content: null,
      error:
        cause instanceof Error ? cause.message : 'The shared link could not be read.',
    };
  }
}
