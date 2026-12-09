import {
  useEffect,
  useRef,
  useState,
  type FocusEvent,
  type KeyboardEvent,
} from 'react';
import { useLanguage } from '../../hooks/useLanguage';
import {
  LANGUAGE_LABELS,
  LANGUAGE_NAMES,
  SUPPORTED_LANGUAGES,
  type Language,
} from '../../services/i18n.service';
import { CheckIcon, ChevronDownIcon, GlobeIcon } from '../icons';

export function LanguageSelector() {
  const { language, set_language, t } = useLanguage();
  const root_ref = useRef<HTMLDivElement>(null);
  const trigger_ref = useRef<HTMLButtonElement>(null);
  const option_refs = useRef<Array<HTMLButtonElement | null>>([]);
  const [is_open, set_open] = useState(false);
  const [active_index, set_active_index] = useState(
    SUPPORTED_LANGUAGES.indexOf(language),
  );
  const label = `${t('toolbar.language')}: ${LANGUAGE_NAMES[language]}`;

  function open_menu() {
    set_active_index(SUPPORTED_LANGUAGES.indexOf(language));
    set_open(true);
  }

  function close_menu(focus_trigger = false) {
    set_open(false);

    if (focus_trigger) {
      trigger_ref.current?.focus();
    }
  }

  function choose_language(next: Language) {
    set_language(next);
    close_menu(true);
  }

  function handle_key_down(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key === 'Escape') {
      if (!is_open) {
        return;
      }

      event.preventDefault();
      close_menu(true);
      return;
    }

    if (
      event.key !== 'ArrowDown' &&
      event.key !== 'ArrowUp' &&
      event.key !== 'Home' &&
      event.key !== 'End'
    ) {
      return;
    }

    event.preventDefault();

    if (!is_open) {
      open_menu();
      return;
    }

    if (event.key === 'Home') {
      set_active_index(0);
      return;
    }

    if (event.key === 'End') {
      set_active_index(SUPPORTED_LANGUAGES.length - 1);
      return;
    }

    const delta = event.key === 'ArrowDown' ? 1 : -1;
    set_active_index(
      (index) =>
        (index + delta + SUPPORTED_LANGUAGES.length) % SUPPORTED_LANGUAGES.length,
    );
  }

  function handle_blur(event: FocusEvent<HTMLDivElement>) {
    const next = event.relatedTarget;

    if (!is_open || (next instanceof Node && event.currentTarget.contains(next))) {
      return;
    }

    set_open(false);
  }

  useEffect(() => {
    if (!is_open) {
      set_active_index(SUPPORTED_LANGUAGES.indexOf(language));
      return;
    }

    option_refs.current[active_index]?.focus();
  }, [is_open, active_index, language]);

  useEffect(() => {
    if (!is_open) {
      return;
    }

    function handle_pointer_down(event: PointerEvent) {
      const root = root_ref.current;

      if (root && event.target instanceof Node && !root.contains(event.target)) {
        set_open(false);
      }
    }

    document.addEventListener('pointerdown', handle_pointer_down);

    return () => {
      document.removeEventListener('pointerdown', handle_pointer_down);
    };
  }, [is_open]);

  return (
    <div
      ref={root_ref}
      className="relative"
      onKeyDown={handle_key_down}
      onBlur={handle_blur}
    >
      <button
        ref={trigger_ref}
        type="button"
        className="button-base button-ghost rounded-none"
        aria-haspopup="listbox"
        aria-expanded={is_open}
        aria-controls="language-menu"
        aria-label={label}
        title={label}
        onClick={() => {
          if (is_open) {
            close_menu();
          } else {
            open_menu();
          }
        }}
      >
        <GlobeIcon />
        <span>{LANGUAGE_LABELS[language]}</span>
        <ChevronDownIcon
          className={`size-4 shrink-0 transition-transform duration-200 ${is_open ? 'rotate-180' : ''
            }`}
        />
      </button>

      <ul
        id="language-menu"
        role="listbox"
        aria-label={t('toolbar.language')}
        aria-hidden={!is_open}
        className={`absolute right-0 top-full z-30 mt-2 flex w-auto min-w-40 flex-col gap-2 rounded border border-line bg-surface p-2 shadow-xl ${is_open ? '' : 'hidden'
          }`}
      >
        {SUPPORTED_LANGUAGES.map((code, index) => {
          const is_selected = code === language;
          const is_active = index === active_index;

          return (
            <li key={code}>
              <button
                ref={(element) => {
                  option_refs.current[index] = element;
                }}
                type="button"
                role="option"
                data-language={code}
                aria-selected={is_selected}
                tabIndex={-1}
                onMouseEnter={() => set_active_index(index)}
                onClick={() => choose_language(code)}
                className={`flex min-h-11 w-full items-center justify-between gap-2 rounded-none px-3 py-2 text-left text-sm transition-colors duration-150 lg:min-h-0 ${is_active
                  ? 'bg-primary text-on-primary'
                  : 'text-ink hover:bg-surface-muted'
                  }`}
              >
                <span className="font-semibold">{LANGUAGE_NAMES[code]}</span>
                {is_selected ? <CheckIcon /> : null}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
