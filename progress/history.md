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
