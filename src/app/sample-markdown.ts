export const SAMPLE_MARKDOWN = `# Write in Markdown, publish with confidence

This workspace keeps your article, your images, and your preferences in this browser. No account, no server, no waiting.

## Why local first

Your writing should stay available even when the network does not. Every article and every image lives in IndexedDB, so a reload never loses your work.

> The Markdown source is the single source of truth.

## What ships in this scaffold

- Asset manager with drag and drop image uploads
- CodeMirror editor with Markdown highlighting
- Live preview with tables, task lists, and sanitized HTML
- Share links that encode the article in the URL
- PDF export with embedded images

## Task list

- [x] Three panel workspace
- [x] Local persistence with IndexedDB
- [ ] Add your own article

## Keyboard first

| Shortcut | Action |
| --- | --- |
| Ctrl + S | Save now |
| Tab | Indent |
| Ctrl + Z | Undo |

\`\`\`ts
export function greet(name: string): string {
  return \`Hello, \${name}\`;
}
\`\`\`

Images stored in the asset manager are referenced with \`asset:\` ids, so the Markdown stays readable and portable as text.
`;
