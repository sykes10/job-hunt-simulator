## Why

`sql-assignment-ladder` established one challenge per career level, but each challenge bundles several SQL concepts together (e.g. junior's `assign-1` teaches join, group-by, and aggregate all at once). There's no isolated practice for any single topic, and large parts of a real SQL curriculum — basic filtering, `HAVING`, `EXISTS`, recursive CTEs, `RANK`/`LAG` — aren't represented at all. The game needs a real syllabus: every topic a working SQL analyst needs, each with its own exercise, assigned to the level where it's actually learned.

## What Changes

- **BREAKING**: `SqlConcept` expands from 6 values (`join`, `group-by`, `aggregate`, `subquery`, `cte`, `window-function`) to 29, adding: `select-basics`, `distinct`, `pattern-filters`, `null-handling`, `left-join`, `having`, `case-simple`, `correlated-subquery`, `exists`, `in-subquery`, `union`, `set-operations`, `self-join`, `string-functions`, `date-functions`, `multi-cte`, `recursive-cte`, `coalesce-nullif`, `derived-table`, `case-pivot`, `rank-dense-rank`, `lag-lead`, `running-total`.
- Author 23 new `SqlChallenge` entries in `content/assignments/` — one per new concept, distributed across the five career levels (4 intern, 3 junior, 8 mid-level, 5 senior, 3 staff) — each self-contained with its own schema/seed/expected query/hints, reusing each level's existing thematic dataset (Hooli, Initech, Umbrella Corp, Cyberdyne Systems, Tyrell Corporation) for narrative continuity.
- The 5 existing challenges (`assign-intern-1`, `assign-1`, `assign-mid-1`, `assign-senior-1`, `assign-staff-1`) are unchanged; they already satisfy their listed topics.
- Add `duckdb` (native Node bindings) as a devDependency and a new test that executes every authored challenge's `schemaSql`/`seedSql`/`validation.expectedQuery` against a real in-memory DuckDB instance — closing a gap where no test today actually runs authored SQL (existing SQL Editor tests mock the engine entirely).

## Capabilities

### New Capabilities
- `sql-syllabus`: documents the full topic-to-career-level mapping and the complete `SqlConcept` enum, and requires that every concept has exactly one authored challenge at its assigned level.

### Modified Capabilities
- `sql-challenges`: the "At least one authored challenge exists" requirement (already updated once, to "one per career level") is extended again to "one per syllabus topic, grouped by career level" (28 total challenges), and a new requirement covers real-DuckDB execution verification of every authored challenge.

## Impact

- `src/content/schemas/sql-challenge.schema.ts` (`sqlConceptSchema` enum, 6 → 29 values)
- `src/content/assignments/assignments.ts` (23 new entries)
- `openspec/specs/sql-challenges/spec.md` delta (challenge-count and verification requirements)
- `openspec/specs/sql-syllabus/spec.md` (new)
- `package.json` (new `duckdb` devDependency)
- New test: `src/content/assignments/assignments.sql.test.ts` (real-engine execution check)
- `src/content/assignments/assignments.test.ts` (ladder/count assertions extended to all 28 entries)
- Out of scope: SQL Editor UI, `content/jobs/`, `SqlChallenge` schema shape (no new fields), any change to the 5 existing challenges.
