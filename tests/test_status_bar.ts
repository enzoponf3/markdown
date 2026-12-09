import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { StatusBar } from '../src/components/workspace/StatusBar';

function render_status_bar(props: {
  is_saving?: boolean;
  saved_at?: Date | null;
  word_count?: number;
  article_count?: number;
  asset_count?: number;
}) {
  return renderToStaticMarkup(
    createElement(StatusBar, {
      is_saving: props.is_saving ?? false,
      saved_at: props.saved_at ?? null,
      word_count: props.word_count ?? 0,
      article_count: props.article_count ?? 0,
      asset_count: props.asset_count ?? 0,
    }),
  );
}

describe('workspace status bar', () => {
  it('shows saved state, word count, article count, asset count and storage info', () => {
    const html = render_status_bar({
      word_count: 12,
      article_count: 3,
      asset_count: 4,
    });

    expect(html).toContain('Ready');
    expect(html).toContain('12 words');
    expect(html).toContain('3 articles');
    expect(html).toContain('4 images');
    expect(html).toContain('Saved in this browser');
  });

  it('uses singular labels for one item', () => {
    const html = render_status_bar({
      word_count: 1,
      article_count: 1,
      asset_count: 1,
    });

    expect(html).toContain('1 word');
    expect(html).toContain('1 article');
    expect(html).toContain('1 image');
  });

  it('announces saving before the saved time is available', () => {
    const html = render_status_bar({ is_saving: true });

    expect(html).toContain('Saving');
    expect(html).not.toContain('Ready');
  });
});
