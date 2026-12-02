# Markdown workspace

Local first editor to write, preview and share Markdown articles. Everything is
stored in the browser with IndexedDB, so there is no backend and no account.

## Requirements

Node 20.19 or newer and npm.

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Type check and build for production |
| `npm run preview` | Serve the production build |
| `npm test` | Run the Vitest suite once |
| `npm run test:watch` | Run Vitest in watch mode |

`./init.sh` checks the toolchain, installs dependencies when needed and runs the
test suite.

## Structure

The application follows the layout described in `docs/initial-exploration.md`:

- `src/app` bootstraps React.
- `src/components` holds the workspace, assets, editor, preview and export UI.
- `src/db` wraps IndexedDB with Dexie.
- `src/store` holds the shared Zustand state.
- `src/hooks` contains autosave and asset URL hooks.
- `src/services` contains Markdown, asset, URL sharing and PDF logic.
- `src/types` contains the shared domain types.
- `src/styles` contains Tailwind and document typography.
- `tests` contains the Vitest suites.
