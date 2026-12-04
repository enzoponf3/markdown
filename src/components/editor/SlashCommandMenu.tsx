import { useEffect, useRef } from 'react';
import { useLanguage } from '../../hooks/useLanguage';
import type { SlashCommandDefinition } from '../../services/slash-command.service';
import { scroll_delta_to_reveal } from './slash-menu-scroll';

interface SlashCommandMenuProps {
  commands: readonly SlashCommandDefinition[];
  active_index: number;
  trigger: string;
  position: { left: number; top: number };
  on_select: (command: SlashCommandDefinition) => void;
  on_active_change: (index: number) => void;
}

export function SlashCommandMenu({
  commands,
  active_index,
  trigger,
  position,
  on_select,
  on_active_change,
}: SlashCommandMenuProps) {
  const { t } = useLanguage();
  const list_ref = useRef<HTMLUListElement>(null);
  const option_refs = useRef<Array<HTMLButtonElement | null>>([]);

  useEffect(() => {
    const list = list_ref.current;
    const option = option_refs.current[active_index];

    if (!list || !option) {
      return;
    }

    const list_rect = list.getBoundingClientRect();
    const option_rect = option.getBoundingClientRect();
    const delta = scroll_delta_to_reveal(
      list_rect.top,
      list_rect.bottom,
      option_rect.top,
      option_rect.bottom,
    );

    if (delta !== 0) {
      list.scrollTop += delta;
    }
  }, [active_index, commands]);

  return (
    <div
      role="listbox"
      aria-label={t('editor.slashCommands')}
      className="fixed z-30 w-72 overflow-hidden rounded-xl border border-line bg-surface shadow-xl"
      style={{ left: position.left, top: position.top }}
    >
      <div className="flex items-center justify-between border-b border-line px-3 py-2">
        <span className="caption-4 uppercase tracking-widest text-ink-subtle">
          {t('editor.insert')}
        </span>
        <span className="rounded bg-surface-muted px-2 py-0.5 font-mono text-xs text-ink-muted">
          {trigger}
        </span>
      </div>

      {commands.length === 0 ? (
        <p className="px-3 py-4 text-sm text-ink-subtle">{t('editor.noBlocks')}</p>
      ) : (
        <ul ref={list_ref} className="max-h-72 overflow-y-auto p-1">
          {commands.map((command, index) => (
            <li key={command.id}>
              <button
                ref={(element) => {
                  option_refs.current[index] = element;
                }}
                type="button"
                role="option"
                aria-selected={index === active_index}
                onMouseDown={(event) => event.preventDefault()}
                onMouseEnter={() => on_active_change(index)}
                onClick={() => on_select(command)}
                className={`flex w-full flex-col items-start gap-0.5 rounded-lg px-3 py-2 text-left transition-colors duration-150 ${
                  index === active_index ? 'bg-primary text-on-primary' : 'text-ink hover:bg-surface-muted'
                }`}
              >
                <span className="text-sm font-semibold">{t(command.label_key)}</span>
                <span
                  className={`text-xs ${
                    index === active_index ? 'text-on-primary/70' : 'text-ink-subtle'
                  }`}
                >
                  {t(command.description_key)}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <p className="border-t border-line px-3 py-2 text-xs text-ink-subtle">
        {t('editor.slashHint')}
      </p>
    </div>
  );
}
