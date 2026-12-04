import { useEffect, useRef } from 'react';
import { update_article } from '../db/articles';
import { useLanguage } from '../hooks/useLanguage';
import {
  create_autosave_scheduler,
  type AutosaveScheduler,
} from '../services/autosave.service';
import { useWorkspaceStore } from '../store/workspace-store';

export function useAutosave(
  article_id: string | null,
  title: string,
  content: string,
  delay = 700,
): () => void {
  const set_saving = useWorkspaceStore((state) => state.set_saving);
  const mark_saved = useWorkspaceStore((state) => state.mark_saved);
  const set_save_error = useWorkspaceStore((state) => state.set_save_error);
  const { t } = useLanguage();
  const scheduler_ref = useRef<AutosaveScheduler | null>(null);

  useEffect(() => {
    if (!article_id) {
      scheduler_ref.current = null;
      return;
    }

    const scheduler = create_autosave_scheduler(delay, {
      save: (draft) =>
        update_article(article_id, draft).then((article) => article.updatedAt),
      set_saving,
      on_saved: mark_saved,
      on_error: () => set_save_error(t('errors.save')),
    });

    scheduler_ref.current = scheduler;

    return () => {
      scheduler.flush();
      scheduler_ref.current = null;
    };
  }, [article_id, delay, set_saving, mark_saved, set_save_error, t]);

  useEffect(() => {
    if (!article_id) {
      return;
    }

    scheduler_ref.current?.schedule({ title, content });
  }, [article_id, title, content]);

  return () => scheduler_ref.current?.retry();
}
