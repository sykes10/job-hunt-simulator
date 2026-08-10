## Why

All four desktop apps (Internet, Email, Profile, SQL Editor) and the SQL platform now exist, but they're functionally disconnected: applying to a job records an application and nothing else; completing a SQL assignment marks it complete and nothing else. Career level never changes, applications stay `'submitted'` forever, and no email or notification is ever generated during play (only a dev-only seed email exists). Architecture doc section 11, the Game Event Coordinator, is the piece every prior change (Email, Internet, SQL Editor, Profile) explicitly deferred as "a later change" — without it there's no real gameplay loop, just four independent screens.

## What Changes

- New `game/events/game-events.ts` (`GameEvent` union) and `game/events/game-event-coordinator.ts` (`dispatchGameEvent`), per the architecture doc's prescribed source layout (section 15).
- Applying to a job dispatches a `'job-applied'` event: the coordinator records the application (as today) and, when the job has an associated assignment, generates a confirmation email with an action to open it, and creates a desktop notification for that email.
- Correctly submitting a SQL assignment dispatches an `'assignment-submitted'` event: the coordinator completes the assignment (as today) and, when the assignment maps to a job application, advances that application's status to `'offer'`, advances the player's career level, and generates an outcome email + notification.
- `Job` content gains an optional `assignmentId` field linking a job posting to the assignment it hires for; only `job-initech-junior-analyst` is wired to `assign-1` for now (the only assignment currently authored).
- Game store gains `addEmail`, `updateApplicationStatus`, and `advanceCareerLevel` actions.
- `InternetApp`'s Apply button and `SqlEditorApp`'s correct-submission path call `dispatchGameEvent` instead of calling `submitApplication`/`completeAssignment` directly — the coordinator owns cross-cutting effects, feature apps no longer reach past their own concern for narrative side effects.

## Capabilities

### New Capabilities
- `game-event-coordinator`: the `GameEvent` type, `dispatchGameEvent`, and the two event handlers (job application → confirmation email + notification; correct assignment submission → application offer + career advancement + outcome email + notification).

### Modified Capabilities
- `game-state`: adds `addEmail`, `updateApplicationStatus`, `advanceCareerLevel` actions.
- `internet-app`: `Job` content gains an optional `assignmentId`; the Apply action dispatches the `job-applied` event instead of calling `submitApplication` directly (same resulting application record, plus the new email/notification side effect when the job has an assignment).
- `sql-editor-app`: a correct submission dispatches the `assignment-submitted` event instead of calling `completeAssignment` directly (same resulting completion, plus the new application/career/email/notification side effects when the assignment maps to a job).

## Impact

- `src/game/events/` (new) — `game-events.ts`, `game-event-coordinator.ts`.
- `src/game/stores/game.store.ts` — `addEmail`, `updateApplicationStatus`, `advanceCareerLevel`.
- `src/content/schemas/job.schema.ts`, `src/content/jobs/jobs.ts` — optional `assignmentId`, wired for `job-initech-junior-analyst`.
- `src/apps/internet/InternetApp.tsx`, `src/apps/sql-editor/SqlEditorApp.tsx` — call `dispatchGameEvent` instead of the game store actions directly.
- No change to `local-persistence` (`GameEmail`/`JobApplication` shapes are unchanged; `careerLevel`/`applications`/`emails` were already persisted fields).
- Non-goals: an `'interview'` stage between `'submitted'` and `'offer'` (submission goes straight to offer for now — modeling a multi-stage pipeline is deferred until it matters for more than one job); rejection/failure narrative effects (incorrect submissions already get local feedback in the SQL Editor; no cross-cutting effect is defined for them yet); wiring `assignmentId` for the other two authored jobs (no assignment content exists for them yet — a content-authoring change, not this one); per-job career-level targets (career level always advances one step in the existing `unemployed → junior → mid-level → senior` sequence, capped at `'senior'`); email content authored as reusable templates under `content/emails/` (the coordinator inlines its two email bodies directly, matching how the dev-seed's single email is inline today — extracting templates is worth doing once there's more than a couple).
