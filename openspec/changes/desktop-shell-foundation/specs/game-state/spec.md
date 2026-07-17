## ADDED Requirements

### Requirement: Game store owns progression and narrative state
The system SHALL provide a Zustand store implementing `GameState` (`careerLevel`, `activeAssignmentId`, `completedAssignmentIds`, `applications`, `emails`), holding player progression and narrative data separate from desktop presentation state.

#### Scenario: Game store contains no desktop fields
- **WHEN** the game store state is inspected
- **THEN** it exposes only career/progression/application/email fields and no `activeAppId`, `openedAppIds` or `notifications` fields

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
