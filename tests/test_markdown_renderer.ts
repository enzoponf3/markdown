import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { MarkdownRenderer } from '../src/components/preview/MarkdownRenderer';

function render(markdown: string): string {
  return renderToStaticMarkup(createElement(MarkdownRenderer, { content: markdown }));
}

describe('markdown renderer', () => {
  it('renders headings, paragraphs, lists, blockquotes and code blocks', () => {
    const html = render(
      [
        '# Heading',
        '',
        'A paragraph with **bold** text.',
        '',
        '- first',
        '- second',
        '',
        '1. one',
        '2. two',
        '',
        '> quoted',
        '',
        '```ts',
        'const answer = 42;',
        '```',
      ].join('\n'),
    );

    expect(html).toContain('<h1>Heading</h1>');
    expect(html).toContain('<p>A paragraph with <strong>bold</strong> text.</p>');
    expect(html).toContain('<ul>');
    expect(html).toContain('<li>first</li>');
    expect(html).toContain('<ol>');
    expect(html).toContain('<blockquote>');
    expect(html).toContain('<pre><code class="language-ts">const answer = 42;');
  });

  it('renders GitHub Flavored Markdown tables and task lists', () => {
    const html = render('| A | B |\n| --- | --- |\n| 1 | 2 |\n\n- [x] Done');

    expect(html).toContain('<table>');
    expect(html).toContain('type="checkbox"');
  });

  it('removes raw html, event handlers and dangerous urls', () => {
    const html = render(
      [
        '<script>alert(1)</script>',
        '<img src="x" onerror="alert(2)">',
        '<a href="javascript:alert(3)">raw link</a>',
        '[Link](javascript:alert(4))',
        '![Image](javascript:alert(5))',
      ].join('\n\n'),
    );

    expect(html).not.toContain('alert(');
    expect(html).not.toContain('<script');
    expect(html).not.toContain('onerror');
    expect(html).not.toContain('javascript:');
  });

  it('keeps remote image urls', () => {
    const html = render('![Remote](https://example.com/image.png)');

    expect(html).toContain('src="https://example.com/image.png"');
    expect(html).toContain('alt="Remote"');
  });

  it('reports a missing local asset by name', () => {
    const asset_id = '550e8400-e29b-41d4-a716-446655440000';
    const html = render(`![Cover](asset:${asset_id})`);

    expect(html).toContain('Image unavailable');
    expect(html).toContain('Cover');
  });

  it('reports a malformed local asset reference', () => {
    const html = render('![Cover](asset:not-a-uuid)');

    expect(html).toContain('Image unavailable');
    expect(html).toContain('Cover');
  });
});
