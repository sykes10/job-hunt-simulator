## MODIFIED Requirements

### Requirement: At least one authored challenge exists
The system SHALL ship `content/assignments/assignments.ts` with 28 hand-authored `SqlChallenge` entries — one per topic in the SQL syllabus (see the `sql-syllabus` capability), grouped across the five employed `CareerLevel`s (6 intern, 6 junior, 9 mid-level, 6 senior, 4 staff) — each with its own `schemaSql`/`seedSql` that creates and populates a small table set, and its own `validation.expectedQuery` defining the correct answer against that same schema.

#### Scenario: Every authored challenge is loadable
- **WHEN** each authored challenge's `database.schemaSql` and `database.seedSql` are executed against a `SqlEngine`
- **THEN** the resulting database matches the tables and rows that challenge's SQL defines, with no errors

#### Scenario: Difficulty increases monotonically up the ladder
- **WHEN** each career level's challenges' `validation.requiredConcepts` are compared to the syllabus's level assignments
- **THEN** no challenge at a given level requires a concept assigned to a higher level

### Requirement: Concept validation is a documented no-op in this change
The system SHALL expose `validateRequiredConcepts(playerSql, requiredConcepts?)` with a stable signature that always returns a passing result, so the `SqlChallenge.validation.requiredConcepts` field can be authored without gating submission on unimplemented structural checks.

#### Scenario: A challenge with requiredConcepts still validates on results alone
- **WHEN** a challenge defines `requiredConcepts` and the player's query produces the correct result set via a different technique
- **THEN** `validateRequiredConcepts` returns a pass and does not block submission

## ADDED Requirements

### Requirement: Authored challenge SQL is verified against a real SQL engine
The system SHALL include an automated test that, for every authored `SqlChallenge`, executes its `database.schemaSql`, `database.seedSql`, and `validation.expectedQuery` against a real (non-mocked) in-memory SQL engine instance and asserts no execution error occurs, so a broken or invalid hand-authored query is caught by the test suite rather than discovered by a player.

#### Scenario: A challenge with invalid SQL fails the verification test
- **WHEN** an authored challenge's `expectedQuery` references a column or table that doesn't exist in its own `schemaSql`
- **THEN** the real-engine verification test fails, identifying that challenge's id

#### Scenario: All shipped challenges pass verification
- **WHEN** the real-engine verification test runs against the full `content/assignments/` dataset
- **THEN** every challenge's schema, seed, and expected query execute without error
