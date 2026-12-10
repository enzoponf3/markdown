import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { Workspace } from '../src/components/workspace/Workspace';

function render_workspace() {
  return renderToStaticMarkup(createElement(Workspace));
}

describe('tablet write and preview switch', () => {
  it('renders a labelled tablist with both views', () => {
    const html = render_workspace();

    expect(html).toContain('role="tablist"');
    expect(html).toContain('aria-label="Writing view"');
    expect(html).toContain('id="write-tab"');
    expect(html).toContain('id="preview-tab"');
    expect(html).toContain('>Write<');
    expect(html).toContain('>Preview<');
  });

  it('states the active view and wires each tab to its panel', () => {
    const html = render_workspace();

    expect(html).toMatch(/id="write-tab"[^>]*aria-selected="true"/);
    expect(html).toMatch(/id="preview-tab"[^>]*aria-selected="false"/);
    expect(html).toContain('aria-controls="write-panel"');
    expect(html).toContain('aria-controls="preview-panel"');
    expect(html).toContain('id="write-panel"');
    expect(html).toContain('id="preview-panel"');
    expect(html).toContain('aria-labelledby="write-tab"');
    expect(html).toContain('aria-labelledby="preview-tab"');
  });

  it('shows a single surface only between 768 and 1023', () => {
    const html = render_workspace();

    expect(html).toContain('flex shrink-0 items-center gap-2 border-b border-line px-4 py-3 lg:hidden');
    expect(html).toContain('md:grid-rows-[auto_minmax(0,1fr)]');
    expect(html).toContain('lg:grid-cols-');
  });

  it('keeps both panels mounted so content and scroll survive a switch', () => {
    const html = render_workspace();

    expect(html).not.toContain('id="write-panel" hidden');
    expect(html).toMatch(/id="preview-panel"[^>]*md:hidden/);
    expect((html.match(/id="write-panel"/g) ?? []).length).toBe(1);
    expect((html.match(/id="preview-panel"/g) ?? []).length).toBe(1);
  });

  it('uses native buttons for keyboard operation', () => {
    const html = render_workspace();
    const tabs = html.match(/<button[^>]*role="tab"[^>]*>/g) ?? [];

    expect(tabs).toHaveLength(2);
    for (const tab of tabs) {
      expect(tab).toContain('type="button"');
      expect(tab).toContain('tabindex=');
    }
  });

  it('constrains both tabpanels with md:min-h-0 so editor and preview scroll in mid viewports', () => {
    const html = render_workspace();

    expect(html).toMatch(/id="write-panel"[^>]*md:min-h-0 md:flex-1 md:flex-col/);
    expect(html).toMatch(/id="preview-panel"[^>]*md:min-h-0 md:flex-1 md:flex-col/);
  });
});
