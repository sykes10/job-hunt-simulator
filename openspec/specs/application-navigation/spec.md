# application-navigation

## Purpose

Defines how feature applications navigate to one another on the desktop shell through typed destinations, without importing each other's modules directly. TBD: expand with richer navigation history/back-stack behavior in a future change.

## Requirements

### Requirement: Cross-application navigation uses typed destinations
The system SHALL define an `AppDestination` discriminated union covering the four applications (`internet` with optional `view`/`resourceId`, `email` with optional `emailId`, `profile` with optional `section`, `sql-editor` with optional `assignmentId`), and applications SHALL navigate to one another only by constructing an `AppDestination` value.

#### Scenario: Destination shape matches target application
- **WHEN** an `AppDestination` targets `'sql-editor'`
- **THEN** it may only carry an optional `assignmentId` field and no fields belonging to other applications

### Requirement: navigateTo applies destination state to its owning store and opens the target application
The system SHALL expose `navigateTo(destination)`, which applies each destination field to the store that owns it — `assignmentId` to the game store via `setActiveAssignment` (the game store is the single source of truth for the current assignment), and UI-level fields (`view`/`resourceId`, `emailId`, `section`) to the target application's feature store — and then opens that application via the desktop store.

#### Scenario: Navigating to an assignment
- **WHEN** `navigateTo({ appId: 'sql-editor', assignmentId: 'assign-1' })` is called
- **THEN** the game store's `activeAssignmentId` is set to `'assign-1'` and no assignment id is duplicated into the SQL Editor feature store
- **AND** the SQL Editor application becomes the active, opened application

#### Scenario: Navigating to a UI-level destination
- **WHEN** `navigateTo({ appId: 'email', emailId: 'email-1' })` is called
- **THEN** the Email feature store's selected email id is set to `'email-1'`
- **AND** the Email application becomes the active, opened application

### Requirement: Applications do not import each other directly
The system SHALL require that feature applications communicate through `navigateTo` and game store actions, and SHALL NOT import another feature application's module or directly mutate another feature application's store.

#### Scenario: Email links to a SQL assignment
- **WHEN** Email triggers navigation to an assignment referenced in an email
- **THEN** Email calls `navigateTo` with an `AppDestination` for `sql-editor` rather than importing the SQL Editor application or its store
