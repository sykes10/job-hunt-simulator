## MODIFIED Requirements

### Requirement: At least one authored challenge exists
The system SHALL ship `content/assignments/assignments.ts` with one hand-authored `SqlChallenge` per employed `CareerLevel` (`intern`, `junior`, `mid-level`, `senior`, `staff`), each with its own `schemaSql`/`seedSql` that creates and populates a small table set, and its own `validation.expectedQuery` defining the correct answer against that same schema. Difficulty SHALL strictly increase across the ladder via `validation.requiredConcepts`: intern requires no concepts from `SqlConcept` (bare `SELECT`/`WHERE`/`ORDER BY`), junior requires `['join', 'group-by', 'aggregate']`, mid-level requires `['subquery']`, senior requires `['cte']`, and staff requires `['cte', 'window-function']`.

#### Scenario: Every tier's authored challenge is loadable
- **WHEN** each of the five career-level challenges' `database.schemaSql` and `database.seedSql` are executed against a `SqlEngine`
- **THEN** the resulting database matches the tables and rows that challenge's SQL defines, with no errors

#### Scenario: Difficulty increases monotonically up the ladder
- **WHEN** the five career-level challenges' `validation.requiredConcepts` are compared in career-level order
- **THEN** each tier's concept set is a superset of no lower tier's concepts other than staff building on senior's `cte`, and no concept from `SqlConcept` is required by a lower tier before a higher one
