import { describe, expect, it } from 'vitest';
import {
  apply_slash_command,
  DEFAULT_SLASH_TRIGGER,
  filter_slash_commands,
  find_slash_query,
  normalize_slash_trigger,
  SLASH_COMMANDS,
  SlashCommandError,
  type SlashCommandDefinition,
} from '../src/services/slash-command.service';

function get_command(id: SlashCommandDefinition['id']): SlashCommandDefinition {
  const command = SLASH_COMMANDS.find((item) => item.id === id);

  if (!command) {
    throw new Error(`Missing slash command: ${id}`);
  }

  return command;
}

describe('slash command trigger', () => {
  it('defaults to a forward slash', () => {
    expect(DEFAULT_SLASH_TRIGGER).toBe('/');
  });

  it('accepts a single printable character', () => {
    expect(normalize_slash_trigger('/')).toBe('/');
    expect(normalize_slash_trigger(' & ')).toBe('&');
  });

  it('rejects empty, multi character and whitespace triggers', () => {
    expect(() => normalize_slash_trigger('')).toThrow(SlashCommandError);
    expect(() => normalize_slash_trigger('//')).toThrow(SlashCommandError);
    expect(() => normalize_slash_trigger(' ')).toThrow(SlashCommandError);
    expect(() => normalize_slash_trigger('\n')).toThrow(SlashCommandError);
  });
});

describe('slash query detection', () => {
  it('detects the trigger at the start of the document', () => {
    expect(find_slash_query('/', '/')).toEqual({ start: 0, query: '' });
    expect(find_slash_query('/hea', '/')).toEqual({ start: 0, query: 'hea' });
  });

  it('detects the trigger after indentation on the current line', () => {
    expect(find_slash_query('Paragraph\n  /head', '/')).toEqual({
      start: 12,
      query: 'head',
    });
  });

  it('ignores triggers that appear inside text', () => {
    expect(find_slash_query('hello /world', '/')).toBeNull();
  });

  it('closes the query when whitespace is typed', () => {
    expect(find_slash_query('/head ing', '/')).toBeNull();
  });

  it('uses a custom trigger character', () => {
    expect(find_slash_query('@head', '@')).toEqual({ start: 0, query: 'head' });
    expect(find_slash_query('/head', '@')).toBeNull();
  });

  it('treats regular expression characters literally', () => {
    expect(find_slash_query('&quo', '&')).toEqual({ start: 0, query: 'quo' });
  });
});

describe('slash command filtering', () => {
  it('returns every command for an empty query', () => {
    expect(filter_slash_commands('')).toHaveLength(SLASH_COMMANDS.length);
  });

  it('matches labels case insensitively', () => {
    const matches = filter_slash_commands('HEADING');

    expect(matches.map((command) => command.id)).toEqual([
      'heading-1',
      'heading-2',
      'heading-3',
    ]);
  });

  it('matches command identifiers', () => {
    expect(filter_slash_commands('quote').map((command) => command.id)).toEqual([
      'blockquote',
    ]);
  });

  it('returns no commands when nothing matches', () => {
    expect(filter_slash_commands('does-not-exist')).toEqual([]);
  });
});

describe('slash command insertion', () => {
  it('replaces the query and places the cursor after a heading marker', () => {
    const result = apply_slash_command('/head', 0, 5, get_command('heading-1'));

    expect(result).toEqual({
      content: '# ',
      selection_start: 2,
      selection_end: 2,
    });
  });

  it('preserves the content before and after the query', () => {
    const result = apply_slash_command('Intro\n/head\nOutro', 6, 11, get_command('heading-2'));

    expect(result.content).toBe('Intro\n## \nOutro');
    expect(result.selection_start).toBe(9);
    expect(result.selection_end).toBe(9);
  });

  it('removes the trigger for plain text so typing can continue', () => {
    const result = apply_slash_command('/text', 0, 5, get_command('text'));

    expect(result).toEqual({
      content: '',
      selection_start: 0,
      selection_end: 0,
    });
  });

  it('selects the image alt text for immediate typing', () => {
    const result = apply_slash_command('/img', 0, 4, get_command('image'));

    expect(result.content).toBe('![alt text](url)');
    expect(result.selection_start).toBe(2);
    expect(result.selection_end).toBe(10);
  });

  it('adds a separator line', () => {
    const result = apply_slash_command('/sep', 0, 4, get_command('separator'));

    expect(result.content).toBe('---\n');
    expect(result.selection_start).toBe(4);
  });

  it('throws when the range is outside the document', () => {
    const command = get_command('text');

    expect(() => apply_slash_command('abc', -1, 0, command)).toThrow(SlashCommandError);
    expect(() => apply_slash_command('abc', 2, 1, command)).toThrow(SlashCommandError);
    expect(() => apply_slash_command('abc', 0, 4, command)).toThrow(SlashCommandError);
  });
});

describe('slash command catalog', () => {
  it('contains the expected basic blocks', () => {
    expect(SLASH_COMMANDS.map((command) => command.id)).toEqual([
      'text',
      'heading-1',
      'heading-2',
      'heading-3',
      'bullet-list',
      'numbered-list',
      'blockquote',
      'separator',
      'image',
    ]);
  });

  it('defines valid cursor selections for every command', () => {
    for (const command of SLASH_COMMANDS) {
      const { text, selection_start, selection_end } = command.insertion;

      expect(selection_start).toBeGreaterThanOrEqual(0);
      expect(selection_end).toBeGreaterThanOrEqual(selection_start);
      expect(selection_end).toBeLessThanOrEqual(text.length);
    }
  });
});
