import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { MarkdownRenderer } from '../src/components/preview/MarkdownRenderer';

function render(markdown: string): string {
  return renderToStaticMarkup(createElement(MarkdownRenderer, { content: markdown }));
}

describe('markdown renderer', () => {
  it('renders headings, tables, and task lists', () => {
    const html = render('## Title\n\n| A | B |\n| --- | --- |\n| 1 | 2 |\n\n- [x] Done');

    expect(html).toContain('<h2>Title</h2>');
    expect(html).toContain('<table>');
    expect(html).toContain('type="checkbox"');
  });

  it('removes dangerous urls and raw html', () => {
    const html = render(
      '<script>alert(1)</script>\n\n[Link](javascript:alert(1))\n\n![Image](javascript:alert(1))',
    );

    expect(html).not.toContain('alert(1)');
    expect(html).not.toContain('<script');
    expect(html).not.toContain('javascript:');
  });

  it('reports a missing local asset by name', () => {
    const asset_id = '550e8400-e29b-41d4-a716-446655440000';
    const html = render(`![Cover](asset:${asset_id})`);

    expect(html).toContain('Image unavailable');
    expect(html).toContain('Cover');
  });
});
