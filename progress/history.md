# Session history

## 2026-12-02 — Feature 1: project_scaffolding

- Status: done.
- Built the React, Vite, TypeScript, Tailwind CSS and Vitest scaffold described
  in `docs/initial-exploration.md`.
- Added the three panel workspace, Zustand store, Dexie persistence, CodeMirror
  editor, sanitized Markdown preview, URL sharing and PDF export modules.
- Added 8 Vitest suites covering articles, assets, asset validation, Markdown
  references, URL sharing, PDF pagination, the workspace store and Markdown
  rendering.
- `npm test` passes 32 tests, `npm run build` passes and `./init.sh` finishes
  with exit code 0 when run through Git Bash on Windows.
- Updated `feature_list.json`, `docs/verification.md`, `docs/conventions.md` and
  `CHECKPOINTS.md` to match the React and Vitest toolchain.

## 2026-12-02 — Feature 2: asset_management

- Status: done.
- Added a "Copy reference" action to each asset so the `asset:<uuid>` reference
  can be copied to the clipboard, with inline success and clipboard-permission
  error feedback. "Insert" keeps inserting the full Markdown image syntax.
- Extended the asset tests to cover Blob storage, validation at the persistence
  layer (unsupported type and oversized files persist nothing), and explicit
  Blob removal on deletion.
- `npm test` passes 34 tests, `npm run build` passes and `./init.sh` finishes
  with exit code 0 when run through Git Bash on Windows.
- Note: the `bash` on PATH in this environment is WSL bash and cannot resolve
  the Windows `node` executable; run the gate with
  `& "C:\Program Files\Git\bin\bash.exe" ./init.sh`.

## 2026-12-02 — Feature 3: markdown_editor

- Status: done.
- Extracted the debounced autosave into `src/services/autosave.service.ts` and
  kept `useAutosave` as the React adapter. The scheduler saves only the latest
  draft, reports errors, and flushes a pending draft on unmount so closing the
  workspace does not drop recent edits.
- Configured CodeMirror with the explicit GitHub Flavored Markdown language
  base; syntax highlighting, line numbers and the default keymaps remain
  provided by `basicSetup`.
- Added `tests/test_autosave.ts` covering debouncing, latest-draft saving,
  cancellation, flush, error reporting and IndexedDB persistence, plus
  `tests/test_markdown_editor.ts` covering GFM tables and task lists.
- `npm test` passes 42 tests, `npm run build` passes and `./init.sh` finishes
  with exit code 0 when run through Git Bash on Windows.

## 2026-12-02 — Feature 4: document_preview

- Status: done.
- Extracted local asset resolution into `src/services/asset-url.service.ts` and
  reused it from `useAssetUrl`, revoking object URLs created after cancellation.
- Hardened `MarkdownRenderer` so malformed `asset:` references show the
  unavailable state instead of a broken image.
- Expanded `tests/test_markdown_renderer.ts` to cover headings, paragraphs,
  unordered and ordered lists, blockquotes, fenced code blocks, GFM tables and
  task lists, sanitization of raw HTML/event handlers/`javascript:` URLs, remote
  images and local asset fallbacks.
- Added `tests/test_asset_url.ts` proving `asset:` images resolve from
  IndexedDB and missing assets raise `AssetNotFoundError`.
- `npm test` passes 47 tests, `npm run build` passes and `./init.sh` finishes
  with exit code 0 when run through Git Bash on Windows.

## 2026-12-02 — Feature 5: url_sharing

- Status: done.
- Added `read_shared_markdown_safely` so invalid share links return an inline
  error instead of rejecting the workspace load.
- Invalid share links now clear the fragment, load the normal workspace and show
  the error in the toolbar notice, avoiding the reload loop from before.
- Expanded `tests/test_url_sharing.ts` for safe reading, existing-fragment
  replacement, extra fragment parameters, percent-encoded fragments, exact size
  boundaries and invalid UTF-8.
- `npm test` passes 52 tests, `npm run build` passes and `./init.sh` finishes
  with exit code 0 when run through Git Bash on Windows.

## 2026-12-02 — Feature 6: pdf_export

- Status: done.
- Replaced `html2canvas` with `html2canvas-pro` so Tailwind v4 colors such as
  `oklch()` can be captured instead of failing during PDF rendering.
- Added margin aware pagination through `calculate_page_layout`, which scales
  the rendered document to the printable area, computes page offsets and
  reports the page count back to the toolbar.
- The export now waits for fonts and preview images (with a timeout) before
  capturing, so locally stored images loaded through `asset:` references are
  embedded in the PDF.
- Hardened `to_pdf_filename` with Unicode normalization, accent stripping and
  length limits, and surfaced an explicit `PdfExportError` when the preview is
  empty.
- Expanded `tests/test_pdf_export.ts` to cover single and multi page layouts,
  margins, scaling, invalid inputs, Unicode file names, truncation, image
  decoding, broken images and the image timeout.
- `npm test` passes 61 tests, `npm run build` passes and `./init.sh` finishes
  with exit code 0 when run through Git Bash on Windows.

## 2026-12-02 — Feature 7: finalization

- Status: done.
- Autosave now retains a failed draft and exposes `retry()`. The toolbar shows
  the inline save error next to a `Retry save` action, which persists the latest
  pending draft or the failed one without requiring another edit.
- Added `src/services/clipboard.service.ts` with the async clipboard API and an
  `execCommand` fallback, reused by share links and asset reference copying.
  Failures surface an actionable inline message.
- Extracted `add_image_pages` from the PDF exporter and validated the output
  with a fake page writer plus a real jsPDF document that reports the expected
  page count and a `%PDF-` header.
- Added `tests/test_persistence.ts` proving articles, the latest article and
  asset blobs survive a database close/open reload, and that a failed save is
  recovered by retrying it.
- Added `tests/test_clipboard.ts` covering async clipboard, fallback and the
  actionable failure message; extended the autosave and PDF suites.
- `npm test` passes 74 tests, `npm run build` passes and `./init.sh` finishes
  with exit code 0 when run through Git Bash on Windows.

## 2026-12-03 - Feature 8: slash-commands

- Status: done.
- Added `src/services/slash-command.service.ts` with the block catalog (text,
  three heading levels, bullet list, numbered list, blockquote, separator and
  image), trigger validation, line-start query detection, filtering and
  insertion/cursor math.
- Added the `SlashTriggerButton` (single-character trigger settings, default
  `/`) and `SlashCommandMenu` components in `src/components/editor/`.
- Wired the menu into `MarkdownEditor`: typing the trigger at the start of a
  line opens the filtered dropdown, arrow keys navigate, Enter/Tab inserts the
  selected block and Escape dismisses it. Insertions replace the trigger query
  and leave the cursor (or the image alt-text selection) ready for typing.
- Added `tests/test_slash_command.ts` covering trigger validation, detection,
  filtering, insertion ranges, cursor placement, invalid ranges and catalog
  integrity.
- `npm test` passes 95 tests, `npm run build` passes and `./init.sh` finishes
  with exit code 0 when run through Git Bash on Windows.

## 2026-12-03 - Feature 8 follow-up: slash menu keyboard navigation

- Status: done (regression fixed).
- Arrow keys were being consumed by CodeMirror's default keymap (`ArrowDown`
  is bound with `preventDefault`). The slash menu keydown handler is now
  registered with `Prec.highest`, so ArrowUp/ArrowDown, Enter/Tab and Escape
  reach the menu before the editor keymap.
- Declared the directly imported `@codemirror/state` dependency explicitly.
- `npm test` passes 95 tests, `npm run build` passes and `./init.sh` finishes
  with exit code 0 when run through Git Bash on Windows.

## 2026-12-03 - Feature 9: help

- Status: done.
- Added `src/components/help/help-entries.ts` with notation/preview entries for
  headings, bold, italic, inline code, links, bullet/numbered/task lists,
  blockquotes, separators, code blocks, tables and local images.
- Added `HelpButton`: a fixed circular trigger at the bottom right that blurs
  the active editor control (dismissing the on-screen keyboard) and opens a
  native `<dialog>` modal. The dialog renders the raw notation beside styled
  previews, with a labelled h1, visible close controls and native focus handling.
- Added backdrop styling, `overscroll-behavior` containment, `closedby="any"`
  and a pointer-based light-dismiss fallback for browsers without `closedby`.
- Added `tests/test_help.ts` covering content completeness, unique notation and
  the rendered trigger/dialog markup.
- `npm test` passes 98 tests, `npm run build` passes and `./init.sh` finishes
  with exit code 0 when run through Git Bash on Windows.

## 2026-12-03 - Feature 10: collapsible-images

- Status: done.
- Added a collapse control to the Assets panel header and an expand control on
  a slim rail, with `aria-expanded` and `aria-controls` on both states.
- Lifted the collapsed state into `Workspace`; the desktop grid switches
  between the 17.5rem panel and a 3.5rem rail, and the mobile layout keeps a
  compact horizontal rail.
- Added `tests/test_asset_panel.ts` covering the collapsed and expanded markup.
- `npm test` passes 100 tests, `npm run build` passes and `./init.sh` finishes
  with exit code 0 when run through Git Bash on Windows.

## 2026-12-03 - Feature 11: themes

- Status: done.
- Added `src/services/theme.service.ts` with theme resolution (stored
  preference, otherwise system), toggling, storage guards and root application.
- Added `useTheme`: follows `prefers-color-scheme` until the user toggles,
  persists the choice in `localStorage` under `markdown-theme`, keeps the meta
  `theme-color` in sync and reacts to live OS theme changes.
- Added `ThemeToggleButton` to the toolbar with an accessible label and a
  sun/moon icon that reflects the target theme.
- Replaced the neutral palette with semantic tokens in `globals.css`
  (`canvas`, `surface`, `line`, `ink`, `primary`, ...): light uses
  `hsl(350 90% 42%)`, `#eeeeee` and black; dark uses `hsl(350 90% 49%)`,
  `hsl(0 0% 3%)` and white. Selection uses the primary background with the
  canvas color as text. All components and the CodeMirror theme now use them.
- Added an inline boot script in `index.html` so the stored/system theme is
  applied before the first paint (no flash of the wrong theme).
- Added `tests/test_theme.ts` covering resolution, persistence failures,
  applying the theme, the toolbar button and the required palettes/selection.
- `npm test` passes 115 tests, `npm run build` passes and `./init.sh` finishes
  with exit code 0 when run through Git Bash on Windows.

### Follow-up: editor selection and caret

- CodeMirror's base theme rules (`.cm-selectionBackground`, `&dark .cm-cursor`)
  outranked the custom theme, so the editor kept its default bluish/gray
  selection. The selection layer now sets `var(--primary) !important` and
  selected text uses `var(--canvas)`, matching the page `::selection`.
- The drawn caret and drop cursor now use the primary color, so the editor
  accent follows the dark theme primary instead of the base white cursor.
- Added a regression test for the editor selection/caret rules; `npm test`
  passes 116 tests and `npm run build` passes.

### Follow-up: selected line stayed grey

- Reproduced the bug in headless Chrome: the opaque `.cm-activeLine` background
  (`var(--surface-muted)`) was painted over the selection layer, so the line
  holding the selection head stayed grey instead of using the primary color.
- Replaced it with a translucent `color-mix(in srgb, var(--ink) 6%, transparent)`
  tint, so the primary selection shows through while the active line keeps its
  subtle highlight.
- Added a regression assertion in `tests/test_theme.ts`; `npm test` passes 118
  tests, `npm run build` passes and `./init.sh` finishes with exit code 0.

## 2026-12-04 - Feature 12: translation

- Added `src/services/i18n.service.ts` with typed English and Spanish
  dictionaries, system-locale detection (`es*` → Spanish, otherwise English),
  `markdown-language` persistence with storage guards, `{name}` interpolation
  and a shared language store.
- Added `useLanguage` backed by `useSyncExternalStore`, so any component can
  read `language`, call `t(key, values)` and switch the language without a
  provider. Switching updates `document.documentElement.lang`, the document
  title, `localStorage` and every subscribed component.
- Added `LanguageSelector` (globe icon plus native select) as the last item in
  the toolbar. It lists English and Español and keeps the choice after reloads.
- Added an inline boot script in `index.html` so the stored or system language
  is reflected on `<html lang>` before the first paint, matching the theme boot.
- Replaced the user-facing strings in the toolbar, editor header, slash menu,
  slash settings, asset panel and uploader, preview, help modal, export and
  share buttons, loading/error screens, status messages and accessibility
  labels. Slash and help catalogs now reference translation keys; Markdown
  notation examples and the sample article stay in English.
- Added `tests/test_i18n.ts` covering language resolution, persistence and
  storage failures, dictionary completeness, interpolation, the store, the
  selector, Spanish toolbar rendering, slash filtering in Spanish and the boot
  script. `tests/setup.ts` pins the test UI to English so assertions do not
  depend on the host locale.
- Verified in headless Chrome with `--lang=es-AR`: the app opened in Spanish
  (`es-419` system locale), switching to English and back updated every label
  and persisted, the selector stayed last in the toolbar and the layout had no
  horizontal overflow.
- `npm test` passes 134 tests, `npm run build` passes and `./init.sh` finishes
  with exit code 0 when run through Git Bash on Windows.

## 2026-12-04 - Feature 12 follow-up: selector styling and slash menu scroll

- Replaced the native language `<select>` with a toolbar button
  (`button-base button-ghost`) plus a styled listbox menu using the same
  surface, border, shadow and primary highlight as the slash menu.
- Added selected/active states, a check mark, a rotating chevron, arrow/Home/End
  navigation, Escape and outside-click dismissal, and focus restoration to the
  trigger. The menu stays hidden but rendered so the active option can be
  selected and tested consistently.
- Kept the slash command list scrolled to the active option: a
  `scroll_delta_to_reveal` helper adjusts the list's `scrollTop` from the option
  and viewport rectangles whenever the active index changes.
- Added `tests/test_slash_menu_scroll.ts` for the geometry helper and its wiring,
  and updated the language selector test for the custom listbox.
- Verified in headless Chrome: arrow/Enter selected Spanish, switching back to
  English worked, and slash navigation scrolled the list from 0 to 202 while the
  active option remained visible through a full wrap.
- `npm test` passes 138 tests, `npm run build` passes and `./init.sh` finishes
  with exit code 0 when run through Git Bash on Windows.

## 2026-12-07 - Feature 13: markdown-files

- Status: done.
- Added `src/services/markdown-file.service.ts` with Markdown extension/MIME
  validation, filename-to-title extraction (path and extension stripping),
  UTF-8 safe text reading and named `MarkdownFileError` codes for unsupported,
  empty and unreadable files.
- Added `MarkdownFileDropZone`: it listens for file drags anywhere on the page,
  shows a drop overlay and opens a confirmation dialog when a Markdown file is
  released. Non-Markdown files are ignored, so image drops keep using the asset
  uploader.
- Added `MarkdownImportDialog`, a native modal that names the file and explains
  that the current article is untouched and the file is not added to Images.
  Confirming creates a new article from the text and opens it in the editor;
  cancelling or pressing Escape discards the drop.
- Wired the drop zone into `Workspace` and translated the overlay, dialog,
  errors and status messages into English and Spanish.
- Added `tests/test_markdown_file.ts` covering validation, title extraction,
  Unicode/CRLF reading, every error path, the import flow (new article, current
  article and assets untouched) and the confirmation dialog markup.
- Verified in headless Chrome by dispatching real `DragEvent`s: the overlay
  appeared on dragenter and disappeared on dragleave, the dialog named
  `Browser Test.md`, confirming created a second article with the file content
  while the first article remained unchanged and the asset count stayed at 0,
  cancelling created nothing and dropping a PNG was ignored.
- Fixed the two stale language selector assertions in `tests/test_i18n.ts`
  (the committed selector renders `EN`/`ES`, not the full language names); they
  were already failing before this feature and no production code changed for
  them.
- `npm test` passes 149 tests, `npm run build` passes and `./init.sh` finishes
  with exit code 0 when run through Git Bash on Windows.

## 2026-12-07 - Feature 14: articles-management

- Status: done.
- Finished the in-progress removal of the Markdown import note: both
  `markdownFile.dialogNote` entries had been emptied, so the key, its paragraph
  and the stale assertion were removed (the suite was red before starting).
- Added `src/services/article.service.ts` with `count_words`,
  `summarize_articles` (latest edit first, numbered rows, word counts) and
  `format_article_time` (localized medium date + short time). The editor header
  now reuses `count_words` so both counters agree.
- Added `ArticlesButton`, a fixed circular button at `bottom-24 right-6` with the
  same styling as the Help button, so it sits directly above it.
- Added `ArticlesDialog`, a native modal that loads every stored article on open
  and lists number, title, word count and last edit time, latest first, with the
  currently open article marked. Clicking a row switches the editor to that
  article and closes the modal; loading, empty and load-error states are
  covered.
- Translated the button, dialog, states and edit label into English and Spanish.
- Added `tests/test_article_service.ts` for word counting, ordering, numbering
  and localized dates, and `tests/test_articles_panel.ts` for the dialog rows,
  states, fallbacks and the fixed button markup.
- Verified in headless Chrome with seeded articles: the button sat above Help
  with the same size, colour and right edge; the dialog listed 1..n latest
  first with titles, word counts and edit times; clicking `Seeded older`
  opened it (`5 words`) and left the first article's content untouched.
- `npm test` passes 160 tests, `npm run build` passes and `./init.sh` finishes
  with exit code 0 when run through Git Bash on Windows.
