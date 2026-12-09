import { useState, type FormEvent } from 'react';
import { useLanguage } from '../../hooks/useLanguage';
import {
  DEFAULT_SLASH_TRIGGER,
  normalize_slash_trigger,
} from '../../services/slash-command.service';
import { SlashIcon } from '../icons';

interface SlashTriggerButtonProps {
  trigger: string;
  on_trigger_change: (trigger: string) => void;
}

export function SlashTriggerButton({
  trigger,
  on_trigger_change,
}: SlashTriggerButtonProps) {
  const { t } = useLanguage();
  const [is_open, set_open] = useState(false);
  const [draft, set_draft] = useState(trigger);
  const [error, set_error] = useState<string | null>(null);

  function open_settings() {
    set_draft(trigger);
    set_error(null);
    set_open(true);
  }

  function close_settings() {
    set_open(false);
    set_error(null);
  }

  function handle_submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      const next_trigger = normalize_slash_trigger(draft);
      on_trigger_change(next_trigger);
      close_settings();
    } catch {
      set_error(t('errors.triggerSave'));
    }
  }

  function handle_reset() {
    on_trigger_change(DEFAULT_SLASH_TRIGGER);
    set_draft(DEFAULT_SLASH_TRIGGER);
    close_settings();
  }

  return (
    <div className="relative">
      <button
        type="button"
        className="button-base button-ghost"
        aria-haspopup="dialog"
        aria-expanded={is_open}
        onClick={() => (is_open ? close_settings() : open_settings())}
      >
        <SlashIcon />
        <span>{t('editor.slashKey')}</span>
        <span className="bg-surface-muted px-2 py-0.5 font-mono text-xs text-ink-muted">
          {trigger}
        </span>
      </button>

      {is_open ? (
        <div
          role="dialog"
          aria-label={t('editor.slashSettings')}
          className="absolute right-0 top-full z-20 mt-2 w-64 border border-line bg-surface p-3 shadow-xl"
        >
          <form className="flex flex-col gap-3" onSubmit={handle_submit}>
            <label className="title-4 text-ink" htmlFor="slash-trigger-input">
              {t('editor.triggerKey')}
            </label>
            <input
              id="slash-trigger-input"
              value={draft}
              onChange={(event) => set_draft(event.target.value)}
              autoFocus
              className="w-full border border-line-strong bg-surface px-3 py-2 font-mono text-sm text-ink focus-visible:border-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            />
            <p className="text-xs text-ink-subtle">
              {t('editor.triggerHelp')}
            </p>

            {error ? (
              <p className="text-sm text-danger" role="alert">
                {error}
              </p>
            ) : null}

            <div className="flex items-center justify-end gap-2">
              <button type="button" className="button-base button-ghost" onClick={handle_reset}>
                {t('common.reset')}
              </button>
              <button type="submit" className="button-base button-secondary">
                {t('common.save')}
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}
