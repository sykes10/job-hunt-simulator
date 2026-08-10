# profile-app

## Purpose

Defines the Profile application: switchable Overview, CV and Skills sections backed by `profileStore`, presenting the player's career level, work history (completed assignments and job applications) and skills derived from completed assignments' required SQL concepts. TBD: expand with editable experience/skills and richer CV presentation in later changes.

## Requirements

### Requirement: Profile app renders switchable Overview, CV and Skills sections
The system SHALL render, in the Profile application, a section control for the three `ProfileSection` values (`'overview'`, `'cv'`, `'skills'`), switching `profileStore`'s `activeSection` when the player selects a different section, and rendering only the content for the active section.

#### Scenario: Switching sections shows the corresponding content
- **WHEN** the player selects the CV section while Overview is active
- **THEN** `profileStore.state.activeSection` becomes `'cv'` and the CV content renders instead of the Overview content

### Requirement: Overview shows career level and progress summary
The system SHALL render, on the Overview section, the game store's `careerLevel`, the count of `completedAssignmentIds`, and the count of `applications`, without computing or altering progression state.

#### Scenario: Overview reflects current progression counts
- **WHEN** the game store has `careerLevel: 'junior'`, two completed assignment ids and one application
- **THEN** the Overview section renders `'junior'`, a completed-assignments count of 2, and an applications count of 1

### Requirement: CV lists completed assignments and submitted applications
The system SHALL render, on the CV section, one entry per id in the game store's `completedAssignmentIds` showing that assignment's title (looked up from the `assignments` content by matching id), and one entry per entry in the game store's `applications` showing its company name and status; a completed id with no matching assignment is omitted rather than rendered broken.

#### Scenario: CV lists completed assignment titles
- **WHEN** `completedAssignmentIds` contains an id that matches an authored assignment
- **THEN** the CV section renders that assignment's title

#### Scenario: CV lists submitted applications with status
- **WHEN** `applications` contains an entry with `companyName: 'Initech'` and `status: 'submitted'`
- **THEN** the CV section renders `'Initech'` and its `'submitted'` status

#### Scenario: An orphaned completed-assignment id is skipped
- **WHEN** `completedAssignmentIds` contains an id with no matching entry in the authored `assignments` content
- **THEN** the CV section renders no entry for that id and does not error

### Requirement: Skills shows the distinct concepts drawn from completed assignments
The system SHALL render, on the Skills section, the distinct set of `SqlConcept` values found in the `validation.requiredConcepts` of every assignment whose id is in the game store's `completedAssignmentIds`, with no duplicates even if multiple completed assignments share a concept.

#### Scenario: Skills aggregates concepts from completed assignments
- **WHEN** `completedAssignmentIds` includes an assignment whose `requiredConcepts` are `['join', 'group-by', 'aggregate']`
- **THEN** the Skills section renders `'join'`, `'group-by'` and `'aggregate'`

#### Scenario: A shared concept across multiple completed assignments renders once
- **WHEN** two completed assignments both require the `'join'` concept
- **THEN** the Skills section renders `'join'` only once

#### Scenario: No completed assignments yields an empty skills state
- **WHEN** `completedAssignmentIds` is empty
- **THEN** the Skills section renders no concepts and shows an empty-state message rather than an empty list with no explanation
