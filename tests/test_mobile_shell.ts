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

function mobile_header(html: string): string {
  const start = html.indexOf('<header class="sticky top-0');
  const end = html.indexOf('</header>', start) + '</header>'.length;

  return html.slice(start, end);
}

function action_island(html: string): string {
  const start = html.indexOf('aria-label="Article actions"');
  const end = html.indexOf('</nav>', start) + '</nav>'.length;

  return html.slice(start, end);
}

function more_menu(html: string): string {
  const id_index = html.indexOf('id="mobile-actions"');
  const start = html.lastIndexOf('<div', id_index);

  return html.slice(start, html.indexOf('<footer', start));
}

describe('mobile app bar', () => {
  it('keeps only the brand mark and the editable title in the top bar', () => {
    const header = mobile_header(render_workspace());

    expect(header).toContain('id="article-title-mobile"');
    expect(header).toContain('<svg');
    expect(header).not.toContain('<button');
  });

  it('replaces the wrapping desktop header with a compact bar', () => {
    const html = render_workspace();

    expect(html).toContain('<header class="hidden border-b border-line bg-surface md:block"');
    expect(html).toContain('class="sticky top-0 z-30 border-b border-line bg-surface md:hidden"');
    expect(html).toContain('id="article-title-mobile"');
  });
});

describe('mobile bottom action island', () => {
  it('renders as a capsule dock above the status bar', () => {
    const html = render_workspace();
    const island = action_island(html);

    expect(island).toContain('aria-label="Article actions"');
    expect(island).toContain('flex w-fit');
    expect(island).toContain('rounded-full');
    expect(html).toContain('relative flex w-full justify-center px-4 pt-3 md:hidden');
    expect(island).not.toContain('fixed');
  });

  it('pins the status bar to the bottom of the viewport', () => {
    const html = render_workspace();
    const stack = 'max-md:fixed max-md:inset-x-0 max-md:bottom-0 max-md:z-40 max-md:flex max-md:flex-col';
    const stack_index = html.indexOf(stack);
    const island_index = html.indexOf('aria-label="Article actions"');
    const status_index = html.indexOf('shrink-0 border-t border-line bg-surface');

    expect(stack_index).toBeGreaterThan(-1);
    expect(island_index).toBeGreaterThan(stack_index);
    expect(status_index).toBeGreaterThan(island_index);
    expect(html).toContain('max-md:pb-[env(safe-area-inset-bottom)]');
  });

  it('holds the four primary controls', () => {
    const island = action_island(render_workspace());

    expect(island).toContain('aria-label="Manage articles"');
    expect(island).toContain('aria-label="Share link"');
    expect(island).toContain('aria-label="New article"');
    expect(island).toContain('aria-label="More article actions"');
    expect(island.match(/<button\b/g) ?? []).toHaveLength(4);
  });

  it('gives every island control a 44px touch target', () => {
    const island = action_island(render_workspace());
    const buttons = island.match(/<button\b[^>]*>/g) ?? [];

    expect(buttons).toHaveLength(4);

    for (const button of buttons) {
      expect(button).toContain('button-base');
    }

    for (const button of buttons.slice(1)) {
      expect(button).toContain('size-11');
      expect(button).toContain('p-0');
    }
  });

  it('reserves page clearance so the dock never clips content', () => {
    const html = render_workspace();

    expect(html).toContain('max-md:pb-40');
    expect(html).toContain('env(safe-area-inset-bottom)');
  });
});

describe('mobile more menu', () => {
  it('opens from the island trigger and starts closed', () => {
    const html = render_workspace();

    expect(html).toContain('aria-controls="mobile-actions"');
    expect(html).toContain('aria-expanded="false"');

    const opening_tag = more_menu(html).match(/<div[^>]*id="mobile-actions"[^>]*>/)?.[0] ?? '';

    expect(opening_tag).toContain('hidden=""');
  });

  it('anchors above the island toward the right for thumb reachability', () => {
    const menu = more_menu(render_workspace());
    const opening_tag = menu.match(/<div[^>]*id="mobile-actions"[^>]*>/)?.[0] ?? '';

    expect(opening_tag).toContain('absolute');
    expect(opening_tag).toContain('bottom-full');
    expect(opening_tag).toContain('right-4');
    expect(opening_tag).toContain('mb-3');
    expect(opening_tag).not.toContain('fixed');
  });

  it('offers the remaining actions with squared buttons', () => {
    const menu = more_menu(render_workspace());
    const buttons = menu.match(/<button\b[^>]*>/g) ?? [];

    expect(menu).toContain('>Images<');
    expect(menu).toContain('>Export PDF<');
    expect(menu).toContain('aria-label="Language"');
    expect(menu).toContain('English');
    expect(menu).toContain('Español');
    expect(menu).toContain('aria-label="Switch to dark theme"');
    expect(menu).toContain('aria-label="Open Markdown help"');
    expect(buttons.length).toBeGreaterThanOrEqual(6);

    for (const button of buttons) {
      expect(button).toContain('button-base');
      expect(button).toContain('rounded-none');
    }

    expect(menu).not.toContain('rounded-full');
  });

  it('closes on Escape and outside pointer presses', () => {
    const source = read_project_file('../src/components/workspace/MobileDock.tsx');

    expect(source).toContain("event.key === 'Escape'");
    expect(source).toContain("document.addEventListener('pointerdown', handle_pointer_down)");
    expect(source).toContain('set_menu_open(false)');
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
    expect(html).toContain('class="min-w-0 bg-transparent block md:min-h-0 md:flex-1 md:flex-col md:flex lg:block"');
    expect(html).toContain('class="min-w-0 hidden md:min-h-0 md:flex-1 md:flex-col md:hidden lg:block"');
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
