import { describe, expect, it } from 'vitest';
import {
  MAX_SHARE_URL_LENGTH,
  SharedContentError,
  build_share_url,
  decode_markdown,
  encode_markdown,
  is_share_url_too_long,
  read_shared_markdown,
  read_shared_markdown_safely,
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

  it('replaces an existing fragment when building a share url', () => {
    const url = build_share_url('New content', 'https://example.com/editor#content=old');

    expect(url).not.toContain('old');
    expect(read_shared_markdown(new URL(url).hash)).toBe('New content');
  });

  it('reads the content parameter alongside other fragment parameters', () => {
    const encoded = encode_markdown('# Title');

    expect(read_shared_markdown(`#content=${encoded}&ref=abc`)).toBe('# Title');
  });

  it('reads percent-encoded fragments', () => {
    const encoded = encode_markdown('Café');

    expect(read_shared_markdown(`#content=${encodeURIComponent(encoded)}`)).toBe('Café');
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

  it('reports invalid shared links without throwing', () => {
    const result = read_shared_markdown_safely('#content=_w');

    expect(result.content).toBeNull();
    expect(result.error).toBe('The shared link does not contain valid Markdown.');
  });

  it('passes valid, empty and missing shared links through safely', () => {
    const encoded = encode_markdown('# Hi');

    expect(read_shared_markdown_safely(`#content=${encoded}`)).toEqual({
      content: '# Hi',
      error: null,
    });
    expect(read_shared_markdown_safely('#content=')).toEqual({
      content: '',
      error: null,
    });
    expect(read_shared_markdown_safely('')).toEqual({ content: null, error: null });
  });

  it('flags urls above the supported size', () => {
    expect(is_share_url_too_long('https://example.com/#content=short')).toBe(false);
    expect(is_share_url_too_long('x'.repeat(MAX_SHARE_URL_LENGTH))).toBe(false);
    expect(is_share_url_too_long('x'.repeat(MAX_SHARE_URL_LENGTH + 1))).toBe(true);
  });
});
