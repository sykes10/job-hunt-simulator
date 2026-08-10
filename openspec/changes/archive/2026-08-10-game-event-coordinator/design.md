## Context

Architecture doc section 11 describes the coordinator as translating "gameplay events into feature state and desktop effects," and section 15's suggested source structure gives it two files: `game/events/game-events.ts` and `game/events/game-event-coordinator.ts`. Two direct-call actions already exist and do part of the job: `submitApplication` (called from `InternetApp`) and `completeAssignment` (called from `SqlEditorApp`). Neither has any cross-cutting effect today — no email, no notification, no career progression, no application-status change. This change adds the coordinator layer above those two actions and gives feature apps an event to dispatch instead of calling the store action straight through.

## Goals / Non-Goals

**Goals:**
- Applying to a job that has an associated assignment produces a confirmation email (with an action to open the assignment) and a desktop notification.
- Correctly completing an assignment that maps to a job application advances that application to `'offer'`, advances career level one step, and produces an outcome email + notification.
- `InternetApp` and `SqlEditorApp` stop calling `submitApplication`/`completeAssignment` directly for these two events; they dispatch through the coordinator instead.

**Non-Goals:**
- Interview stage, rejection narrative effects, multiple simultaneous applications progressing independently, per-job career-level targets, reusable email content templates. See proposal's Non-goals for the full list and rationale.
- Any UI change to Internet/SQL Editor beyond swapping which function they call — no new buttons, no new visible state.
- Retroactively wiring the other two authored jobs to assignments — no assignment content exists for them.

## Decisions

**Explicit dispatch, not store-diffing.** The coordinator exposes `dispatchGameEvent(event: GameEvent)`, called directly from `InternetApp`'s Apply handler and `SqlEditorApp`'s correct-submission branch — not a `gameStore.subscribe()` callback that diffs before/after state to infer "an application was added." Diffing is fragile here: it would need to distinguish a real new application from `initializeGameState` restoring a save (which also "adds" applications, but shouldn't re-fire a confirmation email), and array-reference-equality bugs are an easy way to double-fire or silently miss events. Explicit dispatch has a single, obvious call site per event and needs no guard against replay-on-load.

**The coordinator depends on `content/`; the game store still doesn't.** `game/stores/game.store.ts` stays decoupled from `content/` (an existing decision from the internet-app change, unchanged). The coordinator is a different layer — its whole job is translating a narrative event into store effects using authored content (job → assignment mapping, email copy), so it's the one place in `game/` allowed to import from `content/jobs` and `content/assignments`. This mirrors how `InternetApp` and `ProfileApp` (application code, not the store) already import content directly.

**`GameEvent` carries ids, not full objects.** `{ type: 'job-applied'; jobId: string }` and `{ type: 'assignment-submitted'; assignmentId: string }` — the coordinator looks up the `Job`/`SqlChallenge` itself from content rather than the caller passing `companyName` or other denormalized fields. `InternetApp` already has the full `Job` at the Apply call site and could pass more, but keeping the event payload to just the id keeps the event type stable if the coordinator needs other job fields later, and matches `AppDestination`'s existing "small typed payload" shape.

**`assignment-submitted` is dispatched only on a correct result.** `SqlEditorApp` already branches on `outcome.correct` to decide whether to call `completeAssignment`; that branch now dispatches the event instead, unchanged otherwise. An incorrect submission has no cross-cutting effect to coordinate (the SQL Editor already shows local failure feedback), so there's no `correct: boolean` field on the event — the event's existence *is* the "correct" signal, avoiding a dead branch in the coordinator.

**Career advancement is a flat, content-agnostic step.** `advanceCareerLevel()` moves `careerLevel` to the next entry in the existing `careerLevels` tuple (`unemployed → junior → mid-level → senior`), capping at `'senior'` (a no-op past it) — it doesn't know or care which job triggered it. This is a deliberate simplification (see proposal non-goals): with only one job wired to an assignment, a per-job career-level target would be unobservable from any test or play session right now. When a second leveled job exists, this action is the first thing to revisit.

**Job → assignment linkage is a plain optional field, not a separate mapping table.** `Job.assignmentId?: string` on the existing schema, resolved by the coordinator with a simple `.find()` in both directions (job → assignment for the confirmation email, assignment → job for the offer). No new content file, no join table — consistent with how small this content set is today.

**New game-state actions follow existing no-op-on-no-match conventions.** `updateApplicationStatus(jobId, status)` no-ops if no application has that `jobId` (same shape as `markEmailRead`/`markEmailUnread` on a missing id). `addEmail(email)` simply appends — no dedup needed since the coordinator always constructs a fresh id per dispatch (`` `email-offer-${jobId}` `` etc., deterministic and naturally unique per job).

## Risks / Trade-offs

- **Deterministic email ids (`` `email-confirm-${jobId}` ``, `` `email-offer-${jobId}` ``) mean re-dispatching the same event twice would produce a duplicate-id email**, since `addEmail` doesn't dedup. Not reachable today — `submitApplication` and `completeAssignment` are already idempotent and the UI only lets you apply/submit once per job/assignment (Apply disappears once applied; re-submitting a completed assignment just re-completes, an existing no-op) — but if a future change allows re-applying or resubmitting, `addEmail` will need a dedup rule at that point.
- **The coordinator importing `content/` is a one-directional exception to "game store stays decoupled from content."** Worth calling out explicitly (as this doc does) so a future reader doesn't assume the whole `game/` tree avoids `content/` — only `game/stores/` does.
