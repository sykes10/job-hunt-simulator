# sql-challenges

## Purpose

Defines the authored content type for SQL challenges — schema, seed data, and validation query — and its Zod-validated loading convention, matching the content-authoring pattern used for jobs and documentation elsewhere in the app. TBD: expand with additional authored challenges and richer concept validation in future changes.

## Requirements

### Requirement: SQL challenges are authored as a Zod-validated content type
The system SHALL define `SqlChallenge` (`id`, `title`, `instructions`, `database: { schemaSql, seedSql }`, `validation: { expectedQuery, orderedResults, requiredConcepts? }`) as a Zod schema under `content/schemas/sql-challenge.schema.ts`, and SHALL validate the `content/assignments/` dataset against it at module load, matching the content-authoring convention used for jobs and documentation.

#### Scenario: Valid challenge content loads
- **WHEN** the `content/assignments/` dataset module is imported
- **THEN** every entry parses successfully against the `SqlChallenge` schema and the module exports the validated array

#### Scenario: Invalid challenge content fails at load, not at render
- **WHEN** a challenge entry is missing a required field (e.g. `database.schemaSql`) or has the wrong type for it
- **THEN** schema validation throws at module load, before any component attempts to load that challenge

### Requirement: At least one authored challenge exists
The system SHALL ship `content/assignments/assignments.ts` with one hand-authored `SqlChallenge` whose `schemaSql`/`seedSql` create and populate a small table set, and whose `validation.expectedQuery` is a query against that same schema that defines the correct answer.

#### Scenario: The authored challenge is loadable
- **WHEN** the authored challenge's `database.schemaSql` and `database.seedSql` are executed against a `SqlEngine`
- **THEN** the resulting database matches the tables and rows the SQL defines, with no errors

### Requirement: Concept validation is a documented no-op in this change
The system SHALL expose `validateRequiredConcepts(playerSql, requiredConcepts?)` with a stable signature that always returns a passing result, so the `SqlChallenge.validation.requiredConcepts` field can be authored without gating submission on unimplemented structural checks.

#### Scenario: A challenge with requiredConcepts still validates on results alone
- **WHEN** a challenge defines `requiredConcepts` and the player's query produces the correct result set via a different technique
- **THEN** `validateRequiredConcepts` returns a pass and does not block submission
