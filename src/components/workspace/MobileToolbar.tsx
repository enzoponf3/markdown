import { useLanguage } from '../../hooks/useLanguage';
import { PeafMark } from '../icons';

interface MobileToolbarProps {
  title: string;
  on_title_change: (title: string) => void;
  save_error: string | null;
  status_message: string | null;
}

export function MobileToolbar({
  title,
  on_title_change,
  save_error,
  status_message,
}: MobileToolbarProps) {
  const { t } = useLanguage();

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-surface md:hidden">
      <div className="flex items-center gap-2 px-3 py-2">
        <span
          aria-hidden="true"
          className="grid size-9 shrink-0 place-items-center text-primary"
        >
          <PeafMark className="size-6" />
        </span>

        <label className="sr-only" htmlFor="article-title-mobile">
          {t('toolbar.articleTitle')}
        </label>
        <input
          id="article-title-mobile"
          value={title}
          onChange={(event) => on_title_change(event.target.value)}
          className="min-h-11 min-w-0 flex-1 rounded-none border border-transparent bg-transparent px-2 py-1 text-base font-semibold tracking-tight text-ink transition-colors duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-surface-muted focus-visible:border-line-strong focus-visible:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          placeholder={t('toolbar.untitledArticle')}
        />
      </div>

      {save_error ? (
        <div className="border-t border-line px-3 py-2">
          <p className="text-xs text-danger" role="alert">
            {save_error}
          </p>
        </div>
      ) : null}

      {status_message ? (
        <div className="border-t border-line px-3 py-2">
          <p
            className="caption-2 rounded-none bg-surface-muted px-3 py-2 text-ink-muted"
            role="status"
          >
            {status_message}
          </p>
        </div>
      ) : null}
    </header>
  );
}
