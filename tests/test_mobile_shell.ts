import { readFileSync } from 'node:fs';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { DocumentPreview } from '../src/components/preview/DocumentPreview';
import { Workspace } from '../src/components/workspace/Workspace';

const read_project_file = (relative_path: string) =>
  readFileSync(new URL(relative_path, import.meta.url), 'utf8');

function render_workspace() {
  return renderToStaticMarkup(createElement(Workspace));
}

describe('mobile app bar', () => {
  it('replaces the wrapping desktop header with a compact bar', () => {
    const html = render_workspace();

    expect(html).toContain('<header class="hidden border-b border-line bg-surface md:block"');
    expect(html).toContain('class="sticky top-0 z-30 border-b border-line bg-surface md:hidden"');
    expect(html).toContain('id="article-title-mobile"');
    expect(html).toContain('aria-label="More article actions"');
    expect(html).toContain('aria-controls="mobile-actions"');
    expect(html).toContain('aria-expanded="false"');
  });

  it('keeps the action menu collapsed until the overflow is used', () => {
    const html = render_workspace();

    expect(html).toContain('id="mobile-actions" hidden=""');
  });

  it('puts share, export, theme, language, articles and help in the overflow', () => {
    const html = render_workspace();
    const menu = html.slice(
      html.indexOf('id="mobile-actions"'),
      html.indexOf('</header>', html.indexOf('id="mobile-actions"')),
    );

    expect(menu).toContain('Share link');
    expect(menu).toContain('Export PDF');
    expect(menu).toContain('Switch to dark theme');
    expect(menu).toContain('aria-label="Language"');
    expect(menu).toContain('English');
    expect(menu).toContain('Español');
    expect(menu).toContain('aria-label="Manage articles"');
    expect(menu).toContain('aria-label="Open Markdown help"');
    expect(menu).toContain('>Images<');
  });

  it('gives every menu action the shared 44px touch target', () => {
    const html = render_workspace();
    const menu = html.slice(html.indexOf('id="mobile-actions"'));
    const buttons = menu.slice(0, menu.indexOf('</header>')).match(/<button\b[^>]*>/g) ?? [];

    expect(buttons.length).toBeGreaterThanOrEqual(8);

    for (const button of buttons) {
      expect(button).toMatch(/button-base|min-h-11/);
    }
  });
});

describe('mobile assets sheet', () => {
  it('renders a bottom sheet dialog with a visible close control', () => {
    const html = render_workspace();

    expect(html).toContain('aria-labelledby="assets-sheet-title"');
    expect(html).toContain('<h2 id="assets-sheet-title"');
    expect(html).toContain('aria-label="Close images"');
    expect(html).toContain('h-[80dvh]');
  });

  it('keeps the in-flow assets rail at tablet and above only', () => {
    const html = render_workspace();

    expect(html).toContain('class="hidden min-h-0 min-w-0 md:block"');
  });
});

describe('mobile single scroll surface', () => {
  it('shows the write and preview tabs on phones', () => {
    const html = render_workspace();

    expect(html).toContain(
      'class="flex shrink-0 items-center gap-2 border-b border-line px-4 py-3 lg:hidden"',
    );
    expect(html).toContain('class="min-w-0 block md:flex-1 md:flex lg:block"');
    expect(html).toContain('class="min-w-0 hidden md:h-auto md:flex-1 md:hidden lg:block"');
  });

  it('lets the editor grow with the page instead of scrolling inside itself', () => {
    const css = read_project_file('../src/styles/globals.css');
    const mobile = css.slice(css.indexOf('@media (max-width: 47.999rem)'));

    expect(mobile).toContain('.editor-host .cm-editor');
    expect(mobile).toMatch(/overflow: visible;/);
    expect(mobile).toMatch(/height: auto;/);

    const html = render_workspace();
    expect(html).toContain('max-md:h-auto max-md:min-h-[60vh] max-md:overflow-visible');
  });

  it('lets the preview flow with the page on phones', () => {
    const html = renderToStaticMarkup(
      createElement(DocumentPreview, {
        content: '# Title',
        preview_ref: { current: null },
      }),
    );

    expect(html).toContain('max-md:h-auto max-md:overflow-visible');
    expect(html).toContain('max-md:flex-none max-md:overflow-visible');
  });
});
