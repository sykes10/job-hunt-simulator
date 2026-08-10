## 1. Slice 1 — Sidebar width, sample data, DataTable extraction

- [x] 1.1 Create `src/apps/sql-editor/components/DataTable.tsx`: `{ columns, rows, showColumnTypes?, emptyMessage? }`, empty-state on `columns.length === 0` (not `rows.length === 0`), no copy-to-clipboard yet.
- [x] 1.2 Rewrite `ResultTable.tsx` to delegate to `DataTable` (keep its `{ result, error }` prop shape and existing error/empty branches).
- [x] 1.3 Add `SampleTableData` type to `sql-editor.types.ts`.
- [x] 1.4 In `SqlEditorApp.tsx`: bump sidebar to `grid-cols-[23rem_1fr]`, compute `schemaTables` via `useMemo`, add local `sampleDataByTable` state, fetch `SELECT * FROM <table> LIMIT 5` per table (via `Promise.all`) after `loadChallenge()` resolves in the existing load effect.
- [x] 1.5 Rewrite `SchemaBrowser.tsx`: prop shape `{ tables, sampleDataByTable }`, render `DataTable` per table (loading/ready/error per-table states).
- [x] 1.6 Fix `SqlEditorApp.test.tsx`'s call-count-based mocks (`'submitting an incorrect query...'`, `'reset clears the draft...'`) to branch on query text instead, so the new sample-fetch calls don't shift them. Also fixed `'running a query renders the result table'`, which the design doc didn't flag but has the same root cause: a blanket `setExecuteResult` before render also feeds the sample-data fetch, producing duplicate `id`/`1` cells in the schema panel that collide with this test's `getByRole` queries.
- [x] 1.7 Unit tests: `DataTable.test.tsx` (rows, types, empty-state distinguishing no-columns vs zero-rows).
- [x] 1.8 Run `pnpm test` and `pnpm check`.

## 2. Slice 2 — Hints

- [x] 2.1 Add `hints: z.array(z.string()).optional()` to `sql-challenge.schema.ts`.
- [x] 2.2 Author 3 hints for `assign-1` in `assignments.ts`.
- [x] 2.3 Add `hintsRevealedByChallengeId` to `sql-editor.types.ts`/`sql-editor.store.ts`, plus `revealNextHint(challengeId, hintCount)`; include in `initializeSqlEditorPersistedState` with `?? {}`.
- [x] 2.4 Add `hintsRevealedByChallengeId: z.record(z.string(), z.number()).optional()` to `save-game.schema.ts`'s `sqlEditorStateSchema`; update `auto-save.ts`'s projection and `save-game.fixture.ts`.
- [x] 2.5 Create `HintsPanel.tsx`: `{ hints, revealedCount, onRevealNext }`, renders `null` if no hints, button disappears once all revealed.
- [x] 2.6 Wire into `SqlEditorApp.tsx` between `InstructionsPanel` and `SchemaBrowser`.
- [x] 2.7 Unit tests: `HintsPanel.test.tsx`; `sql-editor.store.test.ts` additions (`revealNextHint` increments/clamps, persisted-state defaulting); `save-game.schema.test.ts` backward-compat case (save omitting `hintsRevealedByChallengeId` still parses); also added `sql-challenge.schema.test.ts` cases for the new optional `hints` field.
- [x] 2.8 Run `pnpm test` and `pnpm check`. Also caught and fixed a pre-existing `auto-save.test.ts` gap: two tests asserted the exact `applications.sqlEditor` snapshot shape and needed `hintsRevealedByChallengeId: {}` added to their expectations.

## 3. Slice 3 — Run history

- [x] 3.1 Add `SqlRunRecord` type; replace `queryResult`/`queryError` with `runs: SqlRunRecord[]` in `sql-editor.types.ts`.
- [x] 3.2 In `sql-editor.store.ts`: remove `setQueryResult`/`setQueryError`, add `appendRun` (prepend, cap 20) and `clearRuns`; `setLoadedChallenge` clears `runs`.
- [x] 3.3 In `SqlEditorApp.tsx`: add local `selectedRunId` state; `handleRun`/`handleSubmit` call `appendRun` + reset `selectedRunId` to `null`; `handleReset` calls `clearRuns()` + resets `selectedRunId`; derive `displayedRun` and feed `ResultTable`.
- [x] 3.4 Create `RunHistory.tsx`: `{ runs, selectedRunId, onSelect }`, `null` when `runs.length <= 1`, chip strip with `tv()` variants, `role="tablist"`/`"tab"`.
- [x] 3.5 Update `SqlEditorApp.test.tsx`: history tests (two runs → two chips → switching), reset-clears-history test.
- [x] 3.6 Unit tests: `RunHistory.test.tsx`; `sql-editor.store.test.ts` additions (`appendRun` prepend/cap, `clearRuns`).
- [x] 3.7 Run `pnpm test` and `pnpm check`.

## 4. Slice 4 — Autocomplete + copy-to-clipboard

- [x] 4.1 Create `sql-completion.ts`: pure `buildSchemaCompletionItems(tables): SchemaCompletionItem[]`.
- [x] 4.2 In `QueryEditor.tsx`: add `schemaTables` prop, `onMount` registering `monaco.languages.registerCompletionItemProvider('sql', ...)` once, reading schema via a ref kept fresh by an effect, disposed on unmount.
- [x] 4.3 Pass `schemaTables` from `SqlEditorApp.tsx` to `QueryEditor`.
- [x] 4.4 Add click-to-copy to `DataTable.tsx`: wrap cell values in a button, `navigator.clipboard.writeText`, brief "Copied" affordance (appended alongside the value, not replacing it), try/catch.
- [x] 4.5 Unit tests: `sql-completion.test.ts` (table items, column items with `detail`, empty input); `DataTable.test.tsx` copy-to-clipboard case.
- [x] 4.6 Run `pnpm test` and `pnpm check`. Required adding `monaco-editor` as an explicit devDependency (already present transitively via `@monaco-editor/react`, pinned to the same 0.56.0) purely for types — pnpm's strict `node_modules` doesn't hoist phantom deps, so `provideCompletionItems`'s `model`/`position` params couldn't otherwise be typed without an `any` leak.

## 5. Verification

- [x] 5.1 Full `pnpm test` and `pnpm check` after all slices.
- [x] 5.2 Manual browser verification: wider sidebar with real sample rows/types, 3 hint reveals (button disappears after), run 2-3 queries and switch between history chips, autocomplete suggestions while typing, click-to-copy a result cell (verified actual clipboard content, not just the UI badge), Reset clears both result and history. All confirmed working via screenshots against the real dev server + DuckDB-Wasm (no mocks).
- [x] 5.3 Sync `openspec/specs/sql-editor-app/spec.md` from the change's delta spec and archive the change.
