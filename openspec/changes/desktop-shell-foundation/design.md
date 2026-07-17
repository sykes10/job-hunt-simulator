## Context

This is a greenfield project. `docs/architecture/frontend-architecture.md` already fixes the C4-level architecture and 17 ADRs. This change scaffolds the project and builds the desktop shell layer (shell + navigation + stores + persistence) that every feature application and the SQL platform will depend on. There is no existing code to migrate; the risk here is architectural drift from the already-decided doc, not requirements ambiguity.

## Goals / Non-Goals

**Goals:**
- Stand up the Vite/React/TypeScript project with the exact source layout from section 15 of the architecture doc.
- Deliver a working desktop shell (icons, host, frame, taskbar, notifications) driven entirely by the application registry and desktop store.
- Deliver the desktop store, game store (minimal shape), navigation service and persistence gateway as independently testable units.
- Provide stub components for all four applications so the shell can be exercised end-to-end before any feature application is built.
- Establish the test tooling (Vitest, RTL, Playwright) and one smoke E2E test covering open/switch/minimize/close.

**Non-Goals:**
- Implementing Internet, Email, Profile or SQL Editor feature behavior.
- Implementing the SQL Platform (DuckDB-Wasm worker, SqlEngine, Challenge Runner) — ADR-012–017, deferred.
- Implementing the Game Event Coordinator's actual event wiring — only the game store shape is needed here.
- Authored content beyond fixtures needed to smoke-test navigation (e.g., one fixture email, one fixture job).

## Decisions

**Stub applications instead of empty registry slots.** Each of the four applications gets a minimal component (renders its title plus one piece of feature-store state — e.g. the Email stub renders and can set a `selectedEmailId`) rather than leaving `component` unset. The one store field per stub exists so close/reopen state retention and `navigateTo` destination handling are testable against real stores. Alternative considered: mock the registry in shell tests only. Rejected because the architecture doc's ADR-003 treats the registry as fixed and real; stubs let the Playwright smoke test exercise the actual registered lazy-loaded components, catching wiring bugs (lazy-load, Suspense, frame metadata) that a mocked registry would hide.

**TanStack Store instead of Zustand.** The architecture doc and tech stack originally named Zustand; this change adopts TanStack Store per the project preference for TanStack libraries. The stores here are small (plain state + a handful of actions), which TanStack Store handles well, and greenfield is the cheapest moment to adopt it. Trade-off accepted: pre-1.0 API (it powers TanStack Router/Form internally) and no `persist`/devtools middleware — persistence is hand-rolled behind the gateway anyway. `docs/tech-stack.md` and the architecture doc are updated together with this change.

**One store per concern, no combined store.** Desktop store and game store are separate stores (per ADR-005), and each feature application gets its own store file even as a stub, matching section 15's `apps/<name>/<name>.store.ts` layout. Alternative: a single root store with slices. Rejected — the architecture doc explicitly calls out desktop/game separation as a principle (2.4), and per-feature stores keep future application changes additive rather than requiring edits to a shared root store.

**Persistence gateway wraps localStorage behind an interface now, even though only one backend exists.** Alternative: call `localStorage` directly from stores. Rejected per section 3.3 and ADR: the doc explicitly requires the persistence interface to allow a later IndexedDB migration without touching call sites.

**Zod validates SavedGame on load, not on every store mutation.** Validation cost is paid once at boot; in-memory store updates are trusted internal state. This matches the project's guidance to validate only at system boundaries — the boundary here is deserializing untrusted `localStorage` content.

**Navigation service routes each destination field to its owning store, then calls `openApp`.** Ownership follows the architecture doc's section 13 table: `assignmentId` is applied via the game store's `setActiveAssignment` (the game store is the single source of truth for the current assignment — the SQL Editor store does not duplicate it), while UI-level fields (`view`/`resourceId` → internet store, `emailId` → email store, `section` → profile store) are applied to the respective feature stores. `navigateTo` therefore imports the game store and the feature stores; this is the one place cross-application coupling is intentional and centralized (ADR-006) — feature applications themselves stay import-free of each other. This supersedes the §12.2 sequence diagram's `SqlState.selectAssignment` step, which the architecture doc update corrects.

**`canClose` is enforced in the desktop store, not only in the frame chrome.** `closeApp` is a no-op for an application whose registry definition has `canClose: false`; the frame additionally hides the close control. Chrome-only enforcement would leave programmatic closes (notifications, future coordinator events) unguarded. All four current registry entries are closable, so the guard is unit-tested against a mocked registry definition.

**Saves are debounced with TanStack Pacer; save failures never throw.** Store subscriptions funnel through one debounced save so bursts of state changes collapse into a single `localStorage` write. A failed write (quota, private browsing) is caught and logged — losing a save beats crashing the shell. Pacer is beta; the exposure is one call site behind the gateway, and a hand-rolled debounce is the trivial fallback if its API shifts.

**Persistence scope for this change is the `game` and `desktop` slices only.** The `SavedGame.applications` slice ships as a versioned empty placeholder that future feature-application changes extend (SQL drafts, Internet tab, email read state land with those changes). This keeps every persisted field one that actually exists in this change.

**Test tooling scope for this change:** unit tests for both stores and the navigation service, RTL component tests for the shell components, and exactly one Playwright smoke test (open → switch → minimize → close) rather than full E2E coverage, since feature application behavior doesn't exist yet to test end-to-end.

## Risks / Trade-offs

- **Stub components may not reflect real application component shape** → mitigated by giving each stub the same file layout (`XApp.tsx`, `x.store.ts`, `x.types.ts`) the real application will use, so follow-on changes replace internals rather than restructuring files.
- **Persistence schema may need a breaking shape change once real feature applications land** → mitigated by the `version` field in `SavedGame`; migrations are a follow-on concern, not blocking this change.
- **Navigation service central coupling point could become a bottleneck as more destinations are added** → acceptable at four applications; revisit if the union grows significantly.
- **TanStack Store (pre-1.0) and Pacer (beta) APIs may change** → exposure is contained: stores are small wrappers we own, and Pacer sits behind the persistence gateway with a trivial hand-rolled fallback.

## Migration Plan

Not applicable — greenfield change, no existing deployment to migrate. Implementation proceeds directly per tasks.md; no rollback strategy needed beyond reverting the change's commits.

## Open Questions

None — ADR-001 through ADR-011 (desktop shell, registry, navigation, state separation, React/Vite choice) are treated as settled per the architecture doc and are not re-opened here.
