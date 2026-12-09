import { tags } from '@lezer/highlight';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import {
  DEFAULT_SHOW_LINE_NUMBERS,
  EDITOR_LINE_HEIGHT,
  EDITOR_MARKER_COLOR,
  MARKDOWN_HIGHLIGHT_STYLE,
  MarkdownEditor,
} from '../src/components/editor/MarkdownEditor';

const noop = () => {};

function render_editor(show_line_numbers?: boolean) {
  return renderToStaticMarkup(
    createElement(MarkdownEditor, {
      value: '# Title',
      on_change: noop,
      show_line_numbers,
    }),
  );
}

function spec_for(tag: unknown) {
  return MARKDOWN_HIGHLIGHT_STYLE.specs.find((spec) =>
    Array.isArray(spec.tag) ? spec.tag.includes(tag as never) : spec.tag === tag,
  );
}

describe('editor typography', () => {
  it('turns line numbers off by default and restores them on request', () => {
    expect(DEFAULT_SHOW_LINE_NUMBERS).toBe(false);
    expect(render_editor()).not.toContain('show-line-numbers');
    expect(render_editor(true)).toContain('show-line-numbers');
  });

  it('dims Markdown markers below body text', () => {
    const markers = spec_for(tags.processingInstruction);

    expect(markers?.color).toBe(EDITOR_MARKER_COLOR);
    expect(EDITOR_MARKER_COLOR).not.toBe('var(--ink)');
  });

  it('scales headings above body size', () => {
    const heading_sizes = [tags.heading1, tags.heading2, tags.heading3].map((tag) => {
      const spec = spec_for(tag);
      return Number.parseFloat(String(spec?.fontSize ?? '1'));
    });

    expect(heading_sizes[0]).toBeGreaterThan(heading_sizes[1]);
    expect(heading_sizes[1]).toBeGreaterThan(heading_sizes[2]);
    expect(heading_sizes[2]).toBeGreaterThan(1);
  });

  it('keeps prose line-height at or above 1.6', () => {
    expect(Number.parseFloat(EDITOR_LINE_HEIGHT)).toBeGreaterThanOrEqual(1.6);
  });

  it('keeps code monospace', () => {
    expect(spec_for(tags.monospace)?.fontFamily).toContain('var(--font-mono)');
  });
});
