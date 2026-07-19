# email-app

## Purpose

Defines the Email application: rendering the inbox from the game store's `emails`, tracking read/unread state on selection, and surfacing narrative navigation actions from email content. TBD: expand with compose/reply and richer email interactions in later changes.

## Requirements

### Requirement: Email app renders an inbox from the game store
The system SHALL render, in the Email application, a list of the game store's `emails` (from/subject, and a visual indicator of read/unread) and, when an email is selected, a detail view of that email's `from`, `subject` and `body`.

#### Scenario: Inbox lists all emails
- **WHEN** the Email application mounts with two emails in `gameStore.state.emails`
- **THEN** both emails' `from` and `subject` are rendered in the inbox list

#### Scenario: Selecting an email shows its detail
- **WHEN** the player selects an email from the inbox list
- **THEN** the detail view renders that email's `from`, `subject` and `body`

#### Scenario: Empty inbox
- **WHEN** the Email application mounts with no emails in `gameStore.state.emails`
- **THEN** the inbox renders an empty-inbox state and no detail view

### Requirement: Selecting an email marks it read
The system SHALL mark an email read when it is selected in the inbox, and SHALL let the player mark the currently viewed email back to unread from the detail view.

#### Scenario: Opening an unread email marks it read
- **WHEN** the player selects an unread email from the inbox
- **THEN** that email's `read` field becomes `true` in the game store

#### Scenario: Marking an open email unread
- **WHEN** the player marks the currently selected email as unread from the detail view
- **THEN** that email's `read` field becomes `false` in the game store, and the inbox reflects it as unread

### Requirement: Email detail renders a narrative action when present
The system SHALL, when the selected email has an `action` (`label` and `destination`), render a button with that label in the detail view that calls `navigateTo(destination)` when clicked; emails without an `action` render no such button.

#### Scenario: Email with an action navigates on click
- **WHEN** the player views an email whose `action` is `{ label: 'Open assignment', destination: { appId: 'sql-editor', assignmentId: 'assign-1' } }` and clicks the action button
- **THEN** `navigateTo` is called with `{ appId: 'sql-editor', assignmentId: 'assign-1' }`

#### Scenario: Email without an action renders no action button
- **WHEN** the player views an email with no `action` field
- **THEN** the detail view renders no action button
