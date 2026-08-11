# game-state

## Purpose

Defines the TanStack Store-backed store that owns player progression and narrative state (career level, active/completed assignments, applications, emails), kept separate from desktop presentation state. TBD: expand with full progression rules and application/email data models in later changes.

## Requirements

### Requirement: Game store owns progression and narrative state
The system SHALL provide a TanStack Store-backed store implementing `GameState` (`careerLevel`, `activeAssignmentId`, `completedAssignmentIds`, `applications`, `emails`), holding player progression and narrative data separate from desktop presentation state.

#### Scenario: Game store contains no desktop fields
- **WHEN** the game store state is inspected
- **THEN** it exposes only career/progression/application/email fields and no `activeAppId`, `openedAppIds` or `notifications` fields

### Requirement: Game state types and fresh-game defaults are defined
The system SHALL define the `CareerLevel` type as a string union whose first value is `'unemployed'`, minimal `JobApplication` and `GameEmail` interfaces (at least a stable `id` plus the fields needed to round-trip through persistence), and a typed fresh-game initial state: `careerLevel: 'unemployed'`, `activeAssignmentId: null`, and empty `completedAssignmentIds`, `applications` and `emails`. `GameEmail` additionally has an optional `action` field (`{ label: string; destination: AppDestination }`) carrying a narrative navigation action for the Email application to surface.

#### Scenario: Fresh game boots with default state
- **WHEN** the game boots with no saved game
- **THEN** the game store holds `careerLevel: 'unemployed'`, no active assignment, and empty completed-assignment, application and email collections

#### Scenario: An email may carry a navigation action
- **WHEN** a `GameEmail` is constructed with `action: { label: 'Open assignment', destination: { appId: 'sql-editor', assignmentId: 'assign-1' } }`
- **THEN** the value type-checks as a `GameEmail` and the `action` field round-trips unchanged through the game store

### Requirement: Game store is the single source of truth for progression fields
The system SHALL require that `careerLevel`, `activeAssignmentId` and `completedAssignmentIds` are read and written only through the game store, so that feature applications (Profile, SQL Editor) reflect progression state without computing it themselves.

#### Scenario: Profile reads career level from the game store
- **WHEN** the Profile application renders
- **THEN** it reads `careerLevel` from the game store rather than deriving or duplicating it locally

### Requirement: Game store exposes actions for foundational state transitions
The system SHALL expose store actions to set the active assignment and to mark an assignment completed, sufficient for the desktop shell and stub applications to exercise navigation and persistence without implementing progression rules.

#### Scenario: Setting the active assignment
- **WHEN** the SQL Editor selects assignment `'assign-1'`
- **THEN** the game store's `activeAssignmentId` becomes `'assign-1'`

#### Scenario: Marking an assignment completed
- **WHEN** an assignment id is marked completed
- **THEN** that id is added to `completedAssignmentIds` and is not duplicated if marked completed again

### Requirement: Game store exposes actions for email read state
The system SHALL expose `markEmailRead(emailId)` and `markEmailUnread(emailId)` actions on the game store that set the matching email's `read` field to `true`/`false` respectively, leaving other emails and fields unchanged, and are no-ops when no email matches `emailId`.

#### Scenario: Marking an email read
- **WHEN** `markEmailRead('email-1')` is called and `email-1` is currently unread
- **THEN** `email-1`'s `read` field becomes `true` and no other email is changed

#### Scenario: Marking an email unread
- **WHEN** `markEmailUnread('email-1')` is called and `email-1` is currently read
- **THEN** `email-1`'s `read` field becomes `false` and no other email is changed

#### Scenario: Marking a non-existent email is a no-op
- **WHEN** `markEmailRead('does-not-exist')` is called
- **THEN** the game store's `emails` array is unchanged

### Requirement: Game store exposes an action for submitting a job application
The system SHALL expose `submitApplication({ jobId, companyName })` on the game store, which adds a `JobApplication` to `applications` with `id` set to `` `app-${jobId}` ``, the given `jobId` and `companyName`, and `status: 'submitted'`; it is a no-op if an application with that `jobId` already exists.

#### Scenario: Submitting a new application
- **WHEN** `submitApplication({ jobId: 'job-1', companyName: 'Initech' })` is called and no application exists for `'job-1'`
- **THEN** `applications` gains an entry `{ id: 'app-job-1', jobId: 'job-1', companyName: 'Initech', status: 'submitted' }`

#### Scenario: Submitting a duplicate application is a no-op
- **WHEN** `submitApplication({ jobId: 'job-1', companyName: 'Initech' })` is called and `applications` already has an entry with `jobId: 'job-1'`
- **THEN** `applications` is unchanged

### Requirement: Game store exposes an action to add an email
The system SHALL expose `addEmail(email: GameEmail)` on the game store, which appends the given email to `emails` unchanged.

#### Scenario: Adding an email appends it to the inbox
- **WHEN** `addEmail({ id: 'email-1', from: 'hr@initech.example', subject: 'Hi', body: 'Hello', read: false })` is called
- **THEN** the game store's `emails` gains that entry, and existing emails are unchanged

### Requirement: Game store exposes an action to update a job application's status
The system SHALL expose `updateApplicationStatus(jobId: string, status: JobApplicationStatus)` on the game store, which sets the `status` field of the application matching `jobId` and leaves other applications and fields unchanged; it is a no-op when no application matches `jobId`.

#### Scenario: Updating an application's status
- **WHEN** `updateApplicationStatus('job-1', 'offer')` is called and an application with `jobId: 'job-1'` exists with `status: 'submitted'`
- **THEN** that application's `status` becomes `'offer'`, and no other application is changed

#### Scenario: Updating a non-existent application's status is a no-op
- **WHEN** `updateApplicationStatus('does-not-exist', 'offer')` is called
- **THEN** the game store's `applications` array is unchanged

### Requirement: Game store exposes an action to advance career level
The system SHALL expose `advanceCareerLevel()` on the game store, which sets `careerLevel` to the next value in the `careerLevels` sequence (`'unemployed' → 'intern' → 'junior' → 'mid-level' → 'senior' → 'staff'`); calling it while `careerLevel` is already `'staff'` is a no-op.

#### Scenario: Advancing from unemployed
- **WHEN** `advanceCareerLevel()` is called while `careerLevel` is `'unemployed'`
- **THEN** `careerLevel` becomes `'intern'`

#### Scenario: Advancing through the full ladder
- **WHEN** `advanceCareerLevel()` is called five times in a row starting from `'unemployed'`
- **THEN** `careerLevel` moves through `'intern'`, `'junior'`, `'mid-level'`, `'senior'`, and ends at `'staff'`

#### Scenario: Advancing at the top level is a no-op
- **WHEN** `advanceCareerLevel()` is called while `careerLevel` is `'staff'`
- **THEN** `careerLevel` remains `'staff'`
