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
      className="fixed z-30 w-72 overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-xl"
      style={{ left: position.left, top: position.top }}
    >
      <div className="flex items-center justify-between border-b border-neutral-200 px-3 py-2">
        <span className="caption-4 uppercase tracking-widest text-neutral-500">Insert</span>
        <span className="rounded bg-neutral-100 px-2 py-0.5 font-mono text-xs text-neutral-700">
          {trigger}
        </span>
      </div>

      {commands.length === 0 ? (
        <p className="px-3 py-4 text-sm text-neutral-500">No blocks match this query.</p>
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
                  index === active_index ? 'bg-neutral-900 text-white' : 'text-neutral-900 hover:bg-neutral-100'
                }`}
              >
                <span className="text-sm font-semibold">{command.label}</span>
                <span
                  className={`text-xs ${
                    index === active_index ? 'text-neutral-300' : 'text-neutral-500'
                  }`}
                >
                  {command.description}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <p className="border-t border-neutral-200 px-3 py-2 text-xs text-neutral-500">
        Arrow keys navigate · Enter inserts · Esc closes
      </p>
    </div>
  );
}
