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
The system SHALL define the `CareerLevel` type as a string union whose first value is `'unemployed'`, minimal `JobApplication` and `GameEmail` interfaces (at least a stable `id` plus the fields needed to round-trip through persistence), and a typed fresh-game initial state: `careerLevel: 'unemployed'`, `activeAssignmentId: null`, and empty `completedAssignmentIds`, `applications` and `emails`.

#### Scenario: Fresh game boots with default state
- **WHEN** the game boots with no saved game
- **THEN** the game store holds `careerLevel: 'unemployed'`, no active assignment, and empty completed-assignment, application and email collections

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
