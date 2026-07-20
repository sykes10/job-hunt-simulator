## Context

The desktop shell, game store, persistence gateway and three of four apps (Internet, Email, Profile-stub) exist. The SQL Editor is still the stub scaffolded in `desktop-shell-foundation`. The architecture doc (sections 4.2, 9.4, 10) already specifies the shape of the SQL platform in detail — `SqlEngine` interface, DuckDB-in-a-worker, `SqlChallenge` model, result-based validation — so this design mostly pins down *how much of that* lands in this change and how the pieces wire into the existing store/persistence/content conventions rather than inventing new architecture.

Constraints already set elsewhere:
- Content is authored as statically-validated TypeScript modules (`content-authoring.md`); this change is the one that defines the SQL-challenge convention it left "still to define."
- `persistedApplicationsStateSchema` is a versioned-empty placeholder each feature change extends (`local-persistence` spec, Requirement: "Persistence includes only designated fields").
- `activeAssignmentId` / `completedAssignmentIds` already exist on the game store and are already persisted; this change is the first to give them real behavior.

## Goals / Non-Goals

**Goals:**
- A player can open the SQL Editor (directly or via the Email action), see one authored challenge's instructions and schema, write SQL in Monaco, run it against a real DuckDB-Wasm database seeded per the challenge, see a result table, and submit — correct submissions mark the assignment complete.
- SQL execution happens in a Web Worker; the DuckDB engine is hidden behind the `SqlEngine` interface so the rest of the app never imports DuckDB directly.
- Drafts and attempt counts survive reload; DuckDB/worker state and result payloads never persist.

**Non-Goals:**
- Authoring more than one SQL challenge, or a content pipeline for many. One hand-authored `SqlChallenge` is enough to prove the vertical slice; more challenges are pure content work for a later change.
- `requiredConcepts` structural validation (query-shape checks like "must use a JOIN"). The field exists on the schema for forward compatibility but concept validation always passes in this change — only result correctness gates completion.
- Hints (`hints used` in the architecture's persistence list) — no hint content exists yet, so nothing to track. The persisted `sqlEditor` slice omits a hints field until hint content exists, rather than persisting an always-empty one.
- The Game Event Coordinator generating SQL-assignment emails from gameplay (section 11) — the dev-seed continues to hand-wire one email with an `action` pointing at the SQL Editor, same pattern as the email-app change.
- Schema browser is read-only introspection of the challenge's authored `schemaSql` (table/column names), not a live DuckDB `information_schema` query — simpler, and the authored SQL is already the source of truth for what the schema looks like.

## Decisions

**DuckDB-Wasm package and worker wiring.** Use `@duckdb/duckdb-wasm` directly (no wrapper library). The worker (`sql/worker/duckdb.worker.ts`) owns the `AsyncDuckDB` instance; `sql/worker/worker-messages.ts` defines a small hand-rolled discriminated-union message protocol (`INITIALISE`, `LOAD_CHALLENGE`, `EXECUTE_QUERY`, `RESET`, `DISPOSE`, each with a matching response). No message-passing library (e.g. Comlink) — the message surface is five request/response pairs, small enough that a typed `postMessage` wrapper (`duckdb-worker-client.ts`) is less code and less dependency risk than adding one.

**Monaco integration via `@monaco-editor/react`.** Hand-rolling Monaco's Vite worker setup and React lifecycle is significant, well-trodden boilerplate that this wrapper solves; it's still "Monaco Editor" per ADR-011, confined to `apps/sql-editor/components/`.

**Submitting always shows the player's own result set, not just pass/fail.** `validateSubmission` returns `playerResult` alongside `correct`, and the SQL Editor renders it in the result table on every submit — right or wrong. This is a learning tool, not a strict gate: seeing what a wrong query actually returned is how a player debugs their own SQL, and exploration (trying things, seeing what happens) is the point, not a side effect to suppress.

**Engine construction happens in `useEffect`, not `useMemo`.** Building `DuckDbSqlEngine` spawns a Web Worker, so it's a side effect and belongs in `useEffect`, which has a defined cleanup slot. `useMemo`'s factory has no such slot and React Strict Mode (dev only) intentionally double-invokes it on mount to catch impure renders — for a pure computation that's harmless, but for one that spawns a Worker it leaks the first instance while the app ends up holding a second, live one. Discovered via the actual Playwright smoke check the first time it hit a genuine browser (jsdom-based unit tests never had a real `Worker` to leak).

**Validation is result-comparison only.** Per architecture 10.5: run the player's query and the challenge's `validation.expectedQuery` against the same seeded database, compare rows (respecting `orderedResults`) and columns. `validateRequiredConcepts` is implemented as a function that always returns a pass — its signature exists so a later change can implement real structural checks without changing the Challenge Runner's call site.

**Persisted `sqlEditor` slice shape:**
```ts
interface PersistedSqlEditorState {
  draftsByChallengeId: Record<string, string>
  attemptsByChallengeId: Record<string, number>
}
```
Keyed by challenge id (not a single "current draft") so switching away from an in-progress challenge and back doesn't lose the draft — consistent with "SQL drafts and attempts" being listed per-assignment in the architecture doc, and cheap given there's only ever one challenge today.

**Challenge reload behavior.** Per architecture 10.3: whenever the SQL Editor mounts or `activeAssignmentId` changes, the Challenge Runner resets the engine, recreates the schema, seeds it, and restores the draft (from the persisted slice if present, else the challenge's starting SQL or empty string). Restarting a challenge (explicit "reset" control in the UI) re-runs the same lifecycle without touching the persisted attempt count.

**Schema browser data source.** Rendered from the challenge's own `schemaSql` string via a light regex/parse for `CREATE TABLE` names and column lists (not a DuckDB metadata query), keeping it available synchronously without waiting on worker round-trips, and matching the Non-Goals note above.

## Risks / Trade-offs

- **DuckDB-Wasm bundle size** (multi-MB Wasm binary) → Mitigation: lazy-loaded only when the SQL Editor app is opened (already the case for all feature apps via `React.lazy` in the registry per `application-registry` spec); worker script itself is also loaded on demand.
- **Regex-based schema-SQL parsing is fragile against arbitrary SQL** → Mitigation: acceptable because this change authors the one challenge's `schemaSql` itself; if a later content change needs robust parsing, that's the trigger to swap in a real SQL parser or a DuckDB introspection query.
- **Worker message protocol duplicated by hand instead of using a library** → Mitigation: kept intentionally small (5 message types); revisit if the surface grows.
- **Concept validation stubbed as always-pass** → Mitigation: called out explicitly in the proposal's non-goals and the `SqlChallenge` schema so it reads as deferred, not forgotten, and a later change can slot in real logic behind the same function signature.
- **DuckDB-Wasm's Node bundle can't run a genuine end-to-end round-trip under this repo's Vitest/jsdom setup** (Node's `fetch` doesn't support `file:` URLs, which the Node worker polyfill needs for local wasm assets) → Mitigation: `DuckDbRuntime` and `DuckDbWorkerClient` are unit-tested against hand-built fakes of the `AsyncDuckDB`/`Worker` surfaces they call (verifying orchestration: reset-then-schema-then-seed ordering, arrow-table-to-`QueryResult` shape, request/response id correlation, dispose behavior); the real DuckDB-Wasm-in-a-browser-worker path is verified via the Playwright smoke check instead (task 10.3), which is the authoritative environment anyway per ADR-013.

## Open Questions

None blocking — non-goals above cover the deferred pieces explicitly.
