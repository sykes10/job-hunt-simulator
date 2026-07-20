## 1. Dependencies

- [x] 1.1 Add `@duckdb/duckdb-wasm` and `@monaco-editor/react` to `package.json` dependencies (latest stable, per the versioning policy) and install
- [x] 1.2 Confirm Vite dev server and build handle the DuckDB-Wasm worker/wasm assets and Monaco's own workers without extra config; document any config added (e.g. `?url` imports, `vite-plugin-*`) inline where it's added

## 2. SQL Engine: interface, worker protocol, DuckDB implementation

- [x] 2.1 Define `SqlEngine` interface and `QueryResult` type in `src/sql/engine/sql-engine.ts`
- [x] 2.2 Define the worker message protocol (discriminated unions for `INITIALISE`, `LOAD_CHALLENGE`, `EXECUTE_QUERY`, `RESET`, `DISPOSE` requests and their responses) in `src/sql/worker/worker-messages.ts`
- [x] 2.3 Implement `src/sql/worker/duckdb.worker.ts`: owns an `AsyncDuckDB` instance, handles each request type, executes `schemaSql`/`seedSql`/queries, serialises results into `QueryResult`, catches and returns query errors as error responses instead of throwing across the worker boundary
- [x] 2.4 Implement `src/sql/engine/duckdb-worker-client.ts`: spawns the worker, sends typed requests, correlates responses, exposes a promise-based request/response API
- [x] 2.5 Implement `src/sql/engine/duckdb-sql-engine.ts`: `DuckDbSqlEngine` implementing `SqlEngine` on top of the worker client
- [x] 2.6 Unit test `DuckDbSqlEngine`/worker round-trip: `initialise` then `loadChallenge` then `execute` returns correct columns/rows for a known schema+seed+query; a syntactically invalid query surfaces as a rejected promise/error result, not an uncaught exception; `reset` followed by `loadChallenge` clears prior data mutations; `dispose` terminates the worker

## 3. SQL challenge content

- [x] 3.1 Add `content/schemas/sql-challenge.schema.ts`: `sqlChallengeSchema` (`id`, `title`, `instructions`, `database: { schemaSql, seedSql }`, `validation: { expectedQuery, orderedResults, requiredConcepts? }`) and inferred `SqlChallenge` type
- [x] 3.2 Add `content/assignments/assignments.ts`: one authored `SqlChallenge` with id `'assign-1'` (matching the id already used by `game/dev-seed.ts`'s email action and `persistence/save-game.fixture.ts`), a small schema/seed (2-3 tables, a handful of rows), and an `expectedQuery` demonstrating a JOIN + WHERE or aggregation; validate the dataset with `sqlChallengeSchema.array().parse(...)` at module load
- [x] 3.3 Unit test: the dataset module parses without throwing; a deliberately malformed challenge object fails `sqlChallengeSchema` validation

## 4. Challenge Runner and result validation

- [x] 4.1 Implement `src/sql/challenges/result-validator.ts`: `compareQueryResults(playerResult, expectedResult, { ordered })` comparing columns and rows (order-sensitive or not per flag)
- [x] 4.2 Implement `validateRequiredConcepts(playerSql, requiredConcepts?)` in `src/sql/challenges/concept-validator.ts` as a documented always-pass stub
- [x] 4.3 Implement `src/sql/challenges/challenge-runner.ts`: `loadChallenge(challengeId)` (looks up the `SqlChallenge`, calls `engine.reset()` + `engine.loadChallenge(...)`) and `validateSubmission(playerSql, challenge)` (runs both queries, combines `compareQueryResults` and `validateRequiredConcepts` into a single pass/fail result)
- [x] 4.4 Unit test `compareQueryResults`: matching ordered results pass; same rows in different order fail when `ordered: true` and pass when `ordered: false`; mismatched columns or row values fail
- [x] 4.5 Unit test `challenge-runner`'s `validateSubmission` against the authored `assign-1` challenge: a correct query passes, an incorrect one fails

## 5. Persistence: SQL editor slice

- [x] 5.1 Add `sqlEditorStateSchema` (`draftsByChallengeId: z.record(z.string(), z.string())`, `attemptsByChallengeId: z.record(z.string(), z.number())`) to `persistence/save-game.schema.ts`, replacing the empty `persistedApplicationsStateSchema` placeholder with `{ sqlEditor: sqlEditorStateSchema }`
- [x] 5.2 Update `persistence.gateway.ts`'s `SaveSnapshot`/`save()` to accept and write the `applications.sqlEditor` slice instead of the hardcoded `{}`
- [x] 5.3 Update `save-game.fixture.ts`'s `makeValidSave` to include a non-empty `applications.sqlEditor` (a draft and an attempt count for `'assign-1'`)
- [x] 5.4 Unit test `sqlEditorStateSchema`/`savedGameSchema`: accepts a valid `applications.sqlEditor` payload; rejects one with a non-string draft or non-number attempt count
- [x] 5.5 Unit test the gateway: `save()` persists the given `sqlEditor` slice and `load()` returns it unchanged

## 6. SQL Editor store

- [x] 6.1 Extend `apps/sql-editor/sql-editor.types.ts`: `SqlEditorFeatureState` gains `loadedChallengeId`, `draftSql`, `queryResult: QueryResult | null`, `queryError: string | null`, `submissionFeedback: 'correct' | 'incorrect' | null`
- [x] 6.2 Extend `apps/sql-editor/sql-editor.store.ts` with actions: `setDraftSql`, `setQueryResult`, `setQueryError`, `setSubmissionFeedback`, `setLoadedChallenge`, alongside the existing `resetSqlEditorStore`
- [x] 6.3 Unit test the store actions update the expected fields and leave others untouched

## 7. SQL Editor app UI

- [ ] 7.1 Build `apps/sql-editor/components/InstructionsPanel.tsx`: renders the loaded challenge's `title`/`instructions`
- [ ] 7.2 Build `apps/sql-editor/components/SchemaBrowser.tsx`: parses table/column names out of the loaded challenge's `schemaSql` and renders them as a simple list/tree
- [ ] 7.3 Build `apps/sql-editor/components/QueryEditor.tsx`: wraps `@monaco-editor/react` configured for SQL, controlled by `draftSql`, calling `setDraftSql` on change (debounced persistence handled at the store-subscription level per section 8, not per keystroke)
- [ ] 7.4 Build `apps/sql-editor/components/ResultTable.tsx`: renders `queryResult`'s columns/rows, or `queryError` when the last run failed
- [ ] 7.5 Build `apps/sql-editor/components/SubmissionFeedback.tsx`: renders success/failure state after a submit
- [ ] 7.6 Rewrite `apps/sql-editor/SqlEditorApp.tsx`: on mount and on `activeAssignmentId` change, call the Challenge Runner's `loadChallenge`, restoring the persisted draft for that challenge id; render the "no assignment selected" empty state when `activeAssignmentId` is `null`; otherwise render `InstructionsPanel`, `SchemaBrowser`, `QueryEditor`, a Run control (calls `engine.execute`, updates `queryResult`/`queryError`), a Submit control (calls the runner's `validateSubmission`, increments the persisted attempt count, calls `completeAssignment` on a correct result, sets `submissionFeedback`), `ResultTable`, `SubmissionFeedback`, and a Reset control (reloads the challenge per section 4, clears the draft, does not touch attempts/completion)
- [ ] 7.7 Remove the now-unused `AppPlaceholder` stub content from `SqlEditorApp.tsx`

## 8. Wiring drafts into persistence

- [ ] 8.1 Wire the SQL Editor store's `draftSql` (keyed by `loadedChallengeId`) into the same debounced persisted-field-change subscription pattern the desktop/game stores already use, writing into `applications.sqlEditor.draftsByChallengeId`
- [ ] 8.2 Confirm attempt-count increments (from section 7.6's Submit control) also flow through that same debounced save path

## 9. SQL Editor app tests

- [ ] 9.1 Component test: mounting with `activeAssignmentId: null` renders the empty state, no instructions/editor
- [ ] 9.2 Component test: mounting with `activeAssignmentId: 'assign-1'` loads and renders that challenge's instructions and schema browser
- [ ] 9.3 Component test: running a query renders the result table; running an invalid query renders the error state
- [ ] 9.4 Component test: submitting a correct query marks `'assign-1'` in the game store's `completedAssignmentIds` and shows success feedback
- [ ] 9.5 Component test: submitting an incorrect query does not add to `completedAssignmentIds` and shows failure feedback
- [ ] 9.6 Component test: a saved draft (via the persisted `sqlEditor` slice) is restored into the editor on mount
- [ ] 9.7 Component test: using Reset clears the draft and does not change attempt count or completion status

## 10. Verification

- [ ] 10.1 Run `pnpm check` (Biome + `tsc --noEmit` + fallow) and fix any findings
- [ ] 10.2 Run `pnpm test` and confirm all unit/component tests pass
- [ ] 10.3 Confirm the SQL Editor mounts cleanly in a real browser: run the existing Playwright e2e smoke test, and manually click through opening it from the Email dev-seed's action, running a query, submitting correctly, and reloading to confirm the draft and completion persisted
