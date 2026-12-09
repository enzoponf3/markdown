import { useLanguage } from '../../hooks/useLanguage';
import { ExportPDFButton } from '../export/ExportPDFButton';
import { ShareLinkButton } from '../export/ShareLinkButton';
import { HelpButton } from '../help/HelpButton';
import { ArticlesButton } from './ArticlesButton';
import { LanguageSelector } from './LanguageSelector';
import { MobileToolbar } from './MobileToolbar';
import { ThemeToggleButton } from './ThemeToggleButton';

interface ToolbarProps {
  title: string;
  on_title_change: (title: string) => void;
  save_error: string | null;
  on_new_article: () => void;
  on_share: () => void;
  on_export: () => void;
  is_exporting: boolean;
  on_retry_save: () => void;
  status_message: string | null;
  on_open_assets?: () => void;
}

export function Toolbar({
  title,
  on_title_change,
  save_error,
  on_new_article,
  on_share,
  on_export,
  is_exporting,
  on_retry_save,
  status_message,
  on_open_assets = () => { },
}: ToolbarProps) {
  const { t } = useLanguage();

  return (
    <>
      <header className="hidden border-b border-line bg-surface md:block">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3">
          <div className="flex shrink-0 items-center gap-2">
            <span
              aria-hidden="true"
              className="grid size-9 place-items-center rounded-lg bg-primary text-sm font-semibold text-on-primary 
            "
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="2em" height="2em"><path fill="currentColor" d="M4.088 3.25a.75.75 0 0 0-.75.643a9 9 0 0 0-.088 1.24c0 4.548 3.524 8.27 8 8.647V20a.75.75 0 0 0 1.5 0v-6.22c4.476-.377 8-4.1 8-8.648q0-.63-.089-1.24a.75.75 0 0 0-.75-.642A8.76 8.76 0 0 0 12 8.407A8.76 8.76 0 0 0 4.088 3.25" /></svg>
            </span>
            <span className="title-3 text-ink">Peaf</span>
          </div>

          <div className="w-full min-w-0 md:w-auto md:min-w-48 md:flex-1">
            <label className="sr-only" htmlFor="article-title">
              {t('toolbar.articleTitle')}
            </label>
            <h1
              className="m-0"
              aria-label={title.trim() || t('toolbar.untitledArticle')}
            >
              <input
                id="article-title"
                value={title}
                onChange={(event) => on_title_change(event.target.value)}
                className="min-h-11 w-full rounded-none border border-transparent bg-transparent px-2 py-1 text-xl font-semibold tracking-tight text-ink transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-surface-muted focus-visible:border-line-strong focus-visible:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary lg:min-h-0"
                placeholder={t('toolbar.untitledArticle')}
              />
            </h1>

            {save_error ? (
              <div className="flex flex-wrap items-center gap-2 px-2">
                <p className="text-xs text-danger" role="alert">
                  {save_error}
                </p>
                <button
                  type="button"
                  className="button-base button-secondary rounded-none"
                  onClick={on_retry_save}
                >
                  {t('toolbar.retrySave')}
                </button>
              </div>
            ) : null}
          </div>

          <div className="flex w-full flex-wrap items-center justify-end gap-2 md:w-auto">
            <ArticlesButton />
            <button type="button" className="button-base button-ghost rounded-none" onClick={on_new_article}>
              {t('toolbar.newArticle')}
            </button>
            <ShareLinkButton on_share={on_share} />
            <ExportPDFButton on_export={on_export} is_exporting={is_exporting} />
            <ThemeToggleButton />
            <LanguageSelector />
            <HelpButton />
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

      <MobileToolbar
        title={title}
        on_title_change={on_title_change}
        save_error={save_error}
        on_new_article={on_new_article}
        on_share={on_share}
        on_export={on_export}
        is_exporting={is_exporting}
        on_retry_save={on_retry_save}
        status_message={status_message}
        on_open_assets={on_open_assets}
      />
    </>
  );
}
