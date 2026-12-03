import type { SlashCommandDefinition } from '../../services/slash-command.service';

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
  return (
    <div
      role="listbox"
      aria-label="Slash commands"
      className="fixed z-30 w-72 overflow-hidden rounded-xl border border-line bg-surface shadow-xl"
      style={{ left: position.left, top: position.top }}
    >
      <div className="flex items-center justify-between border-b border-line px-3 py-2">
        <span className="caption-4 uppercase tracking-widest text-ink-subtle">Insert</span>
        <span className="rounded bg-surface-muted px-2 py-0.5 font-mono text-xs text-ink-muted">
          {trigger}
        </span>
      </div>

      {commands.length === 0 ? (
        <p className="px-3 py-4 text-sm text-ink-subtle">No blocks match this query.</p>
      ) : (
        <ul className="max-h-72 overflow-y-auto p-1">
          {commands.map((command, index) => (
            <li key={command.id}>
              <button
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
                <span className="text-sm font-semibold">{command.label}</span>
                <span
                  className={`text-xs ${
                    index === active_index ? 'text-on-primary/70' : 'text-ink-subtle'
                  }`}
                >
                  {command.description}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <p className="border-t border-line px-3 py-2 text-xs text-ink-subtle">
        Arrow keys navigate · Enter inserts · Esc closes
      </p>
    </div>
  );
}
