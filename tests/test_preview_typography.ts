import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const read_project_file = (relative_path: string) =>
  readFileSync(new URL(relative_path, import.meta.url), 'utf8');

const css = read_project_file('../src/styles/globals.css');
const preview_source = read_project_file('../src/components/preview/DocumentPreview.tsx');

function rule(selector: string): string {
  const start = css.indexOf(`${selector} {`);
  if (start === -1) {
    throw new Error(`Missing rule for ${selector}`);
  }
  return css.slice(start, css.indexOf('}', start));
}

function heading_size(level: number): number {
  const block = rule(`.markdown-body h${level}`);
  const match = /text-\[(\d+(?:\.\d+)?)rem\]/.exec(block);
  if (!match) {
    throw new Error(`Missing heading size for h${level}`);
  }
  return Number.parseFloat(match[1]);
}

describe('preview typography', () => {
  it('keeps a 60 to 75ch measure', () => {
    const match = /max-w-\[(\d+)ch\]/.exec(preview_source);

    expect(match).not.toBeNull();
    const measure = Number.parseInt(match?.[1] ?? '0', 10);
    expect(measure).toBeGreaterThanOrEqual(60);
    expect(measure).toBeLessThanOrEqual(75);
  });

  it('sets body text to at least 17px with 1.6+ line-height', () => {
    const body = rule('.markdown-body');

    expect(body).toContain('text-lg');
    expect(body).toContain('leading-[1.7]');
  });

  it('steps h1, h2 and h3 by at least 1.3', () => {
    const sizes = [heading_size(1), heading_size(2), heading_size(3)];

    expect(sizes[0] / sizes[1]).toBeGreaterThanOrEqual(1.3);
    expect(sizes[1] / sizes[2]).toBeGreaterThanOrEqual(1.3);
  });

  it('keeps consistent paragraph rhythm', () => {
    expect(rule('.markdown-body > * + *')).toContain('mt-5');
    expect(rule('.markdown-body p')).not.toContain('text-base');
  });

  it('keeps code, tables, blockquotes and task lists styled', () => {
    expect(css).toContain('.markdown-body pre');
    expect(css).toContain('.markdown-body table');
    expect(css).toContain('.markdown-body blockquote');
    expect(css).toContain('.markdown-body ul:has(input[type="checkbox"])');
  });
});
