import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { useLanguage } from '../../hooks/useLanguage';
import {
  LANGUAGE_NAMES,
  SUPPORTED_LANGUAGES,
  type Language,
} from '../../services/i18n.service';
import { HelpButton } from '../help/HelpButton';
import { MoreIcon } from '../icons';
import { ArticlesButton } from './ArticlesButton';
import { ThemeToggleButton } from './ThemeToggleButton';

interface MobileToolbarProps {
  title: string;
  on_title_change: (title: string) => void;
  save_error: string | null;
  on_new_article: () => void;
  on_share: () => void;
  on_export: () => void;
  is_exporting: boolean;
  on_retry_save: () => void;
  status_message: string | null;
  on_open_assets: () => void;
}

export function MobileToolbar({
  title,
  on_title_change,
  save_error,
  on_new_article,
  on_share,
  on_export,
  is_exporting,
  on_retry_save,
  status_message,
  on_open_assets,
}: MobileToolbarProps) {
  const { language, set_language, t } = useLanguage();
  const header_ref = useRef<HTMLElement>(null);
  const [is_menu_open, set_menu_open] = useState(false);

  useEffect(() => {
    if (!is_menu_open) {
      return;
    }

    function handle_pointer_down(event: PointerEvent) {
      const header = header_ref.current;

      if (header && event.target instanceof Node && !header.contains(event.target)) {
        set_menu_open(false);
      }
    }

    document.addEventListener('pointerdown', handle_pointer_down);

    return () => {
      document.removeEventListener('pointerdown', handle_pointer_down);
    };
  }, [is_menu_open]);

  useEffect(() => {
    const media = window.matchMedia('(min-width: 48rem)');
    const handle_change = () => {
      if (media.matches) {
        set_menu_open(false);
      }
    };

    media.addEventListener('change', handle_change);

    return () => {
      media.removeEventListener('change', handle_change);
    };
  }, []);

  function handle_key_down(event: KeyboardEvent<HTMLElement>) {
    if (event.key === 'Escape' && is_menu_open) {
      event.preventDefault();
      set_menu_open(false);
    }
  }

  function choose_language(next: Language) {
    set_language(next);
  }

  function run_action(action: () => void) {
    set_menu_open(false);
    action();
  }

  return (
    <header
      ref={header_ref}
      onKeyDown={handle_key_down}
      className="sticky top-0 z-30 border-b border-line bg-surface md:hidden"
    >
      <div className="flex items-center gap-2 px-3 py-2">
        <span
          aria-hidden="true"
          className="grid size-9 shrink-0 place-items-center rounded-none bg-primary text-sm font-semibold text-on-primary"
        >
          M
        </span>

        <label className="sr-only" htmlFor="article-title-mobile">
          {t('toolbar.articleTitle')}
        </label>
        <input
          id="article-title-mobile"
          value={title}
          onChange={(event) => on_title_change(event.target.value)}
          className="min-h-11 min-w-0 flex-1 rounded-none border border-transparent bg-transparent px-2 py-1 text-base font-semibold tracking-tight text-ink transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-surface-muted focus-visible:border-line-strong focus-visible:bg-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
          placeholder={t('toolbar.untitledArticle')}
        />

        <button
          type="button"
          className="button-base button-ghost size-11 shrink-0 p-0"
          aria-label={t('toolbar.moreActions')}
          title={t('toolbar.moreActions')}
          aria-expanded={is_menu_open}
          aria-controls="mobile-actions"
          onClick={() => set_menu_open((open) => !open)}
        >
          <MoreIcon />
        </button>
      </div>

      {save_error ? (
        <div className="flex flex-wrap items-center gap-2 border-t border-line px-3 py-2">
          <p className="text-xs text-danger" role="alert">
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
      ) : null}

      <div
        id="mobile-actions"
        hidden={!is_menu_open}
        className="border-t border-line px-3 py-3"
      >
        <div className="grid gap-2">
          <button
            type="button"
            className="button-base button-secondary w-full justify-start"
            onClick={() => run_action(on_new_article)}
          >
            {t('toolbar.newArticle')}
          </button>
          <button
            type="button"
            className="button-base button-secondary w-full justify-start"
            onClick={() => run_action(on_open_assets)}
          >
            {t('assets.images')}
          </button>
          <button
            type="button"
            className="button-base button-secondary w-full justify-start"
            onClick={() => run_action(on_share)}
          >
            {t('toolbar.shareLink')}
          </button>
          <button
            type="button"
            className="button-base button-primary w-full justify-start"
            onClick={() => run_action(on_export)}
            disabled={is_exporting}
          >
            {is_exporting ? t('toolbar.exporting') : t('toolbar.exportPdf')}
          </button>

          <div
            role="group"
            aria-label={t('toolbar.language')}
            className="grid grid-cols-2 gap-2"
          >
            {SUPPORTED_LANGUAGES.map((code) => (
              <button
                key={code}
                type="button"
                className={`button-base w-full ${code === language
                  ? 'bg-primary text-on-primary'
                  : 'button-secondary'
                  }`}
                aria-pressed={code === language}
                onClick={() => choose_language(code)}
              >
                {LANGUAGE_NAMES[code]}
              </button>
            ))}
          </div>

          <ThemeToggleButton show_label />
          <ArticlesButton show_label />
          <HelpButton show_label dialog_id="markdown-help-mobile" />
        </div>
      </div>

      {status_message ? (
        <div className="border-t border-line px-3 py-2">
          <p className="caption-2 rounded-none bg-surface-muted px-3 py-2 text-ink-muted" role="status">
            {status_message}
          </p>
        </div>
      ) : null}
    </header>
  );
}
