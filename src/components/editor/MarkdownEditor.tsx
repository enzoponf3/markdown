import { markdown, markdownLanguage } from '@codemirror/lang-markdown';
import { HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { tags } from '@lezer/highlight';
import { Prec } from '@codemirror/state';
import { EditorView, placeholder } from '@codemirror/view';
import { basicSetup } from 'codemirror';
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { useLanguage } from '../../hooks/useLanguage';
import {
  apply_slash_command,
  DEFAULT_SLASH_TRIGGER,
  filter_slash_commands,
  find_slash_query,
  SLASH_COMMANDS,
  type SlashCommandDefinition,
} from '../../services/slash-command.service';
import { SlashCommandMenu } from './SlashCommandMenu';

export interface MarkdownEditorHandle {
  insert_text: (text: string) => void;
}

interface MarkdownEditorProps {
  value: string;
  on_change: (value: string) => void;
  slash_trigger?: string;
  show_line_numbers?: boolean;
}

interface SlashMenuState {
  start: number;
  query: string;
  commands: readonly SlashCommandDefinition[];
  active_index: number;
  position: { left: number; top: number };
}

export const DEFAULT_SHOW_LINE_NUMBERS = false;
export const EDITOR_FONT_SIZE = '16px';
export const EDITOR_LINE_HEIGHT = '1.7';
export const EDITOR_MARKER_COLOR = 'var(--ink-subtle)';

export const MARKDOWN_HIGHLIGHT_STYLE = HighlightStyle.define([
  { tag: tags.url, color: 'var(--primary)' },
  { tag: tags.atom, color: 'var(--primary)' },
  { tag: tags.processingInstruction, color: EDITOR_MARKER_COLOR },
  { tag: tags.contentSeparator, color: EDITOR_MARKER_COLOR },
  { tag: tags.comment, color: EDITOR_MARKER_COLOR },
  { tag: tags.heading1, fontSize: '1.5em', fontWeight: '700', lineHeight: '1.3' },
  { tag: tags.heading2, fontSize: '1.3em', fontWeight: '650', lineHeight: '1.35' },
  { tag: tags.heading3, fontSize: '1.15em', fontWeight: '650' },
  { tag: tags.strong, fontWeight: '700' },
  { tag: tags.emphasis, fontStyle: 'italic' },
  { tag: tags.monospace, fontFamily: 'var(--font-mono)' },
  { tag: tags.quote, color: 'var(--ink-muted)' },
]);

const EDITOR_THEME = EditorView.theme({
  '&': {
    height: '100%',
    backgroundColor: 'transparent',
    color: 'var(--ink)',
    caretColor: 'var(--primary)',
  },
  '&.cm-focused': {
    outline: 'none',
  },
  '.cm-scroller': {
    fontFamily: 'var(--font-sans), ui-sans-serif, system-ui, sans-serif',
    fontSize: EDITOR_FONT_SIZE,
    lineHeight: EDITOR_LINE_HEIGHT,
  },
  '.cm-content': {
    padding: '16px 0',
  },
  '.cm-content ::selection, .cm-content::selection': {
    color: 'var(--canvas)',
  },
  '.cm-selectionBackground': {
    backgroundColor: 'var(--primary) !important',
  },
  '.cm-cursor, .cm-dropCursor': {
    borderLeftColor: 'var(--primary)',
  },
  '&.cm-focused > .cm-scroller > .cm-cursorLayer .cm-cursor': {
    borderLeftColor: 'var(--primary)',
  },
  '.cm-gutters': {
    backgroundColor: 'transparent',
    border: 'none',
    color: 'var(--ink-subtle)',
  },
  '.cm-activeLine': {
    backgroundColor: 'color-mix(in srgb, var(--ink) 6%, transparent)',
  },
  '.cm-activeLineGutter': {
    backgroundColor: 'transparent',
  },
});

export const MarkdownEditor = forwardRef<MarkdownEditorHandle, MarkdownEditorProps>(
  function MarkdownEditor(
    {
      value,
      on_change,
      slash_trigger = DEFAULT_SLASH_TRIGGER,
      show_line_numbers = DEFAULT_SHOW_LINE_NUMBERS,
    },
    ref,
  ) {
    const { language, t } = useLanguage();
    const host_ref = useRef<HTMLDivElement>(null);
    const view_ref = useRef<EditorView | null>(null);
    const on_change_ref = useRef(on_change);
    const slash_trigger_ref = useRef(slash_trigger);
    const language_ref = useRef(language);
    const slash_state_ref = useRef<SlashMenuState | null>(null);
    const dismissed_start_ref = useRef<number | null>(null);
    const [slash_menu, set_slash_menu] = useState<SlashMenuState | null>(null);

    function close_slash_menu() {
      slash_state_ref.current = null;
      set_slash_menu(null);
    }

    function insert_slash_command(command: SlashCommandDefinition) {
      const view = view_ref.current;
      const menu = slash_state_ref.current;

      if (!view || !menu) {
        return;
      }

      const cursor = view.state.selection.main.head;
      const result = apply_slash_command(
        view.state.doc.toString(),
        menu.start,
        cursor,
        command,
      );

      view.dispatch({
        changes: { from: menu.start, to: cursor, insert: command.insertion.text },
        selection: {
          anchor: result.selection_start,
          head: result.selection_end,
        },
      });
      close_slash_menu();
      view.focus();
    }

    function handle_active_change(index: number) {
      const menu = slash_state_ref.current;

      if (!menu) {
        return;
      }

      const next = { ...menu, active_index: index };
      slash_state_ref.current = next;
      set_slash_menu(next);
    }

    useEffect(() => {
      on_change_ref.current = on_change;
    }, [on_change]);

    useEffect(() => {
      language_ref.current = language;
    }, [language]);

    useEffect(() => {
      slash_trigger_ref.current = slash_trigger;
      dismissed_start_ref.current = null;
      slash_state_ref.current = null;
      set_slash_menu(null);
    }, [slash_trigger]);

    useEffect(() => {
      if (!host_ref.current) {
        return;
      }

      function menu_position(view: EditorView, position: number) {
        const coords = view.coordsAtPos(position);
        const host = host_ref.current;
        const fallback_left = host ? host.getBoundingClientRect().left + 8 : 8;
        const fallback_top = host ? host.getBoundingClientRect().top + 8 : 8;
        const left = coords?.left ?? fallback_left;
        const top = coords?.bottom ?? fallback_top;
        const max_left =
          typeof window === 'undefined' ? left : Math.max(8, window.innerWidth - 304);
        const max_top =
          typeof window === 'undefined' ? top : Math.max(8, window.innerHeight - 380);

        return {
          left: Math.max(8, Math.min(left, max_left)),
          top: Math.max(8, Math.min(top, max_top)),
        };
      }

      function sync_slash_menu(view: EditorView) {
        const cursor = view.state.selection.main.head;
        const text_before_cursor = view.state.doc.sliceString(0, cursor);
        const found = find_slash_query(text_before_cursor, slash_trigger_ref.current);

        if (!found) {
          dismissed_start_ref.current = null;

          if (slash_state_ref.current) {
            close_slash_menu();
          }

          return;
        }

        if (dismissed_start_ref.current === found.start) {
          return;
        }

        const previous = slash_state_ref.current;
        const commands = filter_slash_commands(
          found.query,
          SLASH_COMMANDS,
          language_ref.current,
        );
        const query_changed = previous?.query !== found.query || previous?.start !== found.start;
        const last_index = Math.max(commands.length - 1, 0);
        const active_index = query_changed
          ? 0
          : Math.min(previous?.active_index ?? 0, last_index);
        const next: SlashMenuState = {
          start: found.start,
          query: found.query,
          commands,
          active_index,
          position: menu_position(view, found.start),
        };

        slash_state_ref.current = next;
        set_slash_menu(next);
      }

      const view = new EditorView({
        doc: value,
        extensions: [
          basicSetup,
          markdown({ base: markdownLanguage }),
          syntaxHighlighting(MARKDOWN_HIGHLIGHT_STYLE),
          placeholder(t('editor.emptyPlaceholder')),
          EditorView.lineWrapping,
          EDITOR_THEME,
          EditorView.updateListener.of((update) => {
            if (update.docChanged) {
              on_change_ref.current(update.state.doc.toString());
            }

            if (update.docChanged || update.selectionSet) {
              sync_slash_menu(update.view);
            }
          }),
          Prec.highest(
            EditorView.domEventHandlers({
              keydown(event) {
                const menu = slash_state_ref.current;

                if (!menu) {
                  return false;
                }

                if (event.key === 'Escape') {
                  event.preventDefault();
                  dismissed_start_ref.current = menu.start;
                  close_slash_menu();
                  return true;
                }

                if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                  if (menu.commands.length === 0) {
                    return false;
                  }

                  event.preventDefault();
                  const delta = event.key === 'ArrowDown' ? 1 : -1;
                  const active_index =
                    (menu.active_index + delta + menu.commands.length) % menu.commands.length;
                  const next = { ...menu, active_index };
                  slash_state_ref.current = next;
                  set_slash_menu(next);
                  return true;
                }

                if (event.key === 'Enter' || event.key === 'Tab') {
                  const command = menu.commands[menu.active_index];

                  if (!command) {
                    return false;
                  }

                  event.preventDefault();
                  insert_slash_command(command);
                  return true;
                }

                return false;
              },
            }),
          ),
        ],
        parent: host_ref.current,
      });

      view_ref.current = view;

      return () => {
        view.destroy();
        view_ref.current = null;
      };
    }, []);

    useEffect(() => {
      const view = view_ref.current;

      if (!view) {
        return;
      }

      const current_value = view.state.doc.toString();

      if (current_value === value) {
        return;
      }

      view.dispatch({
        changes: { from: 0, to: current_value.length, insert: value },
      });
    }, [value]);

    useImperativeHandle(
      ref,
      () => ({
        insert_text(text: string) {
          const view = view_ref.current;

          if (!view) {
            return;
          }

          const { from, to } = view.state.selection.main;
          view.dispatch({
            changes: { from, to, insert: text },
            selection: { anchor: from + text.length },
          });
          view.focus();
        },
      }),
      [],
    );

    return (
      <div
        className={`editor-host relative h-full min-h-0${show_line_numbers ? 'show-line-numbers' : ''
          }`}
      >
        <div ref={host_ref} className="h-full min-h-0" />

        {slash_menu ? (
          <SlashCommandMenu
            commands={slash_menu.commands}
            active_index={slash_menu.active_index}
            trigger={slash_trigger}
            position={slash_menu.position}
            on_select={insert_slash_command}
            on_active_change={handle_active_change}
          />
        ) : null}
      </div>
    );
  },
);
