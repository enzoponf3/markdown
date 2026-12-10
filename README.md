# Peaf

**A local-first studio for Markdown articles.** Write, preview, organize and share long-form Markdown without an account, a backend, or a network round trip. Your articles and images stay in this browser; the Markdown source stays portable.

Peaf is named after a blend of *page* and *leaf*: a quiet, editorial place to draft, not another cloud dashboard.

## Why Peaf

- **Local first.** Articles, images and preferences are stored in IndexedDB and `localStorage`. There is no server to trust and nothing to sync before you can write.
- **Markdown is the source of truth.** The editor is a real CodeMirror 6 surface, the preview is the rendered document, and export/sharing work from the same text.
- **Two ways to ship.** Share a self-contained URL for lightweight text, or export a paginated PDF that embeds your local images.
- **Built for the page.** A dominant editor, a paper-style preview, one 68ch measure, IBM Plex typography, light/dark themes, English/Spanish, and layouts that adapt from desktop to phone.

## Features

### Writing

- CodeMirror 6 editor with Markdown syntax highlighting and GitHub Flavored Markdown.
- Autosave to IndexedDB; the status bar reports ready, saving and saved states.
- Slash commands: type `/` at the start of a line (the trigger key is configurable) to insert text, headings, lists, blockquotes, separators or images.
- Markdown typing feedback: dimmed Markdown markers, scaled headings and monospace code.
- Drop a `.md`, `.markdown` or `.mdown` file anywhere on the page to import it as a new article after confirmation.
- Multiple articles, listed by last edit time with word count and edit time; delete individual articles from the list.

### Images

- Drag and drop PNG, JPG, JPEG, WebP or SVG files into the assets rail.
- Images are stored as Blobs in IndexedDB, not as Base64 inside the Markdown.
- Insert `asset:<image-id>` references into the article, or copy the reference.
- Collapsible desktop rail and a bottom sheet on phones; deleting an image removes its Blob.

### Preview and export

- Live rendered preview with headings, paragraphs, lists, blockquotes, code blocks, tables, task lists and sanitized HTML.
- Local `asset:` references resolved from IndexedDB.
- UTF-8 Base64URL share links carrying the Markdown in the URL fragment, with a warning once the URL exceeds 8,000 characters.
- A4 PDF export with embedded local images, paginated output and a filename derived from the article title.

### Workspace

- Three-column desktop layout: assets rail, dominant editor, paper preview.
- Tablet widths get a Write/Preview switch instead of a stacked page.
- Phones get a compact app bar and a bottom action island (Articles, Share, New article, More) above a pinned status bar.
- Light and dark themes that follow the system by default and can be toggled.
- English and Spanish interfaces that follow the system language and can be switched from the header or the mobile More menu.
- Accessible controls: labelled icon buttons, 44px touch targets, keyboard-operable dialogs and reduced-motion support.

## Requirements

- Node.js **20.19 or newer**
- npm

## Getting started

```bash
npm install
npm run dev
```

Open the URL printed by Vite. On first run Peaf creates a welcome article that explains local-first storage and demonstrates the Markdown features.

### Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Type check and build for production |
| `npm run preview` | Serve the production build |
| `npm test` | Run the Vitest suite once |
| `npm run test:watch` | Run Vitest in watch mode |
| `./init.sh` | Check the toolchain, install dependencies if needed and run the tests |

`init.sh` is a Bash script; on Windows run it from Git Bash or WSL.

## Using Peaf

1. **Write.** Replace the welcome article or create a new one. The title is editable in the header.
2. **Add images.** Drop image files into the assets rail, then insert or copy their `asset:` reference.
3. **Use the command menu.** Type the slash trigger (`/` by default) at the start of a line.
4. **Preview.** The paper panel renders the document as you type. On tablets, switch between Write and Preview.
5. **Share or export.** Copy a share link, or download a PDF that includes local images.

## Sharing, storage and privacy

- Articles and assets are stored in **IndexedDB**; theme and language preferences are stored in **localStorage**.
- There is no backend, account, analytics or remote database. Clearing site data for this origin deletes the workspace.
- A share link encodes the Markdown in the URL **fragment** (`#...`), so the content is not sent to a server in normal requests. Anyone who has the link can read it; a URL is not encryption.
- Share links carry **text only**. Local images use `asset:` references and are not portable through a link. Export a PDF when the images must travel with the document.
- Very long articles can exceed practical URL limits; Peaf warns and suggests PDF export instead.

## Project structure

```text
src/
├── app/           App bootstrap, first-run document and screens
├── components/
│   ├── assets/    Uploader, asset list and asset items
│   ├── editor/    CodeMirror editor, slash menu and trigger
│   ├── export/    Share-link and PDF buttons
│   ├── help/      Markdown notation dialog
│   ├── preview/   Markdown renderer and preview panel
│   └── workspace/ Shell, toolbars, mobile dock, dialogs, status bar
├── db/            Dexie tables for articles and assets
├── hooks/         Autosave, theme, language and asset URL hooks
├── services/      Markdown, assets, articles, sharing, PDF, i18n and files
├── store/         Zustand workspace state
├── styles/        Tailwind theme tokens and document typography
└── types/         Shared domain types
tests/             Vitest suites, one per module
docs/              Architecture, conventions, verification and brand notes
progress/          Session log used by the repository workflow
```

## Tech stack

| Layer | Technology |
| --- | --- |
| UI | React 19 + TypeScript |
| Build | Vite |
| Styling | Tailwind CSS v4 |
| State | Zustand |
| Editor | CodeMirror 6 |
| Persistence | IndexedDB via Dexie |
| Markdown | React Markdown, Remark GFM, Rehype Sanitize |
| PDF | jsPDF + html2canvas-pro |
| Uploads | React Dropzone |
| Typography | IBM Plex Sans, Serif and Mono |
| Tests | Vitest + React server rendering |

## Testing and quality

```bash
npm test
npm run build
```

The Vitest suite covers the services (Markdown rendering, URL sharing, PDF pagination, assets, autosave, i18n) and renders React components to static markup for layout and accessibility checks. Persistence tests use `fake-indexeddb`, not browser mocks.

## Documentation

- `docs/initial-exploration.md` — original product and architecture proposal.
- `docs/architecture.md` — quality standard and layering principles.
- `docs/conventions.md` — naming, style and test conventions.
- `docs/verification.md` — what counts as proof that a change works.
- `docs/brand-identity.md` — Peaf name, mark, palette and typography.
- `CHECKPOINTS.md` — final-state evaluation criteria.

## Contributing

This repository uses a small, feature-driven workflow:

1. Read `AGENTS.md` before changing code.
2. Run `./init.sh` and make sure the environment is green.
3. Read `progress/current.md` and pick **one** pending task from `feature_list.json`.
4. Keep changes, tests and docs in the same feature; update `progress/current.md` while working.
5. Close the session only when `./init.sh` passes and the task is recorded in `progress/history.md`.
