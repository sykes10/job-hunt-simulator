# sql-syllabus

## Purpose

Defines the complete, leveled SQL topic set (`SqlConcept`) that authored challenges are built against, and guarantees every syllabus concept has a corresponding authored challenge at its assigned career level.

## Requirements

### Requirement: The SQL syllabus defines a complete, leveled topic set
The system SHALL define `sqlConceptSchema` (`content/schemas/sql-challenge.schema.ts`) with 29 `SqlConcept` values, each assigned to exactly one of the five employed `CareerLevel`s: intern (`select-basics`, `where-filtering`, `order-by-limit`, `distinct`, `pattern-filters`, `null-handling`), junior (`join`, `group-by`, `aggregate`, `left-join`, `having`, `case-simple`), mid-level (`subquery`, `correlated-subquery`, `exists`, `in-subquery`, `union`, `set-operations`, `self-join`, `string-functions`, `date-functions`), senior (`cte`, `multi-cte`, `recursive-cte`, `coalesce-nullif`, `derived-table`, `case-pivot`), and staff (`window-function`, `rank-dense-rank`, `lag-lead`, `running-total`).

#### Scenario: The concept enum contains all 29 syllabus topics
- **WHEN** `sqlConceptSchema`'s values are enumerated
- **THEN** all 29 topics listed above are present, with no duplicates, and each appears in exactly one level's list

### Requirement: Every syllabus concept has an authored challenge at its assigned level
The system SHALL ship an explicit concept-to-challenge-id mapping (one entry per `SqlConcept` value) as authored test data, and SHALL ensure every mapped challenge id exists in `content/assignments/`. Where a challenge's `validation.requiredConcepts` is defined, it SHALL include that challenge's mapped concept(s); the two legacy intern concepts (`where-filtering`, `order-by-limit`) map to the pre-existing `assign-intern-1`, which predates this syllabus and has no `requiredConcepts` — its coverage is established by id and content alone, not by the `requiredConcepts` field.

#### Scenario: Every concept resolves to an existing challenge
- **WHEN** the syllabus's concept-to-challenge-id mapping is walked
- **THEN** every one of the 29 entries resolves to a challenge id present in the authored `content/assignments/` dataset

#### Scenario: A challenge's requiredConcepts reflects its mapped concept(s)
- **WHEN** a challenge is mapped to one or more concepts and that challenge defines `validation.requiredConcepts`
- **THEN** every mapped concept for that challenge appears somewhere in its `requiredConcepts` array

#### Scenario: Legacy intern challenge is covered by id, not requiredConcepts
- **WHEN** the `where-filtering` and `order-by-limit` concepts are resolved via the mapping
- **THEN** both resolve to `assign-intern-1`, which exists in `content/assignments/` with no `requiredConcepts` field, and this is not treated as a mapping failure
