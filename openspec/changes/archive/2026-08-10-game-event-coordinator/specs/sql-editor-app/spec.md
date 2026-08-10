## MODIFIED Requirements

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
