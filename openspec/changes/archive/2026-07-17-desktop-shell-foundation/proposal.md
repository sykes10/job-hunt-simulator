## Why

The project currently has only an architecture document (`docs/architecture/frontend-architecture.md`) and no code. Every feature application (Internet, Email, Profile, SQL Editor) and the SQL platform depend on a working desktop shell: application registration, single-active-application navigation, a taskbar, notifications, and a clean separation between desktop state and game state. Building this foundation first, per ADR-001 through ADR-011, lets each feature application land independently afterward without re-litigating shell mechanics.

## What Changes

- Scaffold the React + TypeScript + Vite project with the source structure defined in the architecture doc (`app/`, `shell/`, `apps/`, `game/`, `sql/`, `content/`, `persistence/`, `shared/`), including Tailwind CSS for styling and Biome for lint/format.
- Implement the Desktop Shell: `DesktopSurface`, `DesktopIcons`, `ApplicationHost`, `ApplicationFrame`, `DesktopTaskbar`, `NotificationCentre`.
- Implement the Application Registry (`AppId`, `DesktopAppDefinition`, `applicationRegistry`) with four registered app slots (`internet`, `email`, `profile`, `sql-editor`), each initially backed by a placeholder/stub component.
- Implement the Desktop Store (TanStack Store): open/activate/minimize/close application (close guarded by the registry's `canClose`), push/dismiss notification.
- Implement the Application Navigation Service: `AppDestination` union and `navigateTo`.
- Implement the Game Store (TanStack Store) with the minimal `GameState` shape (`careerLevel`, `activeAssignmentId`, `completedAssignmentIds`, `applications`, `emails`), including definitions for the `CareerLevel`, `JobApplication` and `GameEmail` types and a typed fresh-game initial state — no progression logic yet, just state ownership.
- Implement the Persistence Gateway with a `localStorage` adapter and a versioned `SavedGame` schema (Zod), persisting the desktop + game slices per section 14 of the architecture doc; saves are debounced via TanStack Pacer, and the per-application slice ships as a versioned placeholder for future changes to extend.
- Set up Vitest + React Testing Library for unit/component tests and Playwright for one smoke end-to-end test (open an app from an icon, switch via taskbar, minimize, close).

Out of scope for this change (deferred to follow-on changes):
- Internet, Email, Profile, and SQL Editor application internals (they land as stub components here).
- The SQL Platform (DuckDB-Wasm worker, `SqlEngine`, Challenge Runner, Result Validator) — ADR-012 through ADR-017.
- The Game Event Coordinator's actual event-to-effect wiring (job application -> email, assignment email -> SQL task, etc.).
- Authored game content (jobs, emails, assignments, documentation) beyond placeholder fixtures needed to exercise the shell.
- Shell animations (Motion) — deferred until there is real application content to animate.

## Capabilities

### New Capabilities
- `desktop-shell`: Simulated desktop surface, icons, single-active application host/frame, taskbar, and notification centre (ADR-001, ADR-002, ADR-007, ADR-008).
- `application-registry`: Typed registration of the four desktop applications, resolved by the shell instead of hard-coded imports (ADR-003).
- `desktop-state`: TanStack Store-backed desktop store (active/opened apps, notifications) kept separate from game state (ADR-005, ADR-008).
- `application-navigation`: Typed cross-application navigation via `AppDestination` and `navigateTo`, replacing direct application imports (ADR-006).
- `game-state`: Minimal TanStack Store-backed game store holding career/progression/application/email state, with no progression rules yet.
- `local-persistence`: `localStorage`-backed save/restore of desktop and game state behind a persistence gateway interface, versioned for future migration (per section 14; supports later move to IndexedDB).

### Modified Capabilities
(none — this is the first change in the project)

## Impact

- **New code**: entire `src/` tree scaffold, Vite/TypeScript/Vitest/Playwright config, `package.json`.
- **Dependencies added**: React 19, TanStack Store, TanStack Pacer, Zod, Tailwind CSS; dev dependencies: Vitest, React Testing Library, Playwright, Biome. (Monaco Editor and DuckDB-Wasm are deferred to the SQL Platform change; Motion is deferred until shell animations land.)
- **Docs updated**: `docs/tech-stack.md` and the architecture doc are revised alongside this change (Zustand → TanStack Store, `DesktopShell` → `DesktopSurface` naming, assignment-ownership fix in §12.2).
- **No existing systems affected** — greenfield change.
