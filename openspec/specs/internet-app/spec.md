# internet-app

## Purpose

Defines the Internet application: switchable Job Search and Documentation tabs backed by `internetStore`, browsing and applying to authored jobs, browsing authored documentation, and the Zod-validated content-authoring convention that keeps job/documentation content honest at load time. TBD: expand with search/filtering and richer content interactions in later changes.

## Requirements

### Requirement: Internet app renders switchable Job Search and Documentation tabs
The system SHALL render, in the Internet application, a tab control for `'job-search'` and `'documentation'` (the two `InternetView` values this change implements), switching `internetStore`'s `activeView` and clearing `selectedResourceId` when the player selects a different tab, and rendering only the content for the active tab.

#### Scenario: Switching tabs shows the corresponding content
- **WHEN** the player selects the Documentation tab while Job Search is active
- **THEN** `internetStore.state.activeView` becomes `'documentation'` and the Documentation list renders instead of the Job Search list

#### Scenario: Switching tabs clears the selected resource
- **WHEN** a job is selected on the Job Search tab and the player switches to the Documentation tab
- **THEN** `internetStore.state.selectedResourceId` becomes `null`

### Requirement: Job Search lists authored jobs and shows a selected job's detail
The system SHALL render, on the Job Search tab, a list of all authored `Job` entries (title, company) and, when one is selected, a detail view of that job's title, company and description.

#### Scenario: Job list renders all authored jobs
- **WHEN** the Job Search tab is active
- **THEN** every authored `Job`'s title and company name are rendered in the list

#### Scenario: Selecting a job shows its detail
- **WHEN** the player selects a job from the list
- **THEN** the detail view renders that job's title, company and description, and `internetStore.state.selectedResourceId` is set to the job's id

### Requirement: Applying to a job records a job application once
The system SHALL render an "Apply" action in a selected job's detail view that, when not already applied to, calls `dispatchGameEvent({ type: 'job-applied', jobId: job.id })`; once applied, the detail view (and the list entry) reflect an "Applied" state instead of the Apply action.

#### Scenario: Applying dispatches a job-applied event that creates a job application
- **WHEN** the player selects a job and clicks Apply
- **THEN** `dispatchGameEvent` is called with `{ type: 'job-applied', jobId: job.id }`, and the game store's `applications` gains an entry with that job's `jobId` and status `'submitted'`

#### Scenario: An already-applied job shows no Apply action
- **WHEN** the player views the detail of a job they've already applied to
- **THEN** no Apply action is rendered, and an "Applied" indicator is shown instead

### Requirement: Documentation lists authored pages and shows a selected page's body
The system SHALL render, on the Documentation tab, a list of all authored `DocumentationPage` entries (title) and, when one is selected, a detail view of that page's title and body.

#### Scenario: Documentation list renders all authored pages
- **WHEN** the Documentation tab is active
- **THEN** every authored `DocumentationPage`'s title is rendered in the list

#### Scenario: Selecting a documentation page shows its body
- **WHEN** the player selects a documentation page from the list
- **THEN** the detail view renders that page's title and body, and `internetStore.state.selectedResourceId` is set to the page's id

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
