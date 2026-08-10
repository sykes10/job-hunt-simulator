## MODIFIED Requirements

### Requirement: Job and documentation content is authored as Zod-validated modules
The system SHALL define `Job` (`id`, `title`, `companyName`, `description`, optional `assignmentId`) and `DocumentationPage` (`id`, `title`, `body`) as Zod schemas under `content/schemas/`, and SHALL validate each content dataset (`content/jobs/`, `content/documentation/`) against its schema at module load, so an authoring mistake fails at load time rather than surfacing as a silent rendering bug. A `Job`'s `assignmentId`, when present, SHALL reference an id in the authored `content/assignments` dataset.

#### Scenario: Valid content loads
- **WHEN** the `content/jobs/` dataset module is imported
- **THEN** every entry parses successfully against the `Job` schema and the module exports the validated array

#### Scenario: Invalid content fails at load, not at render
- **WHEN** a content dataset entry is missing a required field or has the wrong type for it
- **THEN** the schema validation throws at module load, before any component attempts to render that entry

#### Scenario: A job may reference an assignment
- **WHEN** a `Job` is authored with `assignmentId: 'assign-1'`
- **THEN** the value type-checks as a `Job` and `assignmentId` round-trips unchanged through schema validation

### Requirement: Applying to a job records a job application once
The system SHALL render an "Apply" action in a selected job's detail view that, when not already applied to, calls `dispatchGameEvent({ type: 'job-applied', jobId: job.id })`; once applied, the detail view (and the list entry) reflect an "Applied" state instead of the Apply action.

#### Scenario: Applying dispatches a job-applied event that creates a job application
- **WHEN** the player selects a job and clicks Apply
- **THEN** `dispatchGameEvent` is called with `{ type: 'job-applied', jobId: job.id }`, and the game store's `applications` gains an entry with that job's `jobId` and status `'submitted'`

#### Scenario: An already-applied job shows no Apply action
- **WHEN** the player views the detail of a job they've already applied to
- **THEN** no Apply action is rendered, and an "Applied" indicator is shown instead
