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
