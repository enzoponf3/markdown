# Brand Identity — Peaf

## Name

**Peaf** — a blend of *page* and *leaf*. The name is short, quiet, and editorial, reflecting a local-first writing studio where drafts live directly in the browser without accounts or clutter.

## Mark

A single-stroke botanical leaf / fountain-nib silhouette (`PeafMark`). It appears unboxed in the brand accent colour (`--primary`) beside the **Peaf** wordmark in the desktop header, standalone in the compact mobile header, and as the browser favicon (`public/favicon.svg`). No coloured letter tile or boxed badge is used.

## Typography

Peaf uses the unified **IBM Plex** family for all text, replacing the earlier Geist pairing:

| Role | Family | Token | Weights imported |
| --- | --- | --- | --- |
| Workspace interface and Markdown editor | **IBM Plex Sans** | `--font-sans` | 400, 400 italic, 500, 600, 700 |
| Paper preview (`.markdown-body`) | **IBM Plex Serif** | `--font-serif` | 400, 400 italic, 600 |
| Inline code, code blocks and monospace tokens | **IBM Plex Mono** | `--font-mono` | 400 |

The reason is editorial coherence: Plex Sans keeps dense toolbars and CodeMirror legible at small sizes, Plex Serif gives the rendered article the feel of a printed page, and Plex Mono keeps Markdown source and code unambiguous. All three faces share the same humanist skeleton, so the interface reads as one family rather than a UI font borrowed from a code editor.

Weights are imported from `@fontsource/ibm-plex-sans`, `@fontsource/ibm-plex-serif` and `@fontsource/ibm-plex-mono` in `src/app/main.tsx`; the `@theme` block in `src/styles/globals.css` exposes them as Tailwind tokens.

## Palette

The brand accent is **crimson rose** (`hsl(350 90% 42%)` in light mode, `hsl(350 90% 46%)` in dark mode), paired with neutral paper surfaces and high-contrast ink. Destructive and error states use `--danger` (`hsl(0 72% 40%)` in light, `hsl(0 72% 66%)` in dark) and always carry explicit text or `role="alert"` labels so no state relies on colour alone.

### Light theme (`:root`)

| Token | Value (Hex) | Role & Rationale |
| --- | --- | --- |
| `--primary` | `hsl(350 90% 42%)` (`#cc0b2b`) | Crimson rose brand accent; >= 4.5:1 contrast with `#ffffff` (`--on-primary`) |
| `--primary-hover` | `hsl(350 90% 34%)` (`#a50923`) | Deeper crimson hover state; >= 4.5:1 contrast with `#ffffff` |
| `--on-primary` | `#ffffff` | Crisp white label on primary buttons |
| `--danger` | `hsl(0 72% 40%)` (`#af1d1d`) | Error state colour, always paired with explicit error text |
| `--canvas` | `#eeeeee` | Neutral drafting ground behind the paper preview |
| `--surface` | `#ffffff` | Paper surface for editor, preview, and header |
| `--surface-muted` | `hsl(0 0% 95%)` (`#f2f2f2`) | Subtle hover and muted control background |
| `--ink` | `#000000` | Primary reading and writing text |
| `--ink-muted` | `hsl(0 0% 32%)` (`#525252`) | Secondary labels and blockquotes |
| `--ink-subtle` | `hsl(0 0% 42%)` (`#6b6b6b`) | Metadata and status bar text; >= 4.5:1 on `--surface-muted` |
| `--line` | `hsl(0 0% 82%)` (`#d1d1d1`) | Panel dividers and borders; >= 1.5:1 against `--surface` |
| `--line-strong` | `hsl(0 0% 72%)` (`#b8b8b8`) | Focused inputs and stronger rules |

### Dark theme (`[data-theme="dark"]`)

| Token | Value (Hex) | Role & Rationale |
| --- | --- | --- |
| `--primary` | `hsl(350 90% 46%)` (`#df0c2f`) | Crimson rose brand accent; >= 4.5:1 contrast with `#ffffff` (`--on-primary`) |
| `--primary-hover` | `hsl(350 90% 40%)` (`#c20a29`) | Deeper crimson hover state; >= 4.5:1 contrast with `#ffffff` |
| `--on-primary` | `#ffffff` | Crisp white label on primary buttons |
| `--danger` | `hsl(0 72% 66%)` (`#e66969`) | Soft coral red error state; distinct from `--primary` on dark surfaces |
| `--canvas` | `hsl(0 0% 3%)` (`#080808`) | Deep neutral canvas |
| `--surface` | `hsl(0 0% 7%)` (`#121212`) | Elevated paper and panel surface |
| `--surface-muted` | `hsl(0 0% 11%)` (`#1c1c1c`) | Subtle hover and muted control background |
| `--ink` | `#ffffff` | Primary reading and writing text |
| `--ink-muted` | `hsl(0 0% 72%)` (`#b8b8b8`) | Secondary labels and blockquotes |
| `--ink-subtle` | `hsl(0 0% 58%)` (`#949494`) | Metadata and status bar text; >= 4.5:1 on `--surface-muted` |
| `--line` | `hsl(0 0% 22%)` (`#383838`) | Panel dividers and borders; >= 1.5:1 against `--surface` |
| `--line-strong` | `hsl(0 0% 30%)` (`#4d4d4d`) | Focused inputs and stronger rules |
