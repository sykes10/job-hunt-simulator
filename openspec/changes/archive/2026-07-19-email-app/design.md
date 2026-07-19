## Context

The Email app is one of four stub feature apps from `desktop-shell-foundation`. It already has its own TanStack Store (`email.store.ts`, holding only `selectedEmailId`) and reads/writes nothing else. `GameEmail[]` already exists on the game store (`id`, `from`, `subject`, `body`, `read`) and is already persisted, but nothing renders it, marks it read, or acts on it. The architecture doc (9.2, 12.2) says Email owns inbox presentation, selection, read state and narrative actions, and that opening an assignment from an email goes through `navigateTo` — the same mechanism `NotificationCentre` already uses for its optional `action`.

## Goals / Non-Goals

**Goals:**
- Render a real inbox (list + detail) from `gameStore.state.emails`.
- Selecting an email marks it read; a control in the detail view can mark it unread again.
- Support an optional per-email narrative action (label + `AppDestination`) rendered as a button that calls `navigateTo`, mirroring `DesktopNotification.action`.
- Keep the new `action` field round-tripping through the save-game schema (validated, not just cast).

**Non-Goals:**
- Authored email content / `content/emails/` pipeline — content-authoring conventions aren't defined yet (see `docs/content-authoring.md`); this change only shapes the runtime model, it doesn't seed real narrative emails.
- The Game Event Coordinator (architecture section 11) that will generate emails from job applications/assignment submissions — a later, larger change.
- Unread badges on desktop icons/taskbar/notifications — explicitly a shell responsibility per 9.2, not Email's.
- Delete/archive, search, sorting, pagination — inbox renders `emails` in store order; no list-management features.

## Decisions

**Single-file component, two small internal subcomponents.** `EmailApp.tsx` keeps the list and detail rendering in one file (a local `EmailListItem` and `EmailDetail` function inside it), rather than splitting into an `apps/email/components/` subfolder. No other feature app has a components subfolder yet, and the inbox is small enough that a folder would be premature structure — split out later only if it grows past this.

**Read-state actions live on the game store, called directly by the Email app.** `markEmailRead`/`markEmailUnread` are game-store actions (same store, same pattern as `setActiveAssignment`), not routed through `navigateTo` or a coordinator. The "don't reach into another feature's store" rule in coding-standards is about *unrelated* feature stores (e.g. Email touching `sql-editor.store` directly) — the game store already owns `emails`, and Email driving its own read-state field on the store that owns it is exactly the ownership split the architecture doc describes (Email "owns ... read state" even though the data lives in the shared game store, the same way SQL Editor owns writes to `activeAssignmentId`).

**Selecting an email also marks it read, as one component-level effect.** `EmailApp` calls `selectEmail(id)` and, if the email is unread, `markEmailRead(id)` from the same click handler. This isn't a cross-cutting gameplay effect (no other feature reacts to it), so it doesn't need the Game Event Coordinator — it's local behavior of one app driving one field it owns.

**`AppDestination` gets a colocated Zod schema, not a duplicate one in `save-game.schema.ts`.** Add `appDestinationSchema` (a `z.discriminatedUnion('appId', ...)`) next to the `AppDestination` type in `game/navigation/app-destination.ts`, and import it into `save-game.schema.ts` for `gameEmailSchema.action`. Keeping the schema next to the type it mirrors (rather than re-declaring the union shape in the persistence file) limits drift to one file.

**`GameEmail.action` is optional and structurally identical to `DesktopNotification.action`.** Both become `{ label: string; destination: AppDestination }`. No shared type is extracted for a two-field shape repeated twice — introducing an abstraction for that would cost more than it saves.

## Risks / Trade-offs

- **Zod schema can drift from the `AppDestination` TypeScript union** (it's a hand-written mirror, not derived from the type or vice versa) → Mitigated by colocating both in `app-destination.ts` and adding a unit test that constructs one valid instance of every `AppDestination` variant and asserts `appDestinationSchema.safeParse` accepts it, plus one structurally-invalid case per variant that it rejects.
- **Marking read as a side effect of selection could surprise a future "peek without marking read" feature** → Acceptable for MVP; if needed later, split "select" from "mark read" behind an explicit control, no need to design for it now.
