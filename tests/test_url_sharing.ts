import { describe, expect, it } from 'vitest';
import {
  MAX_SHARE_URL_LENGTH,
  SharedContentError,
  build_share_url,
  decode_markdown,
  encode_markdown,
  is_share_url_too_long,
  read_shared_markdown,
} from '../src/services/url-sharing.service';

describe('url sharing service', () => {
  it('round trips unicode markdown', () => {
    const source = '# Café 🚀\n\nTexto con acentos: áéíóú ñ. Símbolos: <>&?';

    expect(decode_markdown(encode_markdown(source))).toBe(source);
  });

  it('produces url safe characters', () => {
    const encoded = encode_markdown('a+b/c?d=e & f');

    expect(encoded).toMatch(/^[A-Za-z0-9_-]+$/);
  });

  it('builds a fragment url and reads it back', () => {
    const url = build_share_url('# Hello', 'https://example.com/editor');

    expect(url.startsWith('https://example.com/editor#content=')).toBe(true);
    expect(read_shared_markdown(new URL(url).hash)).toBe('# Hello');
  });

  it('returns null when the hash has no content', () => {
    expect(read_shared_markdown('')).toBeNull();
    expect(read_shared_markdown('#other=1')).toBeNull();
  });

  it('reads an empty shared article', () => {
    expect(read_shared_markdown('#content=')).toBe('');
  });

  it('throws a named error for invalid content', () => {
    expect(() => decode_markdown('***')).toThrow(SharedContentError);
    expect(() => decode_markdown('_w')).toThrow(SharedContentError);
  });

  it('flags urls above the supported size', () => {
    expect(is_share_url_too_long('https://example.com/#content=short')).toBe(false);
    expect(is_share_url_too_long('x'.repeat(MAX_SHARE_URL_LENGTH + 1))).toBe(true);
  });
});
