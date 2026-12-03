import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { AssetManager } from '../src/components/assets/AssetManager';

const noop = () => {};

describe('asset manager collapse control', () => {
  it('renders a collapsed rail with an expand button', () => {
    const html = renderToStaticMarkup(
      createElement(AssetManager, {
        on_insert: noop,
        is_collapsed: true,
        on_toggle_collapsed: noop,
      }),
    );

    expect(html).toContain('aria-label="Expand images panel"');
    expect(html).toContain('aria-expanded="false"');
    expect(html).toContain('aria-controls="assets-panel"');
    expect(html).not.toContain('aria-label="Collapse images panel"');
  });

  it('renders the full panel with a collapse button', () => {
    const html = renderToStaticMarkup(
      createElement(AssetManager, {
        on_insert: noop,
        is_collapsed: false,
        on_toggle_collapsed: noop,
      }),
    );

    expect(html).toContain('aria-label="Collapse images panel"');
    expect(html).toContain('aria-expanded="true"');
    expect(html).toContain('>Assets<');
  });
});
