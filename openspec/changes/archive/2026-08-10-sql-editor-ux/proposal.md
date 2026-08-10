## Why

The SQL Editor is functionally complete but reads as a bare, unhelpful practice tool: a cramped 16rem sidebar whose schema browser shows column *names only* (no types, no sample data — so understanding a challenge means guessing at the data's shape), a single-slot result area that gets clobbered on every Run (so comparing an earlier exploratory query against a later one means re-running it from scratch), no autocomplete beyond Monaco's generic SQL keywords, and no fast way to grab a value out of a result table. Inspired by roadmap.sh's "Master SQL" course layout, this change closes those gaps.

## What Changes

- Sidebar widens (16rem → 23rem) and its schema panel now shows real sample data rows and DuckDB-inferred column types per table (queried live from the already-seeded challenge database), not just column names.
- A 2-3 tier hint system, authored per challenge, reveals progressively more specific guidance one click at a time — never the literal solution SQL.
- Run results become a history: every Run/Submit appends a new entry instead of replacing the last one, with a chip strip to switch between past results.
- Schema-aware autocomplete (table and column names for the loaded challenge) via a Monaco completion provider, additive to Monaco's existing generic SQL keyword suggestions.
- Click-to-copy on result table cells.
- Reset now also clears the run history (fixes a latent bug where Reset left a stale result/error on screen against a freshly reseeded database).

## Capabilities

### New Capabilities
(none)

### Modified Capabilities
- `sql-editor-app`: schema browser gains sample data + types; results become a history instead of a single slot; adds hints, autocomplete, copy-to-clipboard; Reset also clears history.

## Impact

- `src/apps/sql-editor/` — store/types rewritten (`runs` replaces `queryResult`/`queryError`, new `hintsRevealedByChallengeId`), new components (`DataTable`, `HintsPanel`, `RunHistory`), `SchemaBrowser`/`ResultTable`/`QueryEditor`/`SqlEditorApp` all touched.
- `src/content/schemas/sql-challenge.schema.ts`, `src/content/assignments/assignments.ts` — optional `hints` field, authored for `assign-1`.
- `src/persistence/save-game.schema.ts`, `auto-save.ts`, `save-game.fixture.ts` — new optional `hintsRevealedByChallengeId` persisted field (added `.optional()` to preserve backward compatibility with existing saves — a required field here would fail `safeParse` on old saves and silently wipe them).
- No changes to `src/sql/engine/`, `src/sql/worker/`, or `src/sql/challenges/` — the engine/worker stay single-statement-shaped throughout; "run history" is a frontend/store concern, not multi-statement execution.
- Non-goals: true multi-statement (semicolon-separated) execution, a resizable/draggable sidebar, revealing the literal solution query as a hint tier, row-level truncation of run history entries.
