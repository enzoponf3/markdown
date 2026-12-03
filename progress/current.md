# Current session

## Feature 11 — themes (editor follow-up)

- Status: in_progress
- Started: 2026-12-03

### Plan

1. Make the first selected line use the same primary highlight as the rest of
   the page (unfocused selection layer was not covered).
2. Style `asset:` URLs and task markers (`[x]` / `[ ]`) in the primary color via
   a CodeMirror highlight style.
3. Add regression coverage and verify with `./init.sh`.