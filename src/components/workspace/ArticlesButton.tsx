import { useEffect, useRef, useState } from 'react';
import { create_article, delete_article, list_articles } from '../../db/articles';
import { useLanguage } from '../../hooks/useLanguage';
import { useWorkspaceStore } from '../../store/workspace-store';
import type { Article } from '../../types/article';
import { ArticlesIcon } from '../icons';
import { ArticlesDialog } from './ArticlesDialog';

interface ArticlesButtonProps {
  show_label?: boolean;
}

export function ArticlesButton({ show_label = false }: ArticlesButtonProps = {}) {
  const { t } = useLanguage();
  const article_id = useWorkspaceStore((state) => state.article_id);
  const set_article = useWorkspaceStore((state) => state.set_article);
  const [is_open, set_open] = useState(false);
  const [articles, set_articles] = useState<Article[]>([]);
  const [is_loading, set_loading] = useState(false);
  const [error, set_error] = useState<string | null>(null);
  const dialog_ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialog_ref.current;

    if (is_open && dialog && !dialog.open) {
      dialog.showModal();
    }
  }, [is_open]);

  async function load_articles() {
    set_loading(true);
    set_error(null);

    try {
      set_articles(await list_articles());
    } catch {
      set_articles([]);
      set_error(t('articles.loadFailed'));
    } finally {
      set_loading(false);
    }
  }

  function open_articles() {
    const active = document.activeElement;

    if (active instanceof HTMLElement) {
      active.blur();
    }

    set_open(true);
    void load_articles();
  }

  function close_articles() {
    set_open(false);
  }

  function open_article(article: Article) {
    set_article(article);
    set_open(false);
  }

  async function handle_delete_article(article: Article) {
    set_error(null);

    try {
      await delete_article(article.id);
      const remaining = articles.filter((candidate) => candidate.id !== article.id);

      if (article.id === article_id) {
        if (remaining.length > 0) {
          set_article(remaining[0]);
          set_articles(remaining);
        } else {
          const created = await create_article({
            title: t('toolbar.untitledArticle'),
            content: '',
          });
          set_article(created);
          set_articles([created]);
        }
      } else {
        set_articles(remaining);
      }
    } catch {
      set_error(t('articles.deleteFailed'));
    }
  }

  return (
    <>
      <button
        type="button"
        className={`button-base button-ghost rounded-none ${show_label ? 'w-full justify-start' : ''}`}
        aria-haspopup="dialog"
        aria-label={t('articles.open')}
        title={t('articles.open')}
        onClick={open_articles}
      >
        <ArticlesIcon />
        <span className={show_label ? '' : 'hidden sm:inline'}>{t('articles.title')}</span>
      </button>

      {is_open ? (
        <ArticlesDialog
          ref={dialog_ref}
          articles={articles}
          current_article_id={article_id}
          is_loading={is_loading}
          error={error}
          on_open={open_article}
          on_delete={handle_delete_article}
          on_close={close_articles}
        />
      ) : null}
    </>
  );
}
