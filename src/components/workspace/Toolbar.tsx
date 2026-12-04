import { useLanguage } from '../../hooks/useLanguage';
import { ExportPDFButton } from '../export/ExportPDFButton';
import { ShareLinkButton } from '../export/ShareLinkButton';
import { LanguageSelector } from './LanguageSelector';
import { ThemeToggleButton } from './ThemeToggleButton';

interface ToolbarProps {
  title: string;
  on_title_change: (title: string) => void;
  is_saving: boolean;
  saved_at: Date | null;
  save_error: string | null;
  on_new_article: () => void;
  on_share: () => void;
  on_export: () => void;
  is_exporting: boolean;
  on_retry_save: () => void;
  status_message: string | null;
}

export function Toolbar({
  title,
  on_title_change,
  is_saving,
  saved_at,
  save_error,
  on_new_article,
  on_share,
  on_export,
  is_exporting,
  on_retry_save,
  status_message,
}: ToolbarProps) {
  const { language, t } = useLanguage();
  const saved_label = saved_at
    ? t('toolbar.savedAt', {
        time: saved_at.toLocaleTimeString(language, {
          hour: '2-digit',
          minute: '2-digit',
        }),
      })
    : t('toolbar.ready');
  const save_label = is_saving ? t('toolbar.saving') : saved_label;

  return (
    <header className="border-b border-line bg-surface">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center gap-3 px-4 py-3">
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="grid size-9 place-items-center rounded-lg bg-primary text-sm font-semibold text-on-primary"
          >
            M
          </span>
          <span className="title-3 text-ink">Markdown</span>
        </div>

        <div className="order-3 w-full min-w-0 sm:order-none sm:w-auto sm:flex-1">
          <label className="sr-only" htmlFor="article-title">
            {t('toolbar.articleTitle')}
          </label>
          <input
            id="article-title"
            value={title}
            onChange={(event) => on_title_change(event.target.value)}
            className="w-full rounded-lg border border-transparent bg-transparent px-2 py-2 text-lg font-medium text-ink transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-surface-muted focus-visible:border-line-strong focus-visible:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            placeholder={t('toolbar.untitledArticle')}
          />
        </div>

        {save_error ? (
          <div className="flex items-center gap-2">
            <p className="caption-2 text-danger" role="alert">
              {save_error}
            </p>
            <button
              type="button"
              className="button-base button-secondary"
              onClick={on_retry_save}
            >
              {t('toolbar.retrySave')}
            </button>
          </div>
        ) : (
          <p className="caption-2 text-ink-subtle" role="status">
            {save_label}
          </p>
        )}

        <div className="flex flex-wrap items-center gap-2">
          <ThemeToggleButton />
          <button type="button" className="button-base button-ghost" onClick={on_new_article}>
            {t('toolbar.newArticle')}
          </button>
          <ShareLinkButton on_share={on_share} />
          <ExportPDFButton on_export={on_export} is_exporting={is_exporting} />
          <LanguageSelector />
        </div>
      </div>

      {status_message ? (
        <div className="mx-auto max-w-[1600px] px-4 pb-3">
          <p className="caption-2 rounded-lg bg-surface-muted px-3 py-2 text-ink-muted" role="status">
            {status_message}
          </p>
        </div>
      ) : null}
    </header>
  );
}
