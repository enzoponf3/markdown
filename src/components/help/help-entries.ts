import type { TranslationKey } from '../../services/i18n.service';

export type HelpPreviewKind =
  | 'heading-1'
  | 'heading-2'
  | 'bold'
  | 'italic'
  | 'inline-code'
  | 'link'
  | 'bullet-list'
  | 'numbered-list'
  | 'task-list'
  | 'blockquote'
  | 'separator'
  | 'code-block'
  | 'table'
  | 'image';

export interface HelpEntry {
  label_key: TranslationKey;
  notation: string;
  preview: HelpPreviewKind;
}

export interface HelpSection {
  title_key: TranslationKey;
  entries: readonly HelpEntry[];
}

export const HELP_SECTIONS: readonly HelpSection[] = [
  {
    title_key: 'help.section.text',
    entries: [
      {
        label_key: 'help.entry.heading1',
        notation: '# Heading 1',
        preview: 'heading-1',
      },
      {
        label_key: 'help.entry.heading2',
        notation: '## Heading 2',
        preview: 'heading-2',
      },
      { label_key: 'help.entry.bold', notation: '**Bold text**', preview: 'bold' },
      {
        label_key: 'help.entry.italic',
        notation: '*Italic text*',
        preview: 'italic',
      },
      {
        label_key: 'help.entry.inlineCode',
        notation: '`inline code`',
        preview: 'inline-code',
      },
      {
        label_key: 'help.entry.link',
        notation: '[Link text](https://example.com)',
        preview: 'link',
      },
    ],
  },
  {
    title_key: 'help.section.lists',
    entries: [
      {
        label_key: 'help.entry.bulletList',
        notation: '- Bullet item\n- Another item',
        preview: 'bullet-list',
      },
      {
        label_key: 'help.entry.numberedList',
        notation: '1. First item\n2. Second item',
        preview: 'numbered-list',
      },
      {
        label_key: 'help.entry.taskList',
        notation: '- [ ] Todo\n- [x] Done',
        preview: 'task-list',
      },
    ],
  },
  {
    title_key: 'help.section.blocks',
    entries: [
      {
        label_key: 'help.entry.blockquote',
        notation: '> Quoted paragraph',
        preview: 'blockquote',
      },
      { label_key: 'help.entry.separator', notation: '---', preview: 'separator' },
      {
        label_key: 'help.entry.codeBlock',
        notation: '```\nconst answer = 42;\n```',
        preview: 'code-block',
      },
      {
        label_key: 'help.entry.table',
        notation: '| A | B |\n| - | - |\n| 1 | 2 |',
        preview: 'table',
      },
    ],
  },
  {
    title_key: 'help.section.images',
    entries: [
      {
        label_key: 'help.entry.image',
        notation: '![Alt text](asset:<image-id>)',
        preview: 'image',
      },
    ],
  },
];
