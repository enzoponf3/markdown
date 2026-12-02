import { create } from 'zustand';
import type { Article } from '../types/article';
import type { Asset } from '../types/asset';

interface WorkspaceState {
  article_id: string | null;
  title: string;
  content: string;
  assets: Asset[];
  saved_at: Date | null;
  is_saving: boolean;
  save_error: string | null;
  set_article: (article: Article) => void;
  set_title: (title: string) => void;
  set_content: (content: string) => void;
  set_assets: (assets: Asset[]) => void;
  add_asset: (asset: Asset) => void;
  remove_asset: (asset_id: string) => void;
  set_saving: (is_saving: boolean) => void;
  mark_saved: (saved_at: Date) => void;
  set_save_error: (save_error: string | null) => void;
  reset: () => void;
}

const initial_state = {
  article_id: null,
  title: '',
  content: '',
  assets: [] as Asset[],
  saved_at: null,
  is_saving: false,
  save_error: null,
};

export const useWorkspaceStore = create<WorkspaceState>((set) => ({
  ...initial_state,
  set_article: (article) =>
    set({
      article_id: article.id,
      title: article.title,
      content: article.content,
      saved_at: article.updatedAt,
      save_error: null,
    }),
  set_title: (title) => set({ title }),
  set_content: (content) => set({ content }),
  set_assets: (assets) => set({ assets }),
  add_asset: (asset) => set((state) => ({ assets: [asset, ...state.assets] })),
  remove_asset: (asset_id) =>
    set((state) => ({ assets: state.assets.filter((asset) => asset.id !== asset_id) })),
  set_saving: (is_saving) => set({ is_saving }),
  mark_saved: (saved_at) => set({ saved_at, save_error: null }),
  set_save_error: (save_error) => set({ save_error }),
  reset: () => set({ ...initial_state, assets: [] }),
}));
