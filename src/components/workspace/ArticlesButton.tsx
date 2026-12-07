import { useEffect, useRef, useState } from 'react';
import { list_articles } from '../../db/articles';
import { useLanguage } from '../../hooks/useLanguage';
import { useWorkspaceStore } from '../../store/workspace-store';
import type { Article } from '../../types/article';
import { ArticlesDialog } from './ArticlesDialog';

function ArticlesIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-5"
      aria-hidden="true"
    >
      <rect x="4" y="3" width="16" height="18" rx="2" />
      <path d="M8 8h8M8 12h8M8 16h5" />
    </svg>
  );
}

export function ArticlesButton() {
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

  return (
    <>
      <button
        type="button"
        className="fixed bottom-24 right-6 z-40 grid size-12 place-items-center rounded-full bg-primary text-on-primary shadow-lg transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary active:scale-[0.98]"
        aria-haspopup="dialog"
        aria-label={t('articles.open')}
        title={t('articles.open')}
        onClick={open_articles}
      >
        <ArticlesIcon />
      </button>

      {is_open ? (
        <ArticlesDialog
          ref={dialog_ref}
          articles={articles}
          current_article_id={article_id}
          is_loading={is_loading}
          error={error}
          on_open={open_article}
          on_close={close_articles}
        />
      ) : null}
    </>
  );
}
