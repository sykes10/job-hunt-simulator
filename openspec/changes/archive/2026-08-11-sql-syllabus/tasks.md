## 1. Concept enum and verification infra

- [x] 1.1 In `src/content/schemas/sql-challenge.schema.ts`, expand `sqlConceptSchema` from 6 to 29 values, adding the 23 new concepts listed in design.md.
- [x] 1.2 Add `duckdb` (native Node bindings) as a devDependency (`pnpm add -D duckdb`).
- [x] 1.3 Create `src/content/assignments/assignments.sql.test.ts`: for every entry in `assignments`, spin up an in-memory `duckdb.Database`, run `schemaSql` then `seedSql` then `validation.expectedQuery`, and assert no error is thrown.

## 2. Intern-tier challenges (Hooli)

- [x] 2.1 Author `assign-intern-select` (`select-basics`): list all products with just SELECT, no WHERE/ORDER BY. Verify against real DuckDB.
- [x] 2.2 Author `assign-intern-distinct` (`distinct`): list the distinct product categories. Verify against real DuckDB.
- [x] 2.3 Author `assign-intern-pattern-filters` (`pattern-filters`): filter products using LIKE/BETWEEN/IN. Verify against real DuckDB.
- [x] 2.4 Author `assign-intern-null-handling` (`null-handling`): add a nullable column (e.g. `last_restocked`) to this challenge's own schema/seed and filter on IS NULL / IS NOT NULL. Verify against real DuckDB.

## 3. Junior-tier challenges (Initech)

- [x] 3.1 Author `assign-junior-left-join` (`left-join`): customers with their order counts, including customers with zero orders. Verify against real DuckDB.
- [x] 3.2 Author `assign-junior-having` (`having`): customers with more than N completed orders, using GROUP BY + HAVING. Verify against real DuckDB.
- [x] 3.3 Author `assign-junior-case` (`case-simple`): label orders (e.g. 'Big'/'Small') using a CASE expression. Verify against real DuckDB.

## 4. Mid-level-tier challenges (Umbrella Corp)

- [x] 4.1 Author `assign-mid-correlated-subquery` (`correlated-subquery`): orders above each customer's own average order amount. Verify against real DuckDB.
- [x] 4.2 Author `assign-mid-exists` (`exists`): customers with at least one order over a threshold, using EXISTS. Verify against real DuckDB.
- [x] 4.3 Author `assign-mid-in-subquery` (`in-subquery`): orders whose customer appears in a subquery-derived list. Verify against real DuckDB.
- [x] 4.4 Author `assign-mid-union` (`union`): combine two result sets with UNION/UNION ALL. Verify against real DuckDB.
- [x] 4.5 Author `assign-mid-set-ops` (`set-operations`): combine two result sets with INTERSECT and/or EXCEPT. Verify against real DuckDB.
- [x] 4.6 Author `assign-mid-self-join` (`self-join`): an employees table with a `manager_id` self-reference; list each employee with their manager's name. Verify against real DuckDB.
- [x] 4.7 Author `assign-mid-string-functions` (`string-functions`): transform/extract text (e.g. UPPER, SUBSTRING, CONCAT). Verify against real DuckDB.
- [x] 4.8 Author `assign-mid-date-functions` (`date-functions`): filter/derive values from a date column (e.g. EXTRACT, DATE_TRUNC). Verify against real DuckDB.

## 5. Senior-tier challenges (Cyberdyne Systems)

- [x] 5.1 Author `assign-senior-multi-cte` (`multi-cte`): two chained CTEs, the second building on the first. Verify against real DuckDB.
- [x] 5.2 Author `assign-senior-recursive-cte` (`recursive-cte`): an employee/manager hierarchy table; recursive CTE walking the reporting chain. Verify against real DuckDB.
- [x] 5.3 Author `assign-senior-coalesce-nullif` (`coalesce-nullif`): a nullable discount column; compute a value treating NULL as a default via COALESCE. Verify against real DuckDB.
- [x] 5.4 Author `assign-senior-derived-table` (`derived-table`): a subquery in the FROM clause, distinct in shape from the CTE challenge. Verify against real DuckDB.
- [x] 5.5 Author `assign-senior-pivot` (`case-pivot`): pivot counts/sums by category into columns using CASE + aggregate. Verify against real DuckDB.

## 6. Staff-tier challenges (Tyrell Corporation)

- [x] 6.1 Author `assign-staff-rank` (`rank-dense-rank`): rank customers/orders using RANK() and/or DENSE_RANK(), showing tie behavior. Verify against real DuckDB.
- [x] 6.2 Author `assign-staff-lag-lead` (`lag-lead`): compute change from the previous row per partition using LAG (or LEAD). Verify against real DuckDB.
- [x] 6.3 Author `assign-staff-running-total` (`running-total`): cumulative sum via a window frame (ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW). Verify against real DuckDB.

## 7. Content tests and full-suite sweep

- [x] 7.1 Update `src/content/assignments/assignments.test.ts`: replace the 5-entry ladder check with the full 29-concept syllabus mapping (concept → challenge id table from design.md), asserting every mapped id exists and, where `requiredConcepts` is defined, contains its mapped concept(s).
- [x] 7.2 Confirm the 5 existing challenges (`assign-intern-1`, `assign-1`, `assign-mid-1`, `assign-senior-1`, `assign-staff-1`) are unchanged.
- [x] 7.3 Run `pnpm test` (includes the new `assignments.sql.test.ts`) and fix any failures.
- [x] 7.4 Run `pnpm check` (lint, typecheck, fallow dead-code/dupes) and fix any issues.

## 8. Spec sync

- [ ] 8.1 Run `/opsx:archive sql-syllabus` once implementation is complete and tests pass, to fold the new `sql-syllabus` capability and the `sql-challenges` delta into `openspec/specs/`.
