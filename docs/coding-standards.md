# Coding Standards

Conventions for this codebase, derived from `docs/architecture/frontend-architecture.md`. Follow these unless a change proposal explicitly revises them.

## Source layout

Follow the structure in architecture doc section 15: `app/`, `shell/`, `apps/<feature>/`, `game/`, `sql/`, `content/`, `persistence/`, `shared/`. New code goes where the architecture doc puts it — don't invent new top-level folders without updating the architecture doc first.

## State ownership

- One TanStack Store per concern: `shell/stores/desktop.store.ts`, `game/stores/game.store.ts`, one store per feature app (`apps/<feature>/<feature>.store.ts`).
- A store owns state only for its concern (see architecture doc section 13, "State Ownership" table). Don't reach into another feature's store — go through `navigateTo` / the Game Event Coordinator instead.
- Meaningful state lives in a store, not component state — components may unmount (inactive apps aren't kept mounted), so state that must survive belongs in a TanStack Store.
- Desktop state (what's open/active/notifications) and game state (progression/narrative) are separate stores. Never merge them.
- Components subscribe to stores with `useSelector` from `@tanstack/react-store` — never `useStore`, which is a deprecated alias of it. A Biome `noRestrictedImports` rule blocks the deprecated import (see [Lessons Learned](lessons-learned.md)).

## Cross-application communication

- Applications never import each other directly.
- Navigate via `navigateTo(destination: AppDestination)` — a typed discriminated union, not string routes or callbacks.
- Cross-cutting gameplay effects (job application → email, assignment email → SQL task, submission → progression) go through the Game Event Coordinator, not ad hoc calls between feature stores.

## The desktop shell

- Only one application is visible at a time — no window position/size/z-index state, ever.
- The shell resolves applications through `applicationRegistry`, never hard-coded imports of feature components.
- Shell components (`DesktopSurface`, `ApplicationHost`, `ApplicationFrame`, `DesktopTaskbar`, `NotificationCentre`) contain no feature-specific logic.

## SQL platform

- Feature code depends on the `SqlEngine` interface, never on DuckDB-Wasm directly.
- SQL execution happens through the Web Worker boundary via typed messages (see `sql/worker/worker-messages.ts`) — no synchronous DuckDB calls from the main thread.
- Submission correctness is validated by comparing query results (`compareQueryResults`), never by string-matching SQL. Structural/concept checks are optional and additive.
- Core lessons use portable SQL only (see architecture doc section 10.6) — no DuckDB-specific syntax unless explicitly labeled engine-specific.
- Challenge databases are ephemeral: reset → create schema → seed → restore only the player's draft. Never persist DuckDB runtime state or result tables.

## Persistence

- All persistence goes through the Persistence Gateway interface — no direct `localStorage` calls from feature code.
- `SavedGame` is versioned (`version: number`) from day one to support future migrations.
- Persist only serializable, meaningful state (see architecture doc section 14's persist/don't-persist lists). Don't persist worker state, query results, or transient UI state (loading/hover/menu-open).

## Content

- Authored content (jobs, emails, assignments, docs) is TypeScript or JSON modules under `content/`, validated with Zod at load time — never trust untyped content data past the boundary.

## Testing

- Unit/component tests: Vitest + React Testing Library, colocated or under the relevant module.
- E2E smoke coverage (Playwright) for cross-cutting flows (open app from icon → switch via taskbar → minimize → close).
- New store actions and state transitions get a unit test in the same change that introduces them.

## Reusable components

- Generic UI primitives (button, dialog, dropdown, tooltip, etc.): pull from shadcn/ui into `shared/components/`, then treat as owned code — edit freely, don't upstream-sync.
- Simulated-OS-specific chrome (desktop icons, taskbar, app frame, notification centre): hand-roll in `shell/components/`. shadcn/ui has no opinion on these — don't force-fit it.
- Before hand-rolling a generic primitive, check shadcn/ui has one first. Don't duplicate.

## Styling and animation

- Tailwind utility classes for styling — no separate CSS files/modules unless a case genuinely needs raw CSS (e.g. keyframes Tailwind can't express).
- Icons come from lucide-react and are sized with the `size` prop (`<Mail size={16} />`), never with Tailwind `h-*`/`w-*` classes or wrapper spans.
- Components with visual variants (variant/size/state) define their classes with tailwind-variants (`tv()`) — no hand-concatenated or conditionally template-stringed class lists.
- Motion for animation — desktop shell transitions (app open/minimize/close, notification enter/exit). Keep animation config colocated with the component it animates, not in a shared "animations" module.
- Feature apps don't invent their own animation approach — reuse shared motion variants/transitions from `shared/` where the same effect repeats (e.g. app-frame enter/exit).

## Code quality

- Biome is source of truth for lint + format. No ESLint, no Prettier alongside it.
- The quality gate is `pnpm check` (Biome + `tsc --noEmit` + fallow dead-code and duplication); run it before commit, and CI should fail on any of the three, not just warn.
- fallow failures mean dead code, duplication, or a dependency problem — fix the code, don't reach for ignore entries unless it's a genuine false positive (documented with an inline comment in `.fallowrc.jsonc`).
- Don't hand-tune formatting style in editors — let Biome format on save.

## Dependency versions

- Always add/upgrade to the latest stable release. Pin below latest only for a documented compatibility reason (inline `package.json` comment or an ADR in the architecture doc) — not as a default caution.

## Lessons learned

When a bug or rework reveals a missing rule, add it above (the relevant section) and log the entry in [Lessons Learned](lessons-learned.md) with a link back here. Check that doc when something feels like a repeat mistake.

## General

- TypeScript strict — no `any` at feature boundaries; validate external/untyped data (content, save-game, worker messages) with Zod at the boundary, then trust the type internally.
- Prefer typed unions (`AppId`, `AppDestination`) over string literals scattered through the codebase.
- Don't add abstractions ahead of the ADRs — e.g. no window-manager library, no multi-instance app support, no OS-level filesystem simulation. If a feature seems to need one, revisit the architecture doc and ADRs first, don't route around them locally.
