## ADDED Requirements

### Requirement: Persistence gateway abstracts the storage backend
The system SHALL expose a persistence gateway interface (load/save/clear a `SavedGame`) implemented initially by a `localStorage` adapter, so that feature code depends only on the gateway and not on `localStorage` directly.

#### Scenario: Feature code depends on the gateway, not localStorage
- **WHEN** the game store or desktop store persists state
- **THEN** it calls the persistence gateway's save method rather than calling `window.localStorage` directly

### Requirement: Saved game state is versioned and schema-validated
The system SHALL define a `SavedGame` shape (`version`, `savedAt`, `game`, `desktop`, `applications`) validated with a Zod schema, and SHALL reject or safely discard save data that fails validation rather than crash the application.

#### Scenario: Loading a corrupted save
- **WHEN** the persisted save data fails Zod validation on load
- **THEN** the gateway returns no saved game (fresh state) instead of throwing an unhandled error

### Requirement: Persistence includes only designated fields
The system SHALL persist career progression, job applications, emails and read state, SQL drafts and attempts, completed assignments, the active Internet tab, and opened/active applications; it SHALL NOT persist DuckDB runtime state, query result objects, worker state, notification animations, or other transient UI state.

#### Scenario: Transient state is excluded from a save
- **WHEN** a save is written while a notification animation or hover state is active
- **THEN** the resulting `SavedGame` payload contains no fields representing that transient state

### Requirement: Save-game restore rehydrates desktop and game stores on boot
The system SHALL, on application bootstrap, attempt to load a `SavedGame` through the persistence gateway and, if present and valid, initialise the desktop store and game store from it before the first render of the desktop shell.

#### Scenario: Restoring an interrupted session
- **WHEN** the player reloads the game after previously having Email open with an unread-cleared inbox
- **THEN** on reload, Email is restored as the active application and the previously read/unread state is preserved

### Requirement: Persistence gateway supports resetting player progress
The system SHALL expose a way to clear the saved game so the player can start over, resulting in default desktop and game state on next boot.

#### Scenario: Resetting progress
- **WHEN** the persistence gateway's clear operation is invoked
- **THEN** the next application boot starts with default desktop state and default game state
