## Why

The Email application is currently a stub (renders a title and one `selectedEmailId` field). Per the architecture doc (section 9.2) Email owns inbox presentation, email selection, read state and narrative actions — none of that exists yet, and it's the mechanism the game will use to hand the player job-application confirmations and SQL assignment prompts (section 12.2). Building it now turns the desktop shell scaffold into the first real, playable application.

## What Changes

- Email app renders an inbox (from the game store's `GameEmail[]`) and a detail view for the selected email, replacing the placeholder button.
- Selecting an email marks it read; the player can also mark an email back to unread from the detail view.
- An email may carry an optional narrative action (label + `AppDestination`); when present, the detail view renders a button that calls `navigateTo`, matching the existing `DesktopNotification.action` pattern.
- `GameEmail` gains an optional `action` field; the game store gains `markEmailRead` / `markEmailUnread` actions.
- The `SavedGame` Zod schema validates the new `action` field (adds an `AppDestination` schema) so a persisted email with an action round-trips and a corrupted one is rejected.

## Capabilities

### New Capabilities
- `email-app`: inbox list, email selection/detail view, read/unread state, and narrative-action buttons wired to `navigateTo`.

### Modified Capabilities
- `game-state`: `GameEmail` gains an optional `action` field; the game store gains `markEmailRead`/`markEmailUnread` actions for mutating email read state.
- `local-persistence`: the `gameEmailSchema` validates the new optional `action` field (added `AppDestination` Zod schema), so save/load and corrupted-save rejection cover it.

## Impact

- `src/apps/email/` (EmailApp, email.store, email.types) — rewritten from stub to real inbox/detail UI.
- `src/game/types/game.types.ts`, `src/game/stores/game.store.ts` — `GameEmail.action`, `markEmailRead`/`markEmailUnread`.
- `src/persistence/save-game.schema.ts`, `save-game.fixture.ts` — `AppDestination` Zod schema, updated fixture.
- `src/shell/application-registry.meta.ts` (new), `src/shell/application-registry.ts`, `src/shell/stores/desktop.store.ts` — extracted `canCloseByAppId` so the desktop store no longer statically imports the full app registry (which lazily references every feature app). Discovered during implementation: any app calling `navigateTo` transitively re-imports the registry, which lazily imports that same app back, a real circular-dependency (caught by the `fallow` quality gate) rather than a hypothetical one. No behavior change — same `canClose` values, same store API, same desktop-shell/application-registry spec requirements.
- No change to `navigateTo`'s signature or to other feature apps.
- `src/game/dev-seed.ts` (new), `src/app/bootstrap.tsx` — a dev-only (`import.meta.env.DEV`), no-saved-game-only seed of one `GameEmail` (with an action) so the inbox isn't empty when running `pnpm dev`. Never ships in a production build and never overwrites a real save.
- Non-goals: authored email content pipeline (`content/emails/`, deferred to a content-authoring change), the Game Event Coordinator that generates emails from gameplay events (section 11, deferred to the feature change that needs it), unread badges on desktop icons/taskbar (shell responsibility, not this change).
