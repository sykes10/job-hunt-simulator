## Why

The Profile application is currently a stub (renders a title, the active section name, and the career level). Per the architecture doc (section 9.3) it "presents the player's professional identity, career level, skills, experience and CV," reading progression state without computing it. It's the last of the four desktop apps (Internet, Email, SQL Editor already built) still unimplemented, and the game store already exposes everything it needs (`careerLevel`, `completedAssignmentIds`, `applications`).

## What Changes

- Profile app renders three switchable sections — Overview, CV, Skills — replacing the placeholder text, using the existing `ProfileSection` type and `profileStore.activeSection`.
- Overview shows the player's career level and summary counts (completed assignments, submitted applications).
- CV shows work history: completed assignments (titles looked up from `content/assignments`) and submitted job applications with their status.
- Skills shows the distinct set of SQL concepts (`join`, `group-by`, etc.) drawn from the `requiredConcepts` of completed assignments — a presentational derivation from existing content and progression data, not a new progression rule.
- No game store or content schema changes; Profile only reads `careerLevel`, `completedAssignmentIds`, `applications` (game store) and `assignments` (existing content).

## Capabilities

### New Capabilities
- `profile-app`: section switching (Overview / CV / Skills), career-level and progress summary, completed-assignment and application history, and skills derived from completed assignments' required concepts.

### Modified Capabilities
(none — no requirement changes to `game-state` or other existing specs)

## Impact

- `src/apps/profile/` (ProfileApp, profile.store, profile.types) — rewritten from stub to real sectioned UI.
- No changes to `src/game/`, `src/content/`, or `src/persistence/`.
- Non-goals: CV export/print, editable skills or experience, a fourth "Company" style section, the Game Event Coordinator updating Profile on career progression (architecture section 11 — deferred; Profile just reads current state whenever it renders).
