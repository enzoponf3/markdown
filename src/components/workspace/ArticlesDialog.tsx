import { forwardRef } from 'react';
import { useLanguage } from '../../hooks/useLanguage';
import {
  format_article_time,
  summarize_articles,
} from '../../services/article.service';
import { CloseIcon } from '../icons';
import type { Article } from '../../types/article';

interface ArticlesDialogProps {
  articles: readonly Article[];
  current_article_id: string | null;
  is_loading: boolean;
  error: string | null;
  on_open: (article: Article) => void;
  on_delete?: (article: Article) => void;
  on_close: () => void;
}

export const ArticlesDialog = forwardRef<HTMLDialogElement, ArticlesDialogProps>(
  function ArticlesDialog(
    {
      articles,
      current_article_id,
      is_loading,
      error,
      on_open,
      on_delete,
      on_close,
    },
    ref,
  ) {
    const { language, t } = useLanguage();
    const summaries = summarize_articles(articles);

    return (
      <dialog
        ref={ref}
        aria-labelledby="articles-dialog-title"
        aria-describedby="articles-dialog-description"
        onCancel={(event) => {
          event.preventDefault();
          on_close();
        }}
        className="m-auto max-h-[calc(100dvh-2rem)] w-[min(40rem,calc(100vw-2rem))] overflow-hidden rounded border border-line bg-surface p-0 text-ink shadow-2xl"
      >
        <div className="flex max-h-[calc(100dvh-2rem)] flex-col">
          <header className="flex items-start justify-between gap-4 border-b border-line px-6 py-4">
            <div>
              <h2 id="articles-dialog-title" className="title-2 text-ink">
                {t('articles.title')}
              </h2>
              <p
                id="articles-dialog-description"
                className="body-6 mt-1 text-ink-muted"
              >
                {t('articles.description')}
              </p>
            </div>
            <button
              type="button"
              className="button-base button-ghost rounded-none"
              onClick={on_close}
            >
              <CloseIcon />
              <span className="sr-only">{t('articles.close')}</span>
            </button>
          </header>

          <div className="min-h-0 flex-1 overflow-y-auto px-6 py-5">
            {error ? (
              <p className="caption-2 text-danger" role="alert">
                {error}
              </p>
            ) : null}

            {is_loading ? (
              <p className="body-4 text-ink-muted" role="status">
                {t('articles.loading')}
              </p>
            ) : null}

            {!is_loading && !error && summaries.length === 0 ? (
              <p className="body-4 text-ink-muted">{t('articles.empty')}</p>
            ) : null}

            {!is_loading && summaries.length > 0 ? (
              <ol className="flex flex-col gap-2">
                {summaries.map((summary) => {
                  const is_current = summary.id === current_article_id;
                  const word_count_label = t(
                    summary.word_count === 1
                      ? 'editor.wordCountOne'
                      : 'editor.wordCountOther',
                    { count: summary.word_count },
                  );

                  const display_title =
                    summary.title.trim() || t('toolbar.untitledArticle');

                  return (
                    <li
                      key={summary.id}
                      className={`interactive-card flex flex-col sm:flex-row items-center gap-2 rounded-none border p-3 ${is_current
                        ? 'border-primary bg-surface-muted'
                        : 'border-line hover:border-primary hover:bg-surface-muted'
                        }`}
                    >
                      <button
                        type="button"
                        aria-current={is_current ? 'true' : undefined}
                        onClick={() => {
                          const article = articles.find(
                            (candidate) => candidate.id === summary.id,
                          );

                          if (article) {
                            on_open(article);
                          }
                        }}
                        className="flex min-w-0 flex-1 items-center gap-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                      >
                        <span className="grid size-8 shrink-0 place-items-center rounded-none bg-surface-muted text-sm font-semibold text-ink-muted">
                          {summary.number}
                        </span>
                        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                          <span className="truncate font-medium text-ink">
                            {display_title}
                          </span>
                          <span className="caption-2 flex flex-wrap items-center gap-x-2 text-ink-subtle">
                            <span>{word_count_label}</span>
                            <span aria-hidden="true">·</span>
                            <span>
                              {t('articles.editedAt', {
                                time: format_article_time(
                                  summary.updated_at,
                                  language,
                                ),
                              })}
                            </span>
                          </span>
                        </span>
                        {is_current ? (
                          <span className="caption-4 shrink-0 rounded-none bg-primary px-2 py-1 uppercase tracking-wide text-on-primary">
                            {t('articles.current')}
                          </span>
                        ) : null}
                      </button>

                      {on_delete ? (
                        <button
                          type="button"
                          className="button-base button-ghost shrink-0 rounded-none text-danger hover:bg-danger/10 focus-visible:outline-danger"
                          aria-label={t('articles.deleteNamed', { title: display_title })}
                          title={t('articles.delete')}
                          onClick={() => {
                            const article = articles.find(
                              (candidate) => candidate.id === summary.id,
                            );

                            if (article) {
                              on_delete(article);
                            }
                          }}
                        >
                          {t('articles.delete')}
                        </button>
                      ) : null}
                    </li>
                  );
                })}
              </ol>
            ) : null}
          </div>

          <footer className="flex justify-end border-t border-line px-6 py-3">
            <button
              type="button"
              className="button-base button-secondary rounded-none"
              onClick={on_close}
            >
              {t('articles.close')}
            </button>
          </footer>
        </div>
      </dialog>
    );
  },
);
