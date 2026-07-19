## MODIFIED Requirements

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
