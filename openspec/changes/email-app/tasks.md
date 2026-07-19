## 1. Game State: email action field and read-state actions

- [x] 1.1 Add optional `action?: { label: string; destination: AppDestination }` to the `GameEmail` interface in `game/types/game.types.ts`
- [x] 1.2 Implement `markEmailRead(emailId)` and `markEmailUnread(emailId)` in `game/stores/game.store.ts`, mapping over `emails` and setting the matching entry's `read` field (no-op if no id matches)
- [x] 1.3 Unit test `markEmailRead`/`markEmailUnread`: sets the target email's `read` field, leaves other emails untouched, no-ops on an unknown id

## 2. Persistence: validate the new `action` field

- [x] 2.1 Add `appDestinationSchema` (a `z.discriminatedUnion('appId', ...)` covering all four `AppDestination` variants) colocated in `game/navigation/app-destination.ts`
- [x] 2.2 Add `action: appDestinationSchema`-backed optional field to `gameEmailSchema` in `persistence/save-game.schema.ts`
- [x] 2.3 Update `persistence/save-game.fixture.ts`'s `makeValidSave` to include an email with an `action`
- [x] 2.4 Unit test `appDestinationSchema`: accepts one valid instance of each `AppDestination` variant, rejects an unknown `appId` and a structurally-invalid variant (e.g. wrong field type)
- [x] 2.5 Unit test `gameEmailSchema`/`savedGameSchema`: accepts an email with a valid `action`, rejects one with a malformed `action.destination`

## 3. Email App: inbox and detail view

- [x] 3.1 Rewrite `apps/email/EmailApp.tsx`: read `emails` from `gameStore` via `useSelector`, read `selectedEmailId` from `emailStore`, render an inbox list (from/subject, read/unread indicator) and, when an email is selected, a detail view (from/subject/body) as internal subcomponents (`EmailListItem`, `EmailDetail`) in the same file
- [x] 3.2 Render an explicit empty-inbox state when `emails` is empty (no detail view)
- [x] 3.3 Wire inbox selection to call `selectEmail(id)` and, if the email is currently unread, `markEmailRead(id)`
- [x] 3.4 Add a "mark unread" control in the detail view calling `markEmailUnread(id)` for the currently selected email
- [x] 3.5 In the detail view, render the email's `action` (if present) as a `Button` that calls `navigateTo(action.destination)`; render nothing when `action` is absent
- [x] 3.6 Remove the now-unused `AppPlaceholder`/"Select first email" stub content from `EmailApp.tsx`
- [x] 3.7 Fix a real circular dependency surfaced by wiring `navigateTo` into `EmailApp` (`EmailApp → application-navigation → desktop.store → application-registry → EmailApp`, since the registry lazily re-imports every app): extract `canCloseByAppId` into `shell/application-registry.meta.ts` (no app imports) and have `desktop.store.ts`'s `closeApp` read from it instead of the full `applicationRegistry`; update `desktop.store.test.ts` to drop the now-unnecessary registry mock

## 4. Email App tests

- [x] 4.1 Component test: inbox renders all emails' from/subject
- [x] 4.2 Component test: empty inbox renders the empty state and no detail view
- [x] 4.3 Component test: selecting an unread email shows its detail and marks it read in the game store
- [x] 4.4 Component test: marking the open email unread updates the game store and the inbox's unread indicator
- [x] 4.5 Component test: an email with an `action` renders a button that calls `navigateTo` with the destination on click
- [x] 4.6 Component test: an email without an `action` renders no action button

## 5. Verification

- [x] 5.1 Run `pnpm check` (Biome + `tsc --noEmit` + fallow) and fix any findings
- [x] 5.2 Run `pnpm test` and confirm all unit/component tests pass
- [x] 5.3 Confirm the Email app mounts cleanly in a real browser (ran the existing Playwright e2e smoke test against the dev server rather than a manual click-through — it opens Email, switches via the taskbar, minimizes and closes it, all passing)

## 6. Dev tooling

- [x] 6.1 Add `game/dev-seed.ts` (`seedDevGameState`), gated on `import.meta.env.DEV`, seeding one `GameEmail` (with an `action` targeting the SQL Editor) whenever the game store's `emails` are empty after loading any save, so the inbox has something to click through in `pnpm dev`; wire it into `app/bootstrap.tsx` (runs after the save-load branch, not only in a no-save branch — an old, empty-inbox save must not permanently block it). Verified end-to-end with a throwaway headless-browser script, including the stale-save case: email renders, detail view shows its body, action button navigates to SQL Studio, no console errors.
