export const DEFAULT_SLASH_TRIGGER = '/';

export class SlashCommandError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'SlashCommandError';
  }
}

export type SlashCommandId =
  | 'text'
  | 'heading-1'
  | 'heading-2'
  | 'heading-3'
  | 'bullet-list'
  | 'numbered-list'
  | 'blockquote'
  | 'separator'
  | 'image';

export interface SlashCommandInsertion {
  text: string;
  selection_start: number;
  selection_end: number;
}

export interface SlashCommandDefinition {
  id: SlashCommandId;
  label: string;
  description: string;
  insertion: SlashCommandInsertion;
}

export interface SlashQuery {
  start: number;
  query: string;
}

export interface SlashCommandResult {
  content: string;
  selection_start: number;
  selection_end: number;
}

function insertion_at_end(text: string): SlashCommandInsertion {
  return { text, selection_start: text.length, selection_end: text.length };
}

export const SLASH_COMMANDS: readonly SlashCommandDefinition[] = [
  {
    id: 'text',
    label: 'Text',
    description: 'Plain paragraph',
    insertion: insertion_at_end(''),
  },
  {
    id: 'heading-1',
    label: 'Heading 1',
    description: 'Level one heading',
    insertion: insertion_at_end('# '),
  },
  {
    id: 'heading-2',
    label: 'Heading 2',
    description: 'Level two heading',
    insertion: insertion_at_end('## '),
  },
  {
    id: 'heading-3',
    label: 'Heading 3',
    description: 'Level three heading',
    insertion: insertion_at_end('### '),
  },
  {
    id: 'bullet-list',
    label: 'Bullet list',
    description: 'Unordered list item',
    insertion: insertion_at_end('- '),
  },
  {
    id: 'numbered-list',
    label: 'Numbered list',
    description: 'Ordered list item',
    insertion: insertion_at_end('1. '),
  },
  {
    id: 'blockquote',
    label: 'Blockquote',
    description: 'Quoted paragraph',
    insertion: insertion_at_end('> '),
  },
  {
    id: 'separator',
    label: 'Separator',
    description: 'Horizontal rule',
    insertion: insertion_at_end('---\n'),
  },
  {
    id: 'image',
    label: 'Image',
    description: 'Markdown image',
    insertion: { text: '![alt text](url)', selection_start: 2, selection_end: 10 },
  },
];

export function normalize_slash_trigger(value: string): string {
  const trigger = value.trim();

  if (trigger.length !== 1) {
    throw new SlashCommandError('The trigger must be a single character.');
  }

  if (/\s/.test(trigger)) {
    throw new SlashCommandError('The trigger cannot be whitespace.');
  }

  return trigger;
}

export function find_slash_query(
  text_before_cursor: string,
  trigger: string,
): SlashQuery | null {
  const normalized_trigger = normalize_slash_trigger(trigger);
  const line_start = text_before_cursor.lastIndexOf('\n') + 1;
  const line = text_before_cursor.slice(line_start);
  let index = 0;

  while (line[index] === ' ' || line[index] === '\t') {
    index += 1;
  }

  if (line[index] !== normalized_trigger) {
    return null;
  }

  const query = line.slice(index + 1);

  if (/\s/.test(query)) {
    return null;
  }

  return { start: line_start + index, query };
}

export function filter_slash_commands(
  query: string,
  commands: readonly SlashCommandDefinition[] = SLASH_COMMANDS,
): readonly SlashCommandDefinition[] {
  const term = query.trim().toLowerCase();

  if (!term) {
    return commands;
  }

  return commands.filter(
    (command) =>
      command.label.toLowerCase().includes(term) ||
      command.id.toLowerCase().includes(term),
  );
}

export function apply_slash_command(
  content: string,
  query_start: number,
  cursor_offset: number,
  command: SlashCommandDefinition,
): SlashCommandResult {
  if (
    query_start < 0 ||
    cursor_offset < query_start ||
    cursor_offset > content.length
  ) {
    throw new SlashCommandError('The slash command range is outside the document.');
  }

  const { text, selection_start, selection_end } = command.insertion;
  const new_content =
    content.slice(0, query_start) + text + content.slice(cursor_offset);

  return {
    content: new_content,
    selection_start: query_start + selection_start,
    selection_end: query_start + selection_end,
  };
}
