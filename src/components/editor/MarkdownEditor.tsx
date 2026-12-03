import { markdown, markdownLanguage } from '@codemirror/lang-markdown';
import { EditorView } from '@codemirror/view';
import { basicSetup } from 'codemirror';
import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

export interface MarkdownEditorHandle {
  insert_text: (text: string) => void;
}

interface MarkdownEditorProps {
  value: string;
  on_change: (value: string) => void;
}

const EDITOR_THEME = EditorView.theme({
  '&': {
    height: '100%',
    backgroundColor: 'transparent',
    color: '#171717',
  },
  '&.cm-focused': {
    outline: 'none',
  },
  '.cm-scroller': {
    fontFamily: 'var(--font-mono), ui-monospace, monospace',
    fontSize: '14px',
    lineHeight: '1.7',
  },
  '.cm-content': {
    padding: '16px 0',
  },
  '.cm-gutters': {
    backgroundColor: 'transparent',
    border: 'none',
    color: '#a3a3a3',
  },
  '.cm-activeLine': {
    backgroundColor: '#f5f5f5',
  },
  '.cm-activeLineGutter': {
    backgroundColor: 'transparent',
  },
});

export const MarkdownEditor = forwardRef<MarkdownEditorHandle, MarkdownEditorProps>(
  function MarkdownEditor({ value, on_change }, ref) {
    const host_ref = useRef<HTMLDivElement>(null);
    const view_ref = useRef<EditorView | null>(null);
    const on_change_ref = useRef(on_change);

    useEffect(() => {
      on_change_ref.current = on_change;
    }, [on_change]);

    useEffect(() => {
      if (!host_ref.current) {
        return;
      }

      const view = new EditorView({
        doc: value,
        extensions: [
          basicSetup,
          markdown({ base: markdownLanguage }),
          EditorView.lineWrapping,
          EDITOR_THEME,
          EditorView.updateListener.of((update) => {
            if (update.docChanged) {
              on_change_ref.current(update.state.doc.toString());
            }
          }),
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

    return <div ref={host_ref} className="h-full min-h-0" />;
  },
);
