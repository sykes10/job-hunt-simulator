## ADDED Requirements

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
The system SHALL expose `advanceCareerLevel()` on the game store, which sets `careerLevel` to the next value in the `careerLevels` sequence (`'unemployed' → 'junior' → 'mid-level' → 'senior'`); calling it while `careerLevel` is already `'senior'` is a no-op.

#### Scenario: Advancing from unemployed
- **WHEN** `advanceCareerLevel()` is called while `careerLevel` is `'unemployed'`
- **THEN** `careerLevel` becomes `'junior'`

#### Scenario: Advancing at the top level is a no-op
- **WHEN** `advanceCareerLevel()` is called while `careerLevel` is `'senior'`
- **THEN** `careerLevel` remains `'senior'`
