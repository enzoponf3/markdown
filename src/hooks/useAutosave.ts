import { useEffect } from 'react';
import { update_article } from '../db/articles';
import { useWorkspaceStore } from '../store/workspace-store';

export function useAutosave(
  article_id: string | null,
  title: string,
  content: string,
  delay = 700,
): void {
  const set_saving = useWorkspaceStore((state) => state.set_saving);
  const mark_saved = useWorkspaceStore((state) => state.mark_saved);
  const set_save_error = useWorkspaceStore((state) => state.set_save_error);

  useEffect(() => {
    if (!article_id) {
      return;
    }

    const timeout = window.setTimeout(() => {
      set_saving(true);

      update_article(article_id, { title, content })
        .then((article) => mark_saved(article.updatedAt))
        .catch((cause: unknown) => {
          set_save_error(
            cause instanceof Error ? cause.message : 'The article could not be saved.',
          );
        })
        .finally(() => set_saving(false));
    }, delay);

    return () => window.clearTimeout(timeout);
  }, [article_id, title, content, delay, set_saving, mark_saved, set_save_error]);
}
