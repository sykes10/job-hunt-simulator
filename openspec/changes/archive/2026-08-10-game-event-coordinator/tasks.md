## 1. Game store actions

- [x] 1.1 Add `addEmail(email: GameEmail)` to `game.store.ts`.
- [x] 1.2 Add `updateApplicationStatus(jobId: string, status: JobApplicationStatus)` to `game.store.ts`, no-op on no match.
- [x] 1.3 Add `advanceCareerLevel()` to `game.store.ts`, stepping through `careerLevels`, capped at `'senior'`.
- [x] 1.4 Unit tests for all three actions in `game.store.test.ts`, including the no-op/cap cases.

## 2. Content: job → assignment linkage

- [x] 2.1 Add optional `assignmentId: z.string().optional()` to `job.schema.ts`.
- [x] 2.2 Set `assignmentId: 'assign-1'` on `job-initech-junior-analyst` in `jobs.ts`.

## 3. Game Event Coordinator

- [x] 3.1 Create `game/events/game-events.ts` with the `GameEvent` union (`'job-applied'`, `'assignment-submitted'`).
- [x] 3.2 Create `game/events/game-event-coordinator.ts` with `dispatchGameEvent`, importing `jobs` from `content/jobs`.
- [x] 3.3 Implement the `'job-applied'` handler: `submitApplication`, then when the job has `assignmentId`, build and `addEmail` a confirmation email with an `Open assignment` action, then push a matching `DesktopNotification` via `desktopStore.pushNotification`.
- [x] 3.4 Implement the `'assignment-submitted'` handler: `completeAssignment`, then find the job (if any) whose `assignmentId` matches, and when found call `updateApplicationStatus(job.id, 'offer')`, `advanceCareerLevel()`, build and `addEmail` an outcome email, then push a matching `DesktopNotification`.
- [x] 3.5 Unit tests for `dispatchGameEvent` covering: job-applied with an assignment (application + email + notification), job-applied without one (application only), assignment-submitted mapped to a job (completion + offer + career advance + email + notification), assignment-submitted with no mapped job (completion only).

## 4. Wire feature apps to the coordinator

- [x] 4.1 `InternetApp`'s Apply button: replace the direct `submitApplication` call with `dispatchGameEvent({ type: 'job-applied', jobId: job.id })`.
- [x] 4.2 `SqlEditorApp`'s correct-submission branch: replace the direct `completeAssignment` call with `dispatchGameEvent({ type: 'assignment-submitted', assignmentId: challenge.id })`.
- [x] 4.3 Update `InternetApp.test.tsx` / `SqlEditorApp.test.tsx` assertions that referenced the old direct calls, and add a case exercising the new email/notification side effect for the Initech job.

## 5. Verification

- [x] 5.1 Run `pnpm test` and `pnpm check`.
- [x] 5.2 Verify the full loop in the browser via `pnpm dev`: apply to the Initech job → confirmation email + notification appear → open the assignment from the email → submit the correct query → career level and application status update, outcome email + notification appear.
- [x] 5.3 Sync `openspec/specs/{game-event-coordinator,game-state,internet-app,sql-editor-app}/spec.md` from the change's delta specs and archive the change.
