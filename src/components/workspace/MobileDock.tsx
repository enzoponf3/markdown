import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { useLanguage } from '../../hooks/useLanguage';
import {
  LANGUAGE_NAMES,
  SUPPORTED_LANGUAGES,
  type Language,
} from '../../services/i18n.service';
import { HelpButton } from '../help/HelpButton';
import { LinkIcon, MoreIcon, PlusIcon } from '../icons';
import { ArticlesButton } from './ArticlesButton';
import { ThemeToggleButton } from './ThemeToggleButton';

interface MobileDockProps {
  save_error: string | null;
  on_new_article: () => void;
  on_share: () => void;
  on_export: () => void;
  is_exporting: boolean;
  on_retry_save: () => void;
  on_open_assets: () => void;
}

export function MobileDock({
  save_error,
  on_new_article,
  on_share,
  on_export,
  is_exporting,
  on_retry_save,
  on_open_assets,
}: MobileDockProps) {
  const { language, set_language, t } = useLanguage();
  const shell_ref = useRef<HTMLDivElement>(null);
  const more_button_ref = useRef<HTMLButtonElement>(null);
  const [is_menu_open, set_menu_open] = useState(false);

  useEffect(() => {
    if (!is_menu_open) {
      return;
    }

    function handle_pointer_down(event: PointerEvent) {
      const shell = shell_ref.current;

      if (shell && event.target instanceof Node && !shell.contains(event.target)) {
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

  function handle_key_down(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape' && is_menu_open) {
      event.preventDefault();
      set_menu_open(false);
      more_button_ref.current?.focus();
    }
  }

  function choose_language(next: Language) {
    set_language(next);
    set_menu_open(false);
  }

  function run_action(action: () => void) {
    set_menu_open(false);
    action();
  }

  return (
    <div
      ref={shell_ref}
      onKeyDown={handle_key_down}
      className="relative flex w-full justify-center p-4 md:hidden"
    >
      <nav
        aria-label={t('toolbar.mobileDock')}
        className="flex w-fit items-center gap-1 rounded-full border border-line bg-surface/95 p-1 shadow-2xl backdrop-blur"
      >
        <ArticlesButton />

        <button
          type="button"
          className="button-base button-ghost size-11 shrink-0 rounded-none p-0"
          aria-label={t('toolbar.shareLink')}
          title={t('toolbar.shareLink')}
          onClick={on_share}
        >
          <LinkIcon />
        </button>

        <button
          type="button"
          className="button-base button-ghost size-11 shrink-0 rounded-none p-0"
          aria-label={t('toolbar.newArticle')}
          title={t('toolbar.newArticle')}
          onClick={on_new_article}
        >
          <PlusIcon />
        </button>

        <button
          ref={more_button_ref}
          type="button"
          className="button-base button-ghost size-11 shrink-0 rounded-none p-0"
          aria-label={t('toolbar.moreActions')}
          title={t('toolbar.moreActions')}
          aria-expanded={is_menu_open}
          aria-controls="mobile-actions"
          onClick={() => set_menu_open((open) => !open)}
        >
          <MoreIcon />
        </button>
      </nav>

      <div
        id="mobile-actions"
        role="group"
        hidden={!is_menu_open}
        aria-label={t('toolbar.moreActions')}
        className={`absolute bottom-full right-4 z-40 mb-3 w-[min(18rem,calc(100vw-2rem))] flex-col gap-1 border border-line bg-surface p-2 shadow-2xl ${is_menu_open ? 'flex' : 'hidden'
          }`}
      >
        <button
          type="button"
          className="button-base button-secondary w-full justify-start rounded-none"
          onClick={() => run_action(on_open_assets)}
        >
          {t('assets.images')}
        </button>

        <button
          type="button"
          className="button-base button-secondary w-full justify-start rounded-none"
          onClick={() => run_action(on_export)}
          disabled={is_exporting}
        >
          {is_exporting ? t('toolbar.exporting') : t('toolbar.exportPdf')}
        </button>

        {save_error ? (
          <button
            type="button"
            className="button-base button-secondary w-full justify-start rounded-none"
            onClick={() => run_action(on_retry_save)}
          >
            {t('toolbar.retrySave')}
          </button>
        ) : null}

        <div
          role="group"
          aria-label={t('toolbar.language')}
          className="grid grid-cols-2 gap-1"
        >
          {SUPPORTED_LANGUAGES.map((code) => (
            <button
              key={code}
              type="button"
              className={`button-base w-full rounded-none ${code === language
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

        <div onClick={() => set_menu_open(false)}>
          <ThemeToggleButton show_label />
        </div>

        <div onClick={() => set_menu_open(false)}>
          <HelpButton show_label dialog_id="markdown-help-mobile" />
        </div>
      </div>
    </div>
  );
}
