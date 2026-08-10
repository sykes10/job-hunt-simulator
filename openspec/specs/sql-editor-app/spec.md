# sql-editor-app

## Purpose

Defines the SQL Editor desktop application: loading the active assignment's authored challenge, rendering instructions/schema/editor/results, persisting drafts, and validating submissions against the challenge's expected query to gate assignment completion. TBD: expand with richer feedback or additional challenge-navigation affordances in future changes.

## Requirements

### Requirement: SQL Editor loads the active assignment's challenge
The system SHALL, when the SQL Editor mounts or the game store's `activeAssignmentId` changes to a non-null value, resolve the matching `SqlChallenge` from the authored dataset and load it into the `SqlEngine` (reset, schema, seed), restoring any previously-saved draft for that challenge id or falling back to an empty draft.

#### Scenario: Opening the SQL Editor with an active assignment loads its challenge
- **WHEN** the SQL Editor mounts and `activeAssignmentId` is `'assign-1'`
- **THEN** the challenge with id `'assign-1'` is loaded into the engine and its instructions render

#### Scenario: No active assignment shows an empty state
- **WHEN** the SQL Editor mounts and `activeAssignmentId` is `null`
- **THEN** no challenge is loaded and an explicit "no assignment selected" state renders instead of instructions or an editor

#### Scenario: A saved draft is restored on load
- **WHEN** a challenge with a previously-saved draft is loaded
- **THEN** the Monaco editor's initial content is the saved draft rather than empty or the challenge's starting SQL

### Requirement: SQL Editor renders instructions, schema browser, editor, and results
The system SHALL render, for the loaded challenge: its `instructions` text, a schema browser listing the tables and columns declared in `database.schemaSql`, a Monaco-based SQL query editor, a control to run the current query, and a result table (columns and rows) for the most recent execution.

#### Scenario: Running a query displays its results
- **WHEN** the player writes a valid `SELECT` query and runs it
- **THEN** the result table renders the returned columns and rows

#### Scenario: A query error is shown without crashing the app
- **WHEN** the player runs a query with invalid SQL
- **THEN** the engine's error is displayed to the player and the app remains usable

### Requirement: Editor draft is saved as the player types
The system SHALL keep the SQL Editor store's current draft in sync with the Monaco editor's content and persist it (debounced, via the existing persistence gateway) keyed by the loaded challenge's id.

#### Scenario: A draft survives reload
- **WHEN** the player types a partial query, then reloads the application
- **THEN** the SQL Editor restores that same draft text for the same challenge

### Requirement: Submission validates results and gates completion
The system SHALL, when the player submits, execute both the player's query and the challenge's `validation.expectedQuery` against the loaded database, compare their results per `orderedResults`, increment the persisted attempt count for that challenge, render the player's own query results in the result table regardless of outcome, and — only on a correct result match — call `dispatchGameEvent({ type: 'assignment-submitted', assignmentId: challengeId })` and render success feedback; an incorrect match renders failure feedback without dispatching an event or completing the assignment.

#### Scenario: Correct submission dispatches assignment-submitted and completes the assignment
- **WHEN** the player submits a query whose results match the expected query's results
- **THEN** `dispatchGameEvent` is called with `{ type: 'assignment-submitted', assignmentId: challengeId }`, the game store's `completedAssignmentIds` gains the challenge's id, success feedback renders, and the result table shows the player's query's results

#### Scenario: Incorrect submission does not complete the assignment, but still shows what the query returned
- **WHEN** the player submits a query whose results do not match the expected query's results
- **THEN** `dispatchGameEvent` is not called, `completedAssignmentIds` is unchanged, failure feedback renders, and the result table shows the player's query's own results (not blanked out) so they can see what they got

#### Scenario: Every submission increments the attempt count
- **WHEN** the player submits, correctly or not
- **THEN** the persisted attempt count for that challenge increases by one

### Requirement: A challenge can be restarted to its initial state
The system SHALL render a reset control that, when used, reloads the current challenge's schema and seed data (per the `sql-engine` challenge lifecycle) without altering the persisted attempt count or completion status, and clears the current draft back to empty.

#### Scenario: Resetting clears data mutations and the draft
- **WHEN** the player has run data-modifying queries and typed a draft, then resets
- **THEN** the database matches a fresh load of the challenge and the editor content is empty
