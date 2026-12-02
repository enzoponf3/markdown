# **CHECKPOINTS — Final State Evaluation**

> In multi-agent systems, the path is not evaluated; the destination is.\
> These are the objective checkpoints that a judge (human or AI) can use\
> to determine whether the project is healthy.

## **C1 — The Harness Is Complete**

- All 4 base files exist: `AGENTS.md`, `init.sh`, `feature_list.json`,\
  `progress/current.md`.
- All 3 documentation files exist: `docs/architecture.md`, `docs/conventions.md`,\
  `docs/verification.md`.
- `./init.sh` completes with exit code 0.

## **C2 — The State Is Consistent**

- At most one feature is marked as `in_progress` in `feature_list.json`.
- Every feature marked as `done` has associated tests that pass.
- `progress/current.md` is either empty or describes the active session\
  (it does not contain leftover information from previous sessions).

## **C3 — The Code Follows the Architecture**

- `src/` follows the structure in `docs/initial-exploration.md`.
- There are no unused external dependencies in `package.json`.
- There are no stray `console.log()` statements used for debugging or contextless TODOs.

## **C4 — Verification Is Real**

- `tests/` contains at least one test for each module in `src/` with logic.
- Tests use `fake-indexeddb`, not browser or filesystem mocks, for persistence.
- `npm test` reports more than 0 tests and all tests pass.

## **C5 — The Session Was Properly Closed**

- There are no suspicious untracked files (`*.tmp`, `dist/` not covered by `.gitignore`).
- `progress/history.md` contains one entry for the latest session.
- The last feature worked on is reflected in its correct status.

**How to use this file:** A reviewer agent (`.opencode/agents/reviewer.md`)\
goes through each checkbox, marks it as `[x]` or `[ ]`, and rejects the session\
closure if any checkboxes in C1–C5 remain unchecked.