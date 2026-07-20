## Why

The SQL Editor is currently a stub (renders a title and the active assignment id). Per the architecture doc (sections 9.4, 10) it's the core gameplay loop of the whole game — the player writes SQL against a challenge database and gets result-based feedback — and none of the SQL platform (engine, worker boundary, challenge model, editor UI) exists yet. Building it turns the last stub application into the game's central mechanic and gives the Email app's existing "open assignment" action (`AppDestination` with `appId: 'sql-editor'`) something real to navigate to.

## What Changes

- New `SqlEngine` interface (`initialise`, `loadChallenge`, `execute`, `reset`, `dispose`) with a `DuckDbSqlEngine` implementation that runs DuckDB-Wasm inside a Web Worker, so SQL execution never blocks Monaco or the desktop shell (ADR-011–014).
- New `SqlChallenge` content type (`content/schemas/sql-challenge.schema.ts`, `content/assignments/assignments.ts`) following the established content-authoring convention, seeded with one authored challenge for the vertical slice.
- Challenge Runner: loads a challenge's schema/seed SQL into a freshly reset engine, executes the player's query, and validates submissions by comparing query results against the challenge's expected query (not string matching), per architecture section 10.5.
- SQL Editor app rewritten from stub to a real assignment interface: instructions panel, Monaco-based query editor, a schema browser (tables/columns from the loaded challenge), a run/submit control, a result table, and correctness feedback.
- Submitting a correct query calls the existing `completeAssignment` game-store action; the app reads `activeAssignmentId` from the game store (already wired) to know which challenge to load.
- SQL drafts and attempt counts persist per challenge, surviving reload; the DuckDB runtime/worker state and query results never persist (ADR-015).
- New dependencies: `@duckdb/duckdb-wasm`, `@monaco-editor/react`.

## Capabilities

### New Capabilities
- `sql-engine`: the `SqlEngine` interface, its DuckDB-Wasm/Web-Worker implementation, and the challenge database lifecycle (reset → create schema → seed → restore draft).
- `sql-challenges`: the `SqlChallenge` content schema and authored dataset (schema SQL, seed SQL, expected-query-based validation).
- `sql-editor-app`: the Monaco-based assignment UI — instructions, schema browser, query execution, result table, submission feedback — and its Challenge Runner.

### Modified Capabilities
- `local-persistence`: `SavedGame.applications` gains a `sqlEditor` slice (draft SQL and attempt count keyed by challenge id) with Zod validation, replacing the versioned-empty placeholder for this feature.

## Impact

- `src/sql/engine/` (new): `sql-engine.ts` (interface + `QueryResult`), `duckdb-sql-engine.ts`, `duckdb-worker-client.ts`.
- `src/sql/worker/` (new): `duckdb.worker.ts`, `worker-messages.ts` (hand-rolled typed `postMessage` protocol — no new messaging library).
- `src/sql/challenges/` (new): `challenge-runner.ts`, `result-validator.ts`.
- `content/schemas/sql-challenge.schema.ts`, `content/assignments/assignments.ts` (new), matching the `content-authoring.md` convention.
- `src/apps/sql-editor/` (SqlEditorApp, sql-editor.store, sql-editor.types) — rewritten from stub to real editor UI; store gains draft text and query-result/execution state.
- `src/persistence/save-game.schema.ts`, `save-game.fixture.ts`, `persistence.gateway.ts` — `sqlEditor` slice on `persistedApplicationsStateSchema`.
- No changes to `src/game/dev-seed.ts`: its existing seeded email's action already targets `{ appId: 'sql-editor', assignmentId: 'assign-1' }`, so the authored challenge just needs id `'assign-1'` to make that action load real content — `navigateTo` already calls `setActiveAssignment` on click.
- `package.json` — add `@duckdb/duckdb-wasm`, `@monaco-editor/react`.
- Non-goals (deferred): structural/concept validation of `requiredConcepts` (the schema field exists but validation always passes for now — result correctness is the only gate), hints, multiple authored challenges/full assignment content pipeline, the Game Event Coordinator wiring that generates SQL-assignment emails from gameplay (section 11).
