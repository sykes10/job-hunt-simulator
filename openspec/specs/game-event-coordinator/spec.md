# game-event-coordinator

## Purpose

Defines the Game Event Coordinator: the `GameEvent` type and `dispatchGameEvent` function that translate gameplay events (applying to a job, correctly submitting a SQL assignment) into cross-cutting effects on the game store and desktop store — confirmation/outcome emails, desktop notifications, application status, and career-level progression — so feature apps don't reach into each other's concerns directly. TBD: expand with additional event types (rejection, interview stage) as more content and career-progression rules are authored.

## Requirements

### Requirement: The coordinator exposes a typed event dispatch function
The system SHALL define a `GameEvent` discriminated union in `game/events/game-events.ts` with members `{ type: 'job-applied'; jobId: string }` and `{ type: 'assignment-submitted'; assignmentId: string }`, and export `dispatchGameEvent(event: GameEvent): void` from `game/events/game-event-coordinator.ts` that routes each event to its handler.

#### Scenario: Dispatching an unrecognized-shape event is a compile-time error
- **WHEN** a caller constructs a `GameEvent` value
- **THEN** TypeScript rejects any object whose `type` is not `'job-applied'` or `'assignment-submitted'`, or whose payload fields don't match that event's shape

### Requirement: A job application dispatches the job-applied event
The system SHALL have `InternetApp`'s Apply action, on click, call `dispatchGameEvent({ type: 'job-applied', jobId })` instead of calling `submitApplication` directly.

#### Scenario: Applying to a job dispatches job-applied
- **WHEN** the player applies to a job with id `'job-initech-junior-analyst'`
- **THEN** `dispatchGameEvent` is invoked with `{ type: 'job-applied', jobId: 'job-initech-junior-analyst' }`

### Requirement: The job-applied handler records the application and, when the job has an assignment, sends a confirmation email
The system SHALL, on a `'job-applied'` event, look up the `Job` by `jobId` in the authored `content/jobs` dataset, call `submitApplication({ jobId, companyName: job.companyName })`, and — only when that `Job` has an `assignmentId` — construct a `GameEmail` from the company with an action `{ label: 'Open assignment', destination: { appId: 'sql-editor', assignmentId: job.assignmentId } }`, add it via `addEmail`, and push a matching `DesktopNotification` via the desktop store.

#### Scenario: Applying to a job with an assignment sends a confirmation email and notification
- **WHEN** a `'job-applied'` event fires for a job that has an `assignmentId`
- **THEN** the game store's `applications` gains an entry for that job, its `emails` gains a new email with an action pointing at that `assignmentId`, and the desktop store's `notifications` gains a matching entry

#### Scenario: Applying to a job without an assignment records the application but sends no email
- **WHEN** a `'job-applied'` event fires for a job that has no `assignmentId`
- **THEN** the game store's `applications` gains an entry for that job, and `emails` is unchanged

### Requirement: A correct assignment submission dispatches the assignment-submitted event
The system SHALL have `SqlEditorApp`, only when a submission's result matches the expected query, call `dispatchGameEvent({ type: 'assignment-submitted', assignmentId })` instead of calling `completeAssignment` directly; an incorrect submission dispatches nothing.

#### Scenario: A correct submission dispatches assignment-submitted
- **WHEN** the player submits a query for `'assign-1'` whose results match the expected query
- **THEN** `dispatchGameEvent` is invoked with `{ type: 'assignment-submitted', assignmentId: 'assign-1' }`

#### Scenario: An incorrect submission dispatches nothing
- **WHEN** the player submits a query whose results do not match the expected query
- **THEN** `dispatchGameEvent` is not called

### Requirement: The assignment-submitted handler completes the assignment and, when it maps to a job, advances the application and career level with an outcome email
The system SHALL, on an `'assignment-submitted'` event, call `completeAssignment(assignmentId)`, then look up a `Job` in `content/jobs` whose `assignmentId` matches — and when one is found, call `updateApplicationStatus(job.id, 'offer')`, call `advanceCareerLevel()`, construct an outcome `GameEmail` from the company, add it via `addEmail`, and push a matching `DesktopNotification`.

#### Scenario: Completing an assignment that maps to a job advances the application and career level
- **WHEN** an `'assignment-submitted'` event fires for `'assign-1'`, which `'job-initech-junior-analyst'` references via `assignmentId`
- **THEN** `completedAssignmentIds` gains `'assign-1'`, the Initech application's `status` becomes `'offer'`, `careerLevel` advances one step, `emails` gains an outcome email, and the desktop store's `notifications` gains a matching entry

#### Scenario: Completing an assignment with no mapped job only completes it
- **WHEN** an `'assignment-submitted'` event fires for an assignment id no authored `Job` references
- **THEN** `completedAssignmentIds` gains that id, and `applications`, `careerLevel` and `emails` are unchanged
