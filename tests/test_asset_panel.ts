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
    expect(html).not.toContain('aria-controls');
    expect(html).toContain('<svg');
    expect(html).not.toContain('aria-label="Collapse images panel"');
  });

  it('renders the full panel with a collapse button and no repeated count', () => {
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
    expect(html).not.toContain('0 images');
    expect(html).not.toContain('aria-controls');
    expect(html).toContain('<svg');
  });

  it('shows one empty state below the uploader without repeating the hint', () => {
    const html = renderToStaticMarkup(
      createElement(AssetManager, {
        on_insert: noop,
        is_collapsed: false,
        on_toggle_collapsed: noop,
      }),
    );

    expect(html).toContain('No images yet');
    expect(html.match(/No images yet/g) ?? []).toHaveLength(1);
    expect(html).toContain('PNG, JPG, WebP, or SVG up to 20 MB');
    expect(html).not.toContain('Drop an image to build a reference');
  });
});
