import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeEach, describe, expect, it } from 'vitest';
import { DocumentPreview } from '../src/components/preview/DocumentPreview';
import { Workspace } from '../src/components/workspace/Workspace';
import { useWorkspaceStore } from '../src/store/workspace-store';

const article = {
  id: 'article-1',
  title: 'Article',
  content: 'one two three',
  createdAt: new Date(0),
  updatedAt: new Date(0),
};

const asset = {
  id: 'asset-1',
  name: 'pixel.png',
  mimeType: 'image/png',
  size: 4,
  blob: new Blob(),
  createdAt: new Date(0),
};

function render_workspace() {
  return renderToStaticMarkup(createElement(Workspace));
}

beforeEach(() => {
  useWorkspaceStore.setState({
    article_id: article.id,
    title: article.title,
    content: article.content,
    assets: [],
    saved_at: null,
    is_saving: false,
    save_error: null,
  });
});

describe('workspace hierarchy', () => {
  it('collapses the assets rail on a first run without assets', () => {
    const html = render_workspace();

    expect(html).toContain('lg:grid-cols-[3.5rem_minmax(0,1.15fr)_minmax(0,1fr)]');
    expect(html).toContain('aria-label="Expand images panel"');
  });

  it('gives the editor a wider column than the preview', () => {
    const html = render_workspace();

    expect(html).toContain('minmax(0,1.15fr)_minmax(0,1fr)');
    expect(html).toContain('rounded border border-line bg-surface');
  });

  it('keeps the assets rail expanded when assets exist', () => {
    useWorkspaceStore.setState({ assets: [asset] });
    const html = render_workspace();

    expect(html).toContain('lg:grid-cols-[17.5rem_minmax(0,1.15fr)_minmax(0,1fr)]');
    expect(html).toContain('aria-label="Collapse images panel"');
  });

  it('renders a status bar with saved state, counts and storage info', () => {
    const html = render_workspace();

    expect(html).toContain('Ready');
    expect(html).toContain('0 words');
    expect(html).toContain('1 article');
    expect(html).toContain('0 images');
    expect(html).toContain('Saved in this browser');
    expect(html).not.toContain('words</span>');
  });

  it('does not repeat the word count or asset count in panel headers', () => {
    useWorkspaceStore.setState({ assets: [asset] });
    const html = render_workspace();

    expect(html).not.toContain('image</span>');
    expect(html.match(/0 words/g) ?? []).toHaveLength(1);
    expect(html.match(/0 images/g) ?? []).toHaveLength(1);
  });

  it('puts the preview on a paper ground without a card border', () => {
    const html = renderToStaticMarkup(
      createElement(DocumentPreview, {
        content: '# Title',
        preview_ref: { current: null },
      }),
    );
    const section = html.slice(0, html.indexOf('</section>'));

    expect(section).toContain('rounded bg-canvas');
    expect(section).not.toContain('border-line');
    expect(html).toContain('markdown-body mx-auto max-w-[68ch] rounded bg-surface');
  });
});
