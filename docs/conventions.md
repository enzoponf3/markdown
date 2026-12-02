# Code conventions

> Extreme homogeneity. AI predicts better when the repository looks
> like itself everywhere.

## Style

- **Version:** ECMAScript 2022+, rendered by Vite and type checked by TypeScript.

## Naming

| Type                    | Convention        | Example               |
|-------------------------|-------------------|-----------------------|
| Modules                 | `snake_case`      | `notes.ts`            |
| React components        | `PascalCase`      | `MarkdownEditor.tsx`  |
| Classes                 | `PascalCase`      | `Note`                |
| Functions / variables   | `snake_case`      | `load_notes`          |
| Constants               | `UPPER_SNAKE`     | `DEFAULT_NOTES_PATH`  |


## Tests

- One test file per module: `tests/test_<module>.ts`.
- One `describe` block per logical unit.
- Descriptive test names: `test_load_returns_empty_when_file_missing`.

## Comments

By default they are **not** written. They are only allowed when they explain a
non-obvious *why* (e.g. documented workaround, subtle invariant). Names should
do the rest.
