import { useState, type FormEvent } from 'react';
import {
  DEFAULT_SLASH_TRIGGER,
  normalize_slash_trigger,
  SlashCommandError,
} from '../../services/slash-command.service';

interface SlashTriggerButtonProps {
  trigger: string;
  on_trigger_change: (trigger: string) => void;
}

export function SlashTriggerButton({
  trigger,
  on_trigger_change,
}: SlashTriggerButtonProps) {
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
    } catch (cause) {
      set_error(
        cause instanceof SlashCommandError
          ? cause.message
          : 'The trigger could not be saved.',
      );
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
        Slash key
        <span className="rounded bg-neutral-100 px-2 py-0.5 font-mono text-xs text-neutral-700">
          {trigger}
        </span>
      </button>

      {is_open ? (
        <div
          role="dialog"
          aria-label="Slash trigger settings"
          className="absolute right-0 top-full z-20 mt-2 w-64 rounded-xl border border-neutral-200 bg-white p-3 shadow-xl"
        >
          <form className="flex flex-col gap-3" onSubmit={handle_submit}>
            <label className="title-4 text-neutral-900" htmlFor="slash-trigger-input">
              Trigger key
            </label>
            <input
              id="slash-trigger-input"
              value={draft}
              onChange={(event) => set_draft(event.target.value)}
              autoFocus
              className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 font-mono text-sm text-neutral-900 focus-visible:border-neutral-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-neutral-900"
            />
            <p className="text-xs text-neutral-500">
              Use a single character. Type it at the start of a line to open the menu.
            </p>

            {error ? (
              <p className="text-sm text-red-700" role="alert">
                {error}
              </p>
            ) : null}

            <div className="flex items-center justify-end gap-2">
              <button type="button" className="button-base button-ghost" onClick={handle_reset}>
                Reset
              </button>
              <button type="submit" className="button-base button-secondary">
                Save
              </button>
            </div>
          </form>
        </div>
      ) : null}
    </div>
  );
}
