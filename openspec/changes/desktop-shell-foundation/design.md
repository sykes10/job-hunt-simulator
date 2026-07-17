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

**Stub applications instead of empty registry slots.** Each of the four applications gets a minimal component (renders its title, reads its slice of the game/feature store) rather than leaving `component` unset. Alternative considered: mock the registry in shell tests only. Rejected because the architecture doc's ADR-003 treats the registry as fixed and real; stubs let the Playwright smoke test exercise the actual registered lazy-loaded components, catching wiring bugs (lazy-load, Suspense, frame metadata) that a mocked registry would hide.

**One Zustand store per concern, no combined store.** Desktop store and game store are separate stores (per ADR-005), and each feature application gets its own store file even as a stub, matching section 15's `apps/<name>/<name>.store.ts` layout. Alternative: a single root store with slices. Rejected — the architecture doc explicitly calls out desktop/game separation as a principle (2.4), and per-feature stores keep future application changes additive rather than requiring edits to a shared root store.

**Persistence gateway wraps localStorage behind an interface now, even though only one backend exists.** Alternative: call `localStorage` directly from stores. Rejected per section 3.3 and ADR: the doc explicitly requires the persistence interface to allow a later IndexedDB migration without touching call sites.

**Zod validates SavedGame on load, not on every store mutation.** Validation cost is paid once at boot; in-memory store updates are trusted internal state. This matches the project's guidance to validate only at system boundaries — the boundary here is deserializing untrusted `localStorage` content.

**Navigation service mutates the target feature store directly, then calls `openApp`.** `navigateTo` needs to know each `AppDestination` variant's target store, so it imports all four feature stores. This is the one place cross-application coupling is intentional and centralized (ADR-006) — feature applications themselves stay import-free of each other.

**Test tooling scope for this change:** unit tests for both stores and the navigation service, RTL component tests for the shell components, and exactly one Playwright smoke test (open → switch → minimize → close) rather than full E2E coverage, since feature application behavior doesn't exist yet to test end-to-end.

## Risks / Trade-offs

- **Stub components may not reflect real application component shape** → mitigated by giving each stub the same file layout (`XApp.tsx`, `x.store.ts`, `x.types.ts`) the real application will use, so follow-on changes replace internals rather than restructuring files.
- **Persistence schema may need a breaking shape change once real feature applications land** → mitigated by the `version` field in `SavedGame`; migrations are a follow-on concern, not blocking this change.
- **Navigation service central coupling point could become a bottleneck as more destinations are added** → acceptable at four applications; revisit if the union grows significantly.

## Migration Plan

Not applicable — greenfield change, no existing deployment to migrate. Implementation proceeds directly per tasks.md; no rollback strategy needed beyond reverting the change's commits.

## Open Questions

None — ADR-001 through ADR-011 (desktop shell, registry, navigation, state separation, React/Vite choice) are treated as settled per the architecture doc and are not re-opened here.
