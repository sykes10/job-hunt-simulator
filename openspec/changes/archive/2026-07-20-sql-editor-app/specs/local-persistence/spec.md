## MODIFIED Requirements

### Requirement: Persistence includes only designated fields
The system SHALL persist the game slice (`careerLevel`, `activeAssignmentId`, `completedAssignmentIds`, `applications`, `emails`), the desktop slice (`openedAppIds`, `activeAppId`), and an `applications.sqlEditor` slice (`draftsByChallengeId: Record<string, string>`, `attemptsByChallengeId: Record<string, number>`); it SHALL NOT persist notifications, other transient UI state, or DuckDB/worker/query-result state. Remaining feature-application slices (active Internet tab, email read state) continue to await their own changes.

#### Scenario: Transient state is excluded from a save
- **WHEN** a save is written while notifications are present in the desktop store
- **THEN** the resulting `SavedGame` payload contains the desktop's opened/active application state but no notification fields

#### Scenario: SQL Editor drafts and attempts are included in a save
- **WHEN** a save is written while the SQL Editor has a draft and at least one attempt recorded for a challenge
- **THEN** the resulting `SavedGame.applications.sqlEditor` payload contains that challenge's draft text and attempt count

#### Scenario: DuckDB runtime state is excluded from a save
- **WHEN** a save is written while a challenge database is loaded in the SQL engine
- **THEN** the resulting `SavedGame` payload contains no DuckDB, worker, or query-result data
