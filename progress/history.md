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

## 2026-12-08 - P0 design fixes: features 15-22

- Status: done (all eight P0 tasks).
- Header: the article title now owns a full-width row below 768 px, keeps at
  least 12rem above it, and the saved state stays under the title. Articles and
  Help moved from fixed FABs into the header action group; no fixed action
  button remains. The language menu shows `English` and `Espa�ol` on one line.
- Tokens: dark primary is `hsl(350 90% 46%)` (white text 4.96:1), hover 40%
  (6.23:1); light primary is 42% (5.80:1) and hover 34% (7.89:1). Light
  `ink-subtle` is 42% (4.76:1 on muted, 5.33:1 on white); panel `line` is 82%
  (1.53:1) and `line-strong` 72% (1.98:1). Dark `line` is 22% (1.60:1).
- Touch targets: `.button-base` enforces 44x44 below 1024 px, then restores
  desktop density. Header controls keep 8 px gaps; icon glyphs stay 16/20 px.
- Assets: one empty state below the uploader, plural-aware labelled counts in
  English and Spanish (`0 images`, `1 image`, `4 im�genes`), no unlabelled
  number, no self-referencing `aria-controls`.
- Accessibility: one workspace h1 (the title input, named from the title), Help
  at h2/h3, every icon control named, and all icons share a 1.75 px SVG set.
  The slash trigger keeps the configured key as text.
- Motion: a global `prefers-reduced-motion: reduce` guard reduces transitions
  and animations to 0.01 ms, removes the press transform and keeps content
  visible.
- Added `tests/test_tokens.ts`, `tests/test_toolbar.ts` and
  `tests/test_slash_trigger.ts`; updated the help, articles, asset panel, i18n
  and theme suites.
- Verified in Chrome at 390, 640, 768, 900, 1024 and 1440 px: title widths
  358/608/602/733/258/674 px, smallest controls 44 px below 1024 and 36 px on
  desktop, 8 px gaps, one-line language menu and no floating actions. Light and
  dark captures at 1440 and 390 confirm contrast, borders and icon consistency.
  Reduced-motion emulation reports `1e-05s` durations with nothing hidden.
- `npm test` passes 25 files / 175 tests, `npm run build` exits 0 and
  `./init.sh` passes through Git Bash on Windows.

## 2026-12-08 - P1 design fixes: features 23-27

- Status: done (all five P1 tasks).

### Task 23 - workspace hierarchy

- Added `StatusBar` with saved state, word count, article count, asset count and
  "Saved in this browser"; removed the saved line from the header and the word
  and asset counts from the panel headers.
- Assets rail starts collapsed when the store has no assets and keeps the user's
  toggle for the session.
- Desktop grid is `3.5rem/17.5rem + 1.15fr + 1fr`, so the editor is wider than
  the preview at 1440.
- Preview is a paper sheet (`rounded bg-surface shadow-sm`) on a borderless
  canvas ground; the editor keeps the bordered card.
- Panels use radius 12 and controls radius 8; the remaining `rounded-full` badge
  is now `rounded-lg`.
- Article count refreshes from `list_articles` when the article changes.

Measured in Chrome (dark, fresh profile):

| viewport | editor | preview | rail | title | status |
|----------|--------|---------|------|-------|--------|
| 1024x768 | 484 | 420 | 56 | 237x38 | visible |
| 1440x900 collapsed | 706 | 614 | 56 | 653x38 | visible |
| 1440x900 expanded | 586 | 510 | 280 | 653x38 | visible |
| 640x900 | 608 | 608 | horizontal | 608x44 | visible |
| 390x844 | 358 | 358 | horizontal | 358x44 | visible |

- Preview reports `border-width: 0` and a 12px radius; every button reports 8px;
  zero `rounded-full` elements remain.
- Added `tests/test_status_bar.ts` and `tests/test_workspace_layout.ts`; updated
  the toolbar, asset panel, i18n and theme suites.
- `npm test`: 27 files / 184 tests passing. `npm run build`: exit 0.

### Task 24 - editor typography

- `DEFAULT_SHOW_LINE_NUMBERS` is `false`; the `show_line_numbers` prop restores
  the gutter, fold gutter and active-line highlight for feature 3.
- The editor uses the sans stack at 16 px / 1.7; headings scale 1.5/1.3/1.15 with
  heavier weights, and `tags.monospace` keeps inline and fenced code monospace.
- Markdown markers (`tags.processingInstruction`), separators and comments use
  the subtle ink token instead of body ink.
- `.editor-host:not(.show-line-numbers)` hides `.cm-gutters` and clears the
  active-line background.
- Measured in Chrome at 768, 1024 and 1440: gutter `display: none`, active-line
  background transparent, line-height 27.2 px (16 px font), marker colour
  `rgb(148,148,148)` against white body text, and zero horizontal scroll.
- Added `tests/test_editor_typography.ts` covering the default option, line
  height, marker colour, heading scale and monospace code.
- `npm test`: 28 files / 189 tests passing. `npm run build`: exit 0.

### Task 25 - preview typography

- The paper is capped at `68ch`; body text is 18 px at line-height 1.7.
- Headings step 2.25 / 1.7 / 1.3 rem: h1 to h2 1.324 and h2 to h3 1.308, both
  at least 1.3. Paragraph rhythm is `mt-5`, and heading margins stay consistent.
- Code blocks, tables, blockquotes and task-list checkboxes are unchanged and
  still render in the sample article.
- Browser measurements in light and dark at 900, 1024 and 1440: body 18 px,
  line-height 1.7, measure rule 68.07ch at every viewport, heading ratios
  1.3235 and 1.3077, and one each of `pre`, `table`, `blockquote` and three
  task checkboxes.
- PDF export still uses the same preview element; all feature 6 tests pass.
- Added `tests/test_preview_typography.ts` for the measure, body size, heading
  steps, rhythm and retained block styles.
- `npm test`: 29 files / 194 tests passing. `npm run build`: exit 0.

### Task 26 - tablet Write/Preview switch

- Between 768 and 1023 the editor and preview become one card with a
  `Write`/`Preview` tablist; the inactive panel stays mounted with `md:hidden`,
  so content and scroll survive a switch.
- Tabs use `role="tab"`, `aria-selected`, `aria-controls` and roving `tabIndex`;
  ArrowLeft/ArrowRight switch and move focus.
- The workspace is `md:h-dvh` with an `auto_minmax(0,1fr)` grid, so the page
  does not scroll while the active panel scrolls internally.
- At 1024 and 1440 the tablist is hidden and the three-column grid returns
  unchanged.
- Measured: 768 and 900 show one surface with page scroll 0; ArrowRight selected
  Preview and focused `preview-tab`; 1024 grid `56/483.5/420.5`; 1440 grid
  `56/706/614`.
- Added `tests/test_tablet_view.ts` for the tablist, panel wiring, active state,
  mounted panels and native buttons.
- `npm test`: 30 files / 199 tests passing. `npm run build`: exit 0.

### Task 27 - mobile shell

- Below 768 the wrapping desktop header is hidden and a one-row app bar takes
  over: brand mark, title input and a 44 px overflow trigger.
- The overflow panel holds new article, images, share, export, language
  (English/Espanol), theme, articles and help; it closes on Escape, an outside
  pointer or when the viewport reaches the tablet breakpoint.
- Assets moved into a bottom sheet over the content with a visible close control
  and Escape support; the in-flow rail is `md:block` only. Inserting an asset
  closes the sheet.
- Write/Preview tabs now also show on phones. Each mode renders one surface that
  grows with the page: `.cm-scroller` becomes `overflow: visible; height: auto`
  and the preview drops its inner scroller, so the page is the only scroll
  container.
- Menu rows and language choices measure 44 px high at 320 and 390; no
  horizontal overflow in either width.

Measured in Chrome (fresh profile, light and dark):

| viewport | header rows | page scroll | editor overflow | nested scrollers | horizontal |
|----------|-------------|-------------|-----------------|------------------|------------|
| 390x844 write | 1 | 834-861 | visible | 0 | 0 |
| 390x844 menu | 2 | 1267-1294 | visible | 0 | 0 |
| 390x844 preview | 1 | 1381 | n/a | 0 | 0 |
| 320x780 write | 1 | 1068-1096 | visible | 0 | 0 |
| 320x780 menu | 2 | 1501-1529 | visible | 0 | 0 |
| 320x780 preview | 1 | 1751 | n/a | 0 | 0 |

- Assets sheet opens at both widths and closes on Escape; the close control is
  44x44. Menu action targets are 44 px high, with a minimum width of 144 px at
  320 and 179 px at 390.
- Tablet and desktop re-checked: 768 shows one tabbed surface with page scroll
  0; 1024 grid `56/483.5/420.5`; 1440 grid `56/706/614`.
- Added `tests/test_mobile_shell.ts` covering the app bar, overflow contents,
  touch targets, sheet, tabs and the single-scroll rules.
- `npm test`: 31 files / 208 tests passing. `npm run build`: exit 0.


## 2026-12-09 - P2 polish: features 28-31

- Status: done (all four P2 tasks).

### Task 28 - brand identity

- Documented the **Peaf** brand identity, `PeafMark` botanical/nib SVG, and
  pine-green vs. crimson-danger light/dark palette in `docs/brand-identity.md`.
- Updated `src/styles/globals.css`: light `--primary: #0f6b50` (6.48:1 on
  `#ffffff`), `--primary-hover: #0b533e`, `--danger: #b91c1c`; dark
  `--primary: #127456` (5.74:1 on `#ffffff`), `--primary-hover: #0e5e45`,
  `--danger: #f87171`.
- Replaced the coloured square/letter `'M'` tile in `Toolbar.tsx` and
  `MobileToolbar.tsx` with the unboxed `PeafMark` SVG (`src/components/icons.tsx`),
  and updated `public/favicon.svg` and `index.html`.
- Updated `tests/test_theme.ts` and `tests/test_toolbar.ts`; `tests/test_tokens.ts`
  contrast checks pass.

### Task 29 - first-run copy

- Replaced the scaffold sample in `src/app/sample-markdown.ts` and
  `src/services/i18n.service.ts` (`app.firstArticleTitle`,
  `app.firstArticleContent`) with localized English and Spanish Peaf starter
  documents explaining local-first IndexedDB storage (browser, no account) and
  demonstrating headings, lists, a quote, a table, and a code block.
- Updated `src/app/App.tsx` to load the localized starter document via
  `get_sample_markdown(language)`.
- Added first-run copy tests in `tests/test_i18n.ts`.

### Task 30 - state screens

- Updated `LoadingScreen` in `src/app/App.tsx` to mirror the shell geometry
  (header, `3.5rem` assets rail, `1.15fr` editor, `1fr` paper preview on
  canvas, and footer status bar) with `aria-busy="true"`.
- Updated `ErrorScreen` and `load_workspace` error handling in `src/app/App.tsx`
  to show `role="alert"`, a plain-language failure message, and one reload
  button without exposing raw error messages or stacks.
- Added `editor.emptyPlaceholder` in English and Spanish (`MarkdownEditor.tsx`
  using CodeMirror `placeholder`).
- Added `tests/test_state_screens.ts`.

### Task 31 - motion polish

- Updated `.button-base` in `src/styles/globals.css` to 150ms hover transitions
  and 100ms `active:scale-[0.98]` press feedback while preserving focus rings.
- Added `.interactive-card` in `src/styles/globals.css` with 150ms transitions
  and a 2px hover lift (`hover:-translate-y-0.5`), applied to article rows
  (`ArticlesDialog.tsx`), asset cards (`AssetItem.tsx`), and the asset
  uploader (`AssetUploader.tsx`).
- Extended the `@media (prefers-reduced-motion: reduce)` guard to disable
  `.interactive-card` transforms as well.
- Added motion-polish assertions to `tests/test_tokens.ts`.
- `npm test`: 32 files / 214 tests passing. `npm run build`: exit 0.

## 2026-12-09 - P2 polish: feature 32

- Status: done.

### Task 32 - mobile bottom island

- `MobileToolbar.tsx`: the top app bar now carries only the Peaf mark and the
  editable title. Save-error and status messages stay as text; the retry action
  moved into the More menu.
- Added a fixed bottom capsule (`nav`, `fixed inset-x-0`, `w-fit`, `mx-auto`,
  `rounded-full`) holding Articles, Share link, New article and More, each with
  a 44 px touch target and an accessible name.
- The More menu is `fixed` at `right-4` above the island
  (`bottom-[calc(6rem_+_env(safe-area-inset-bottom))]`), starts hidden, keeps
  Escape and outside-pointer closing, and uses `rounded-none` buttons
  throughout (Assets, Export PDF, Retry save, English/Español, theme, help).
- `Workspace.tsx`: added `max-md:pb-28` so the floating island never clips the
  status bar or editor content.
- Added `LinkIcon` and `PlusIcon` to the shared SVG set, plus
  `toolbar.mobileDock` in English and Spanish.
- Rewrote `tests/test_mobile_shell.ts` for the new app bar, island, menu
  anchoring and squared buttons; scoped `tests/test_toolbar.ts` floating-button
  assertions to the desktop header.
- `npm test`: 32 files / 222 tests passing. `npm run build`: exit 0.


## 2026-12-09 - P2 polish: feature 34

- Status: done.

### Task 34 - IBM Plex typography

- Replaced `@fontsource-variable/geist` and `@fontsource-variable/geist-mono`
  with `@fontsource/ibm-plex-sans`, `@fontsource/ibm-plex-serif` and
  `@fontsource/ibm-plex-mono` (`package.json` / lockfile).
- `src/app/main.tsx` imports Plex Sans 400/400i/500/600/700, Plex Serif
  400/400i/600 and Plex Mono 400.
- `src/styles/globals.css`: `@theme` now exposes `--font-sans` (IBM Plex Sans),
  `--font-serif` (IBM Plex Serif) and `--font-mono` (IBM Plex Mono).
  `.markdown-body` renders in `font-serif`; `.markdown-body pre` and
  `.markdown-body code` stay `font-mono`. The workspace and CodeMirror keep
  `--font-sans` (editor already read the token).
- Documented the decision, role split and imported weights in
  `docs/brand-identity.md`.
- Added `tests/test_typography.ts` covering packages, imports, tokens, the
  serif preview / mono code split and the brand note.
- `npm test`: 33 files / 227 tests passing. `npm run build`: exit 0.
  `init.sh` (run with Git Bash) reports all checks passed.


## 2026-12-09 - follow-up: mobile status bar pinned

- Extracted the mobile action island and More menu from `MobileToolbar.tsx`
  into `src/components/workspace/MobileDock.tsx`; the top bar is now only the
  brand mark and title.
- `Workspace.tsx` wraps `MobileDock` and `StatusBar` in a
  `max-md:fixed max-md:inset-x-0 max-md:bottom-0 max-md:z-40` flex column, so
  the status bar stays pinned to the bottom while the page scrolls and the
  island floats above it.
- The island is no longer `fixed`; the More menu is `absolute bottom-full
  right-4` inside the dock row, keeping the bottom-right thumb reach.
- Added `max-md:pb-40` clearance and the safe-area bottom inset on the status
  bar. Updated `tests/test_mobile_shell.ts`; `npm test`: 33 files / 228 tests
  passing; `npm run build`: exit 0.


## 2026-12-09 - docs: README refresh

- Rewrote `README.md` around the product name **Peaf**: positioning, feature
  tour (writing, images, preview/export, workspace), requirements, scripts,
  usage, sharing/storage/privacy, project structure, stack, testing,
  documentation index and the repository workflow.
- Documented the real constraints: text-only share links in the URL fragment,
  8,000-character warning, local images only in PDF, and the desktop/tablet/
  phone layouts.
- Aligned `tests/test_mobile_shell.ts` with the committed `MobileDock` shell
  padding (`p-4`), which was still asserting the earlier `px-4 pt-3`; the
  full `init.sh` suite is green again (33 files / 228 tests).

