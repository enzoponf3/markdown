import { beforeEach, describe, expect, it } from 'vitest';
import { useWorkspaceStore } from '../src/store/workspace-store';
import type { Article } from '../src/types/article';
import type { Asset } from '../src/types/asset';

function create_test_article(): Article {
  const now = new Date('2026-12-02T10:00:00Z');

  return {
    id: 'article-1',
    title: 'Draft',
    content: '# Draft',
    createdAt: now,
    updatedAt: now,
  };
}

function create_test_asset(): Asset {
  return {
    id: 'asset-1',
    name: 'cover.png',
    mimeType: 'image/png',
    size: 4,
    blob: new Blob([new Uint8Array([1, 2, 3, 4])], { type: 'image/png' }),
    createdAt: new Date('2026-12-02T10:00:00Z'),
  };
}

beforeEach(() => {
  useWorkspaceStore.getState().reset();
});

describe('workspace store', () => {
  it('loads an article into the workspace', () => {
    const article = create_test_article();

    useWorkspaceStore.getState().set_article(article);

    const state = useWorkspaceStore.getState();
    expect(state.article_id).toBe(article.id);
    expect(state.title).toBe(article.title);
    expect(state.content).toBe(article.content);
    expect(state.saved_at).toBe(article.updatedAt);
  });

  it('updates the title and content', () => {
    useWorkspaceStore.getState().set_title('Next');
    useWorkspaceStore.getState().set_content('Body');

    const state = useWorkspaceStore.getState();
    expect(state.title).toBe('Next');
    expect(state.content).toBe('Body');
  });

  it('adds and removes assets', () => {
    const asset = create_test_asset();

    useWorkspaceStore.getState().add_asset(asset);
    expect(useWorkspaceStore.getState().assets.map((item) => item.id)).toEqual([asset.id]);

    useWorkspaceStore.getState().remove_asset(asset.id);
    expect(useWorkspaceStore.getState().assets).toEqual([]);
  });

  it('tracks save state and clears previous errors', () => {
    useWorkspaceStore.getState().set_save_error('Save failed');
    expect(useWorkspaceStore.getState().save_error).toBe('Save failed');

    const saved_at = new Date('2026-12-02T11:00:00Z');
    useWorkspaceStore.getState().mark_saved(saved_at);

    expect(useWorkspaceStore.getState().saved_at).toBe(saved_at);
    expect(useWorkspaceStore.getState().save_error).toBeNull();
  });
});
