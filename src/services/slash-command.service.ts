import {
  DEFAULT_LANGUAGE,
  translate,
  type Language,
  type TranslationKey,
} from './i18n.service';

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
  label_key: TranslationKey;
  description_key: TranslationKey;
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
    label_key: 'slash.text.label',
    description_key: 'slash.text.description',
    insertion: insertion_at_end(''),
  },
  {
    id: 'heading-1',
    label_key: 'slash.heading1.label',
    description_key: 'slash.heading1.description',
    insertion: insertion_at_end('# '),
  },
  {
    id: 'heading-2',
    label_key: 'slash.heading2.label',
    description_key: 'slash.heading2.description',
    insertion: insertion_at_end('## '),
  },
  {
    id: 'heading-3',
    label_key: 'slash.heading3.label',
    description_key: 'slash.heading3.description',
    insertion: insertion_at_end('### '),
  },
  {
    id: 'bullet-list',
    label_key: 'slash.bulletList.label',
    description_key: 'slash.bulletList.description',
    insertion: insertion_at_end('- '),
  },
  {
    id: 'numbered-list',
    label_key: 'slash.numberedList.label',
    description_key: 'slash.numberedList.description',
    insertion: insertion_at_end('1. '),
  },
  {
    id: 'blockquote',
    label_key: 'slash.blockquote.label',
    description_key: 'slash.blockquote.description',
    insertion: insertion_at_end('> '),
  },
  {
    id: 'separator',
    label_key: 'slash.separator.label',
    description_key: 'slash.separator.description',
    insertion: insertion_at_end('---\n'),
  },
  {
    id: 'image',
    label_key: 'slash.image.label',
    description_key: 'slash.image.description',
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

export function slash_command_label(
  command: SlashCommandDefinition,
  language: Language = DEFAULT_LANGUAGE,
): string {
  return translate(language, command.label_key);
}

export function slash_command_description(
  command: SlashCommandDefinition,
  language: Language = DEFAULT_LANGUAGE,
): string {
  return translate(language, command.description_key);
}

export function filter_slash_commands(
  query: string,
  commands: readonly SlashCommandDefinition[] = SLASH_COMMANDS,
  language: Language = DEFAULT_LANGUAGE,
): readonly SlashCommandDefinition[] {
  const term = query.trim().toLowerCase();

  if (!term) {
    return commands;
  }

  return commands.filter((command) => {
    const label = slash_command_label(command, language).toLowerCase();
    const description = slash_command_description(command, language).toLowerCase();

    return (
      label.includes(term) ||
      description.includes(term) ||
      command.id.toLowerCase().includes(term)
    );
  });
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
