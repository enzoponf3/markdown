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
  label: string;
  notation: string;
  preview: HelpPreviewKind;
}

export interface HelpSection {
  title: string;
  entries: readonly HelpEntry[];
}

export const HELP_SECTIONS: readonly HelpSection[] = [
  {
    title: 'Text',
    entries: [
      { label: 'Heading 1', notation: '# Heading 1', preview: 'heading-1' },
      { label: 'Heading 2', notation: '## Heading 2', preview: 'heading-2' },
      { label: 'Bold', notation: '**Bold text**', preview: 'bold' },
      { label: 'Italic', notation: '*Italic text*', preview: 'italic' },
      { label: 'Inline code', notation: '`inline code`', preview: 'inline-code' },
      {
        label: 'Link',
        notation: '[Link text](https://example.com)',
        preview: 'link',
      },
    ],
  },
  {
    title: 'Lists',
    entries: [
      {
        label: 'Bullet list',
        notation: '- Bullet item\n- Another item',
        preview: 'bullet-list',
      },
      {
        label: 'Numbered list',
        notation: '1. First item\n2. Second item',
        preview: 'numbered-list',
      },
      {
        label: 'Task list',
        notation: '- [ ] Todo\n- [x] Done',
        preview: 'task-list',
      },
    ],
  },
  {
    title: 'Blocks',
    entries: [
      {
        label: 'Blockquote',
        notation: '> Quoted paragraph',
        preview: 'blockquote',
      },
      { label: 'Separator', notation: '---', preview: 'separator' },
      {
        label: 'Code block',
        notation: '```\nconst answer = 42;\n```',
        preview: 'code-block',
      },
      {
        label: 'Table',
        notation: '| A | B |\n| - | - |\n| 1 | 2 |',
        preview: 'table',
      },
    ],
  },
  {
    title: 'Images',
    entries: [
      {
        label: 'Local image',
        notation: '![Alt text](asset:<image-id>)',
        preview: 'image',
      },
    ],
  },
];
