## MODIFIED Requirements

### Requirement: Game state types and fresh-game defaults are defined
The system SHALL define the `CareerLevel` type as a string union whose first value is `'unemployed'`, minimal `JobApplication` and `GameEmail` interfaces (at least a stable `id` plus the fields needed to round-trip through persistence), and a typed fresh-game initial state: `careerLevel: 'unemployed'`, `activeAssignmentId: null`, and empty `completedAssignmentIds`, `applications` and `emails`. `GameEmail` additionally has an optional `action` field (`{ label: string; destination: AppDestination }`) carrying a narrative navigation action for the Email application to surface.

#### Scenario: Fresh game boots with default state
- **WHEN** the game boots with no saved game
- **THEN** the game store holds `careerLevel: 'unemployed'`, no active assignment, and empty completed-assignment, application and email collections

#### Scenario: An email may carry a navigation action
- **WHEN** a `GameEmail` is constructed with `action: { label: 'Open assignment', destination: { appId: 'sql-editor', assignmentId: 'assign-1' } }`
- **THEN** the value type-checks as a `GameEmail` and the `action` field round-trips unchanged through the game store

## ADDED Requirements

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
