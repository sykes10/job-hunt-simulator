## 1. Career level ladder

- [x] 1.1 In `src/game/types/game.types.ts`, expand the `careerLevels` tuple to `['unemployed', 'intern', 'junior', 'mid-level', 'senior', 'staff']`.
- [x] 1.2 Update `src/game/stores/game.store.test.ts`'s `advanceCareerLevel` describe block: the "steps through the career level sequence" test should assert the full `intern → junior → mid-level → senior → staff` progression, and the "no-op at the top" test should call `advanceCareerLevel()` five times and assert `'staff'`.
- [x] 1.3 Search for any other hardcoded references to the old 4-level sequence (e.g. `'senior'` used as "the top level") outside test files and update them.

## 2. Intern-tier challenge

- [x] 2.1 Author `assign-intern-1` in `src/content/assignments/assignments.ts`: a small single-table schema/seed, `expectedQuery` using only `SELECT`/`WHERE`/`ORDER BY` (no `requiredConcepts`), plus `hints`.

## 3. Mid-level-tier challenge

- [x] 3.1 Author `assign-mid-1`: schema/seed supporting a correlated or scalar subquery, `expectedQuery` using a subquery, `requiredConcepts: ['subquery']`, plus `hints`.

## 4. Senior-tier challenge

- [x] 4.1 Author `assign-senior-1`: schema/seed supporting a CTE-based query, `expectedQuery` using a `WITH` clause, `requiredConcepts: ['cte']`, plus `hints`.

## 5. Staff-tier challenge

- [x] 5.1 Author `assign-staff-1`: schema/seed supporting a CTE combined with a window function (e.g. ranking within a partition), `expectedQuery` using both, `requiredConcepts: ['cte', 'window-function']`, plus `hints`.

## 6. Junior tier and content tests

- [x] 6.1 Confirm `assign-1` (existing) is left byte-for-byte unchanged and is the sole junior-tier entry.
- [x] 6.2 Update `src/content/assignments/assignments.test.ts` to assert all five ids (`assign-intern-1`, `assign-1`, `assign-mid-1`, `assign-senior-1`, `assign-staff-1`) are present, and add a monotonic-difficulty assertion matching the sql-challenges spec delta (each tier's `requiredConcepts` matches the design's mapping).

## 7. Downstream test sweep

- [x] 7.1 Check `src/apps/profile/ProfileApp.test.tsx` and any other test that assumes a single assignment or the old 4-level `careerLevel` set; update fixtures/assertions as needed.
- [x] 7.2 Run the full test suite (`pnpm test` or project equivalent) and fix any remaining fallout.

## 8. Spec sync

- [ ] 8.1 Run `openspec archive sql-assignment-ladder` (or the project's archive step) once implementation is complete and tests pass, to fold the `game-state` and `sql-challenges` deltas into `openspec/specs/`.
