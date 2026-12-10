import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Toolbar } from '../src/components/workspace/Toolbar';

const noop = () => {};

function render_toolbar() {
  return renderToStaticMarkup(
    createElement(Toolbar, {
      title: 'Article',
      on_title_change: noop,
      save_error: null,
      on_new_article: noop,
      on_share: noop,
      on_export: noop,
      is_exporting: false,
      on_retry_save: noop,
      status_message: null,
    }),
  );
}

describe('workspace header', () => {
  it('renders the article title as the page h1 with a label', () => {
    const html = render_toolbar();

    expect(html).toContain('<h1');
    expect(html).toContain('for="article-title"');
    expect(html).toContain('id="article-title"');
    expect(html).toContain('Article title');
  });

  it('keeps the title before the action group in the document order', () => {
    const html = render_toolbar();

    expect(html.indexOf('<h1')).toBeLessThan(html.indexOf('New article'));
    expect(html.indexOf('<h1')).toBeLessThan(html.indexOf('Share link'));
    expect(html.indexOf('<h1')).toBeLessThan(html.indexOf('Export PDF'));
  });

  it('protects the title from collapsing next to the actions', () => {
    const html = render_toolbar();

    expect(html).toContain('md:min-w-48');
    expect(html).toContain('w-full min-w-0');
  });

  it('leaves the saved state to the status bar', () => {
    const html = render_toolbar();

    expect(html).not.toContain('Ready');
    expect(html).not.toContain('Saved at');
  });

  it('mounts articles and help in the desktop header without floating buttons', () => {
    const html = render_toolbar();
    const desktop = html.slice(0, html.indexOf('</header>') + '</header>'.length);

    expect(desktop).toContain('aria-label="Manage articles"');
    expect(desktop).toContain('aria-label="Open Markdown help"');
    expect(desktop).not.toContain('fixed');
    expect(desktop).not.toContain('rounded-full');
  });

  it('gives every header control the shared touch-target class', () => {
    const html = render_toolbar();
    const buttons = html.match(/<button\b[^>]*>/g) ?? [];

    expect(buttons.length).toBeGreaterThanOrEqual(6);

    for (const button of buttons) {
      expect(button).toMatch(/button-base|min-h-11/);
    }
  });

  it('exposes exactly one h1', () => {
    const html = render_toolbar();

    expect(html.match(/<h1/g) ?? []).toHaveLength(1);
  });

  it('renders the Peaf brand mark without a coloured letter tile', () => {
    const html = render_toolbar();

    expect(html).toContain('Peaf');
    expect(html).not.toContain('>M<');
    expect(html).not.toContain('bg-primary text-sm font-semibold text-on-primary');
  });
});
