## Context

Verified against actual code (not assumed): `sql-editor.store.ts`'s `queryResult`/`queryError` are single mutually-exclusive slots; `SchemaBrowser` parses `schemaSql` client-side via a deliberately minimal regex parser (`schema-sql-parser.ts`) that discards column types; `QueryEditor` wraps `@monaco-editor/react` with no completion provider beyond Monaco's generic built-in SQL keywords; `SqlEngine.execute()` is single-statement-shaped end-to-end (engine → worker message → DuckDB connection), with no code path anywhere splitting or batching statements — the closest precedent for "multiple statements" is `loadChallenge` issuing two sequential `execute()` calls, not a joined string.

## Goals / Non-Goals

**Goals:**
- Sidebar shows enough real information (sample rows, types) that a player can reason about a challenge without guessing at data shape.
- Past query results stay inspectable instead of disappearing on the next Run.
- Hints exist but never hand over the literal answer, preserving the existing "multiple queries can solve it" result-based validation philosophy (architecture §10.5).
- Autocomplete and copy-to-clipboard reduce friction without adding a new dependency.

**Non-Goals:**
- True multi-statement (semicolon-separated) execution — would require changing `SqlEngine`, the worker message protocol, and the result type from `QueryResult` to `QueryResult[]`; explicitly out of scope, ruled out in favor of a frontend-only run-history list.
- A resizable/draggable sidebar — fixed wider column only.
- Revealing literal SQL as a hint tier.
- Row-truncating individual history entries — only the entry *count* is capped (20), not row counts within an entry; acceptable since all current/foreseeable authored datasets are small.

## Decisions

**Sample data is queried live from the engine (`SELECT * FROM <table> LIMIT 5`), not parsed from `seedSql`.** Reuses the already-proven `engine.execute()` path instead of adding a second regex parser for `INSERT` statements, and gets DuckDB's own inferred column types for free — more trustworthy than guessing types from `CREATE TABLE` text tokens. Fetched via `Promise.all` across tables, precedented by `validateSubmission` already running two concurrent `execute()` calls against the same shared connection.

**`DataTable` is extracted as a shared presentational component** (`{ columns, rows, showColumnTypes?, emptyMessage? }`) used by both the results area and the schema sample preview, since both need near-identical `{columns, rows}` → `<table>` rendering and this repo's `fallow` quality gate fails CI on detected duplication. Its empty-state triggers on `columns.length === 0` (never ran), not `rows.length === 0` — a legitimate zero-row result still has real column schema from DuckDB (confirmed: `duckdb-runtime.ts`'s `toQueryResult` reads `table.schema.fields` independent of row count) and should still render headers.

**`queryResult`/`queryError` become `runs: SqlRunRecord[]`** (most-recent-first, capped at 20 entries). Both Run and Submit append to the same list (tagged `kind: 'run' | 'submit'`) so Submit's result still lands in the same visual slot it does today (`runs[0]`), just as the newest history entry. `RunHistory` renders `null` when `runs.length <= 1` — no chip strip needed for a single result.

**Hints are `hints?: string[]` on the content schema, revealed via `hintsRevealedByChallengeId: Record<challengeId, number>`**, mirroring the existing `attemptsByChallengeId` pattern exactly. `revealNextHint(challengeId, hintCount)` takes the cap as a parameter (rather than the store importing content) and clamps to it. This matches architecture §10.3, which already documents "Hints used" as an anticipated-but-unimplemented persisted field.

**Persistence backward compatibility.** `hintsRevealedByChallengeId` is added to `sqlEditorStateSchema` as `.optional()`, following the precedent set when `GameEmail.action` was added: a *required* new field would make `savedGameSchema.safeParse()` reject any existing `localStorage` save that predates this change, and `persistenceGateway.load()` treats a failed parse as "no save," silently wiping the player's entire save — not just the SQL Editor's state. `runs` (the history) is never persisted at all — it's exactly the "query result tables" the architecture doc says not to persist.

**Autocomplete is a one-time global Monaco provider registration reading live data via a ref**, not re-registered per challenge. `registerCompletionItemProvider` is global to the `monaco` namespace, not scoped per editor instance, and `QueryEditor` is not remounted when the active challenge changes (only when the whole SQL Editor app unmounts, since `ApplicationHost` only renders the active app). Registering once in `onMount` and reading current schema data from a `useRef` (kept fresh via a `useEffect` on the `schemaTables` prop) avoids both leaking duplicate providers and serving stale suggestions. The provider is disposed on unmount — required because switching to another app and back fully remounts `QueryEditor`, and an undisposed provider would duplicate suggestions on every round-trip. A pure `buildSchemaCompletionItems(tables)` function is extracted so the suggestion-building logic is unit-testable without mocking Monaco.

**`sampleDataByTable` and `selectedRunId` stay local component state in `SqlEditorApp`, not store fields.** This is a judgment call against the letter of "meaningful state lives in a store" (coding standards) — justified because both are always freshly recomputed on every reopen (the load effect re-fires on every mount since `engine` is recreated per-mount for Strict Mode safety) and neither needs to survive an app close; "which past run am I looking at" resetting to "show latest" on reopen is the expected UX, not a bug. Existing precedent: `isBusy` and the derived `challenge` value are already local/derived, never stored.

## Risks / Trade-offs

- **A required test-infrastructure fix, not just new tests.** Two existing `SqlEditorApp.test.tsx` tests use call-count-based mocks (`call === 1 ? 'Wrong Corp' : 'Acme Corp'`) to distinguish the player's query from the expected query during `validateSubmission`. Once sample-data fetching runs 2 extra `execute()` calls on every challenge load (before Submit is even clicked), those calls shift and the tests silently start asserting the wrong thing. Fixed by branching the mock on query text (`query.includes('LIMIT 5')`) instead of call order — required as part of Slice 1, not an optional cleanup.
- **Reset clearing history is a deliberate behavior change**, not just new-feature scope — today Reset leaves a stale result/error on screen against a freshly reseeded database. Bundled into this change as a fix, called out explicitly so it isn't mistaken for an accidental regression.
- **No test coverage for the real Monaco autocomplete wiring.** `@monaco-editor/react` is fully mocked to a `<textarea>` in `SqlEditorApp.test.tsx`, so `onMount`/`registerCompletionItemProvider` never executes under test — coverage is necessarily limited to the pure `buildSchemaCompletionItems` unit tests. This matches the existing, already-accepted gap around the custom Monaco theme (`beforeMount`), which is equally untested.
- **Global provider registration.** If a second Monaco `language="sql"` editor is ever added elsewhere in the app, it would automatically pick up these same schema-aware completions too — likely desirable, but worth knowing it's not scoped to just this one editor instance.
