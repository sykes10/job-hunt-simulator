## Context

`sql-assignment-ladder` (archived) gave each of the five career levels exactly one challenge, bundling multiple concepts per exercise (junior's `assign-1` covers `join` + `group-by` + `aggregate` together). That established the level structure but not topic isolation, and left large gaps versus a real SQL curriculum (no `HAVING`, no `EXISTS`, no recursive CTEs, no `RANK`/`LAG`, etc.). This change fills those gaps: one challenge per topic, every topic assigned to the level where it's actually taught.

Nothing today executes authored SQL against a real engine — `SqlEditorApp.test.tsx` and `challenge-runner.test.ts` both mock `SqlEngine`, and `assignments.test.ts` only checks shape/ids. Authoring 23 hand-written challenges with zero automated correctness checking is a real risk, so this change also adds the first real-engine verification.

## Goals / Non-Goals

**Goals:**
- Full syllabus coverage: every topic in the table below gets exactly one authored `SqlChallenge`, correctly leveled.
- Every new challenge's SQL is verified to actually execute correctly against real DuckDB before being considered done (see Decisions).
- Keep the existing 5 challenges byte-for-byte unchanged.

**Non-Goals:**
- No `SqlChallenge` schema changes (no new fields) — this is enum expansion + content, not structural.
- No shared-fixture infrastructure for datasets — each challenge stays fully self-contained per the existing convention, even when it thematically reuses another challenge's company/table shape.
- No UI changes — the SQL Editor already lists all assignments and needs no changes to surface 28 instead of 5.
- No changes to `content/jobs/` or the `assignmentId` linkage pattern.

## The Syllabus

| Level | Concept (new unless marked) | Challenge id |
|---|---|---|
| intern (Hooli) | select-basics | `assign-intern-select` |
| intern | where-filtering *(existing, `assign-intern-1`)* | — |
| intern | order-by-limit *(existing, `assign-intern-1`)* | — |
| intern | distinct | `assign-intern-distinct` |
| intern | pattern-filters (LIKE/BETWEEN/IN) | `assign-intern-pattern-filters` |
| intern | null-handling | `assign-intern-null-handling` |
| junior (Initech) | join *(existing, `assign-1`)* | — |
| junior | group-by *(existing, `assign-1`)* | — |
| junior | aggregate *(existing, `assign-1`)* | — |
| junior | left-join | `assign-junior-left-join` |
| junior | having | `assign-junior-having` |
| junior | case-simple | `assign-junior-case` |
| mid-level (Umbrella Corp) | subquery *(existing, `assign-mid-1`)* | — |
| mid-level | correlated-subquery | `assign-mid-correlated-subquery` |
| mid-level | exists | `assign-mid-exists` |
| mid-level | in-subquery | `assign-mid-in-subquery` |
| mid-level | union | `assign-mid-union` |
| mid-level | set-operations (INTERSECT/EXCEPT) | `assign-mid-set-ops` |
| mid-level | self-join | `assign-mid-self-join` |
| mid-level | string-functions | `assign-mid-string-functions` |
| mid-level | date-functions | `assign-mid-date-functions` |
| senior (Cyberdyne Systems) | cte *(existing, `assign-senior-1`)* | — |
| senior | multi-cte (chained CTEs) | `assign-senior-multi-cte` |
| senior | recursive-cte | `assign-senior-recursive-cte` |
| senior | coalesce-nullif | `assign-senior-coalesce-nullif` |
| senior | derived-table (subquery in FROM) | `assign-senior-derived-table` |
| senior | case-pivot | `assign-senior-pivot` |
| staff (Tyrell Corporation) | cte + window-function *(existing, `assign-staff-1`)* | — |
| staff | rank-dense-rank | `assign-staff-rank` |
| staff | lag-lead | `assign-staff-lag-lead` |
| staff | running-total (window frame) | `assign-staff-running-total` |

28 total challenges (5 existing + 23 new); 29 total `SqlConcept` values (6 existing + 23 new).

## Decisions

- **One concept, one challenge, `requiredConcepts` may list more**: each new challenge's `requiredConcepts` leads with its focal (new) concept but may include already-unlocked concepts from the same or lower levels it naturally uses (e.g. `assign-junior-left-join` needs `left-join` + `aggregate` + `group-by` to produce a per-customer order count including zero-order customers). Since `validateRequiredConcepts` is a documented no-op, this is metadata/narrative only, not enforcement — safe to be pragmatic here.
- **Reuse each level's theme, not its literal table**: new challenges within a level use the same company and a compatible shape (e.g. all Initech challenges still model customers/orders) but are NOT required to reuse the exact `assign-1` schema text — some topics need different columns (nullable columns for `null-handling`, a `manager_id` self-reference for `self-join`, a hierarchy for `recursive-cte`). Each challenge defines its own `schemaSql`/`seedSql`, matching how `assign-1` through `assign-staff-1` already work independently of each other.
- **Real-engine verification via native `duckdb`, not duckdb-wasm**: duckdb-wasm needs a worker/browser-ish environment; the native `duckdb` npm package runs directly in vitest's node environment with the same SQL engine and dialect, so it's a faithful, low-friction way to catch genuinely broken SQL (typos, wrong column names, invalid syntax, non-deterministic `ORDER BY` ties) that hand-verification alone would risk missing at this volume. It's a devDependency only — the shipped app still uses duckdb-wasm exclusively; this is test-only infrastructure.
- **New test file, not an extension of `assignments.test.ts`**: `assignments.sql.test.ts` is kept separate because it does real I/O (spinning up a DuckDB instance per challenge) and is meaningfully slower than the existing shape-check tests; separating them keeps the fast test file fast.
- **Tie-break determinism**: any new challenge with `orderedResults: true` is seeded so its `ORDER BY` has no ties (or ties are irrelevant to the columns being compared), matching the precedent set by `assign-staff-1`.

## Risks / Trade-offs

- [Risk] 23 hand-authored challenges is a lot of surface area for subtle SQL bugs (off-by-one seed data, wrong expected aggregates) → Mitigation: the new `assignments.sql.test.ts` executes every challenge's real SQL in CI going forward, and each challenge is verified against real DuckDB during authoring before being marked done in tasks.md.
- [Risk] Native `duckdb` ships prebuilt binaries per platform, adding install weight and a new supply-chain surface as a devDependency → Mitigation: devDependency only (not shipped to users), and it's a well-established, widely-used package for exactly this test-infra purpose.
- [Trade-off] Some topics (`recursive-cte`, `self-join`) need a hierarchical dataset (employee/manager) that doesn't fit the existing flat orders/customers shape used elsewhere in that level → accepted; those challenges introduce a new table shape scoped to just that challenge, still under the same company theme.

## Open Questions

None — scope, mapping, and verification approach are settled above.
