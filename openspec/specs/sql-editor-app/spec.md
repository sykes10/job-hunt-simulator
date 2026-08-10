# sql-editor-app

## Purpose

Defines the SQL Editor desktop application: loading the active assignment's authored challenge, rendering instructions/hints/schema-with-samples/editor/run-history, persisting drafts and hint-reveal progress, offering schema-aware autocomplete and click-to-copy on results, and validating submissions against the challenge's expected query to gate assignment completion. TBD: expand with additional challenge-navigation affordances in future changes.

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
The system SHALL render, for the loaded challenge: its `instructions` text, a schema browser listing the tables declared in `database.schemaSql` with, per table, real sample data rows and DuckDB-inferred column types (queried live against the loaded, seeded challenge database — not parsed from `seedSql` text), a Monaco-based SQL query editor, a control to run the current query, and a result table (columns and rows) for the currently-selected run.

#### Scenario: Running a query displays its results
- **WHEN** the player writes a valid `SELECT` query and runs it
- **THEN** the result table renders the returned columns and rows

#### Scenario: A query error is shown without crashing the app
- **WHEN** the player runs a query with invalid SQL
- **THEN** the engine's error is displayed to the player and the app remains usable

#### Scenario: Schema browser shows sample rows and column types per table
- **WHEN** a challenge is loaded
- **THEN** each table declared in `database.schemaSql` renders its column names with their DuckDB-inferred types, and up to 5 sample rows queried from that table

#### Scenario: A table with no seed rows still shows its columns
- **WHEN** a challenge's schema declares a table that has zero seed rows
- **THEN** that table's column names and types still render, with no sample rows shown

### Requirement: Editor draft is saved as the player types
The system SHALL keep the SQL Editor store's current draft in sync with the Monaco editor's content and persist it (debounced, via the existing persistence gateway) keyed by the loaded challenge's id.

#### Scenario: A draft survives reload
- **WHEN** the player types a partial query, then reloads the application
- **THEN** the SQL Editor restores that same draft text for the same challenge

### Requirement: Submission validates results and gates completion
The system SHALL, when the player submits, execute both the player's query and the challenge's `validation.expectedQuery` against the loaded database, compare their results per `orderedResults`, increment the persisted attempt count for that challenge, add the player's own query results to the run history regardless of outcome, and — only on a correct result match — call `dispatchGameEvent({ type: 'assignment-submitted', assignmentId: challengeId })` and render success feedback; an incorrect match renders failure feedback without dispatching an event or completing the assignment.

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
The system SHALL render a reset control that, when used, reloads the current challenge's schema and seed data (per the `sql-engine` challenge lifecycle) without altering the persisted attempt count or completion status, clears the current draft back to empty, and clears the run history.

#### Scenario: Resetting clears data mutations and the draft
- **WHEN** the player has run data-modifying queries and typed a draft, then resets
- **THEN** the database matches a fresh load of the challenge and the editor content is empty

#### Scenario: Resetting clears the run history
- **WHEN** the player has run one or more queries, then resets
- **THEN** the result area shows no prior result, and no run history entries remain

### Requirement: Run history lets the player switch between past results
The system SHALL, each time the player runs or submits a query, add a new entry to a run history (most recent first) instead of replacing the previous result, and render a control to select and view any past entry's result; when only zero or one runs exist, no history control renders.

#### Scenario: A second run does not erase the first
- **WHEN** the player runs query A, then runs query B
- **THEN** both runs' results remain selectable, and the result table shows query B's result by default

#### Scenario: Selecting a past run shows its result
- **WHEN** the player selects an earlier run from the history
- **THEN** the result table shows that run's result (or error) instead of the most recent one

#### Scenario: A single run shows no history control
- **WHEN** only one run exists
- **THEN** no history-selection control renders

### Requirement: Hints reveal progressively without showing the literal solution
The system SHALL, for a challenge with an authored `hints` array, render a control that reveals one additional hint at a time (in array order) on each click, persist how many hints have been revealed per challenge, and render no control once a challenge has no authored hints or all of its hints are already revealed.

#### Scenario: Revealing hints one at a time
- **WHEN** the player clicks "Show hint" on a challenge with 3 authored hints, having revealed none yet
- **THEN** the first hint's text renders, and a control remains available to reveal the second

#### Scenario: No more hints to reveal
- **WHEN** all of a challenge's authored hints have been revealed
- **THEN** no further reveal control renders

#### Scenario: A challenge with no authored hints shows no hints UI
- **WHEN** a challenge's `hints` field is absent or empty
- **THEN** no hints panel renders

#### Scenario: Revealed hint count survives a reload
- **WHEN** the player has revealed 2 of a challenge's hints, then reloads the application
- **THEN** the same 2 hints are shown revealed for that challenge

### Requirement: The query editor offers schema-aware autocomplete
The system SHALL offer completion suggestions for the loaded challenge's table and column names while the player types in the SQL editor, in addition to Monaco's built-in generic SQL keyword suggestions.

#### Scenario: Table and column names are suggested
- **WHEN** the loaded challenge's schema declares a table `orders` with a column `amount`
- **THEN** `orders` and `amount` both appear as completion suggestions while typing in the editor

### Requirement: Result values can be copied to the clipboard
The system SHALL let the player click a value in a result table (run results or schema sample data) to copy that value to the clipboard, with a brief visual confirmation.

#### Scenario: Clicking a cell copies its value
- **WHEN** the player clicks a cell containing the value `Acme Corp`
- **THEN** `Acme Corp` is written to the clipboard and a brief confirmation is shown
