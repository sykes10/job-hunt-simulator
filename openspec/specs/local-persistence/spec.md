# local-persistence

## Purpose

Defines the persistence gateway that saves and restores the desktop and game stores to a versioned, schema-validated local save, so feature code never talks to `localStorage` directly. TBD: expand with cloud sync or multiple save slots in a future change.

## Requirements

### Requirement: Persistence gateway abstracts the storage backend
The system SHALL expose a persistence gateway interface (load/save/clear a `SavedGame`) implemented initially by a `localStorage` adapter, so that feature code depends only on the gateway and not on `localStorage` directly.

#### Scenario: Feature code depends on the gateway, not localStorage
- **WHEN** the game store or desktop store persists state
- **THEN** it calls the persistence gateway's save method rather than calling `window.localStorage` directly

### Requirement: Saved game state is versioned and schema-validated
The system SHALL define a `SavedGame` shape (`version`, `savedAt`, `game`, `desktop`, `applications`) validated with a Zod schema, and SHALL reject or safely discard save data that fails validation rather than crash the application. The `game.emails` entries' optional `action` field (`{ label: string; destination: AppDestination }`) is validated against an `AppDestination` schema covering all four `appId` variants (`internet`, `email`, `profile`, `sql-editor`).

#### Scenario: Loading a corrupted save
- **WHEN** the persisted save data fails Zod validation on load
- **THEN** the gateway returns no saved game (fresh state) instead of throwing an unhandled error

#### Scenario: An email's navigation action round-trips
- **WHEN** a save containing an email with `action: { label: 'Open assignment', destination: { appId: 'sql-editor', assignmentId: 'assign-1' } }` is saved and reloaded
- **THEN** validation succeeds and the reloaded email's `action` matches the original value

#### Scenario: A malformed navigation action is rejected
- **WHEN** the persisted save data contains an email `action.destination` with an `appId` outside the four known apps
- **THEN** the gateway returns no saved game (fresh state) instead of throwing an unhandled error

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

### Requirement: State changes are saved automatically and debounced
The system SHALL subscribe to persisted-field changes in the desktop and game stores and write through the persistence gateway automatically, debounced (via TanStack Pacer) so a burst of state changes collapses into a single storage write. A failed write (e.g. storage quota exceeded) SHALL be caught and reported without throwing or interrupting gameplay.

#### Scenario: Burst of changes produces one write
- **WHEN** several store mutations occur within one debounce window
- **THEN** the storage adapter receives a single save containing the final state

#### Scenario: Save failure does not crash the game
- **WHEN** the storage adapter throws on write (e.g. quota exceeded)
- **THEN** the game continues running and the failure is surfaced only as a logged/reported error

### Requirement: Save-game restore rehydrates desktop and game stores on boot
The system SHALL, on application bootstrap, attempt to load a `SavedGame` through the persistence gateway and, if present and valid, initialise the desktop store and game store from it before the first render of the desktop shell.

#### Scenario: Restoring an interrupted session
- **WHEN** the player reloads the game after previously having Email open and an assignment marked completed
- **THEN** on reload, Email is restored as the active, opened application and the completed assignment remains in `completedAssignmentIds`

### Requirement: Persistence gateway supports resetting player progress
The system SHALL expose a way to clear the saved game so the player can start over, resulting in default desktop and game state on next boot.

#### Scenario: Resetting progress
- **WHEN** the persistence gateway's clear operation is invoked
- **THEN** the next application boot starts with default desktop state and default game state
