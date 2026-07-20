# Tech Stack

Client-side only. No backend, no server-rendered pages. Everything runs in-browser.

## Versioning policy

Always install the latest stable version of a dependency when adding or upgrading it, unless a specific version is required for compatibility (documented inline in `package.json` with a comment, or as an ADR here). Don't pin below latest out of caution by default.

## Core

| Layer | Choice | Why |
|---|---|---|
| UI framework | React 19 | Needed for Monaco Editor integration; ecosystem fit; portfolio value (ADR-010) |
| Language | TypeScript | Type safety across stores, content schemas, SQL engine boundary |
| Build tool | Vite | Client-only app, no SSR/server components needed (ADR-010) |
| State | TanStack Store | One store per concern (desktop, game, per-app feature stores) — no single global store (ADR-007). Chosen over Zustand for TanStack-ecosystem consistency; pre-1.0, but powers TanStack Router/Form internally. Persistence is hand-rolled behind the gateway, so Zustand's `persist` middleware isn't missed |
| Timing utilities | TanStack Pacer | Debounced save-game writes behind the persistence gateway. Beta; exposure limited to one call site with a trivial hand-rolled fallback |
| Validation | Zod | Runtime validation of authored content and save-game schema at load time |
| Styling | Tailwind CSS | Utility-first, colocated with components, no separate CSS-architecture decision needed per app |
| Animation | Motion (Framer Motion) | Declarative animation for desktop shell transitions (open/minimize/close, notifications) |
| Reusable UI primitives | shadcn/ui, or hand-rolled | shadcn/ui components are copied into `shared/components/` and owned/edited like our own code — not an npm dependency. Use it for generic primitives (button, dialog, dropdown); hand-roll anything simulated-OS-specific (desktop icons, taskbar, app frame chrome) |
| Icons | lucide-react | Consistent icon set; sized via the `size` prop, not Tailwind width/height classes |
| Component class variants | tailwind-variants | `tv()` for variantful components (e.g. Button variant/size) instead of hand-concatenated class strings |

## SQL platform

| Piece | Choice | Why |
|---|---|---|
| SQL engine | DuckDB-Wasm `^1.32.0` | Handles analytical SQL (joins, aggregation, CTEs, window functions) fully in-browser (ADR-012). Pinned to the last version tagged as a stable (non-`-dev`) release on npm — the package's own `latest` dist-tag currently points to a `-dev` prerelease, which the versioning policy above treats as "not latest stable" |
| Execution boundary | Web Worker | Keeps SQL init/execution off the main thread so Monaco and desktop UI stay responsive (ADR-013) |
| Engine abstraction | `SqlEngine` interface | Rest of app depends on the interface, not DuckDB directly — PGlite swap-in stays possible (ADR-014) |
| Code editor | Monaco Editor | SQL authoring experience; confined to the SQL Editor app only (ADR-011) |

Rejected: SQLite-Wasm (dialect/typing too permissive for teaching portable SQL).
Deferred alternative: PGlite, if authentic PostgreSQL behavior becomes a learning objective.

## Persistence

| Piece | Choice | Why |
|---|---|---|
| MVP storage | `localStorage` | Simple, synchronous, sufficient for save-game size |
| Migration path | IndexedDB behind the same adapter | Swap-in without touching call sites, if storage needs grow |

DuckDB runtime state is never persisted — challenge databases are recreated deterministically on load (ADR-015).

## Testing

| Layer | Choice |
|---|---|
| Unit / component | Vitest + React Testing Library |
| End-to-end | Playwright |

## Code quality

| Piece | Choice | Why |
|---|---|---|
| Package manager | pnpm | Faster installs, strict node_modules, content-addressed store |
| Lint + format | Biome | Single tool/config for lint and format, replaces ESLint+Prettier, fast |
| Codebase intelligence | fallow | One Rust-native binary for dead code (unused files/exports/dependencies) and copy-paste duplication; `pnpm fallow` runs both as part of the `pnpm check` gate alongside Biome and tsc. Config in `.fallowrc.jsonc`. Replaced knip + jscpd |

Rejected: oxlint (oxc) — lint-only, formatter (oxfmt) not mature enough yet; would still need Prettier alongside.

## TanStack usage

Prefer TanStack libraries when they fit the need. In use now: Store (state), Pacer (debounce). Planned for later changes: Query (worker-backed SQL execution and content loading), Table + Virtual (SQL result grid, job listings), Form (job application and profile forms).

Rejected: TanStack Router — the desktop is its own navigation system by design (typed `AppDestination`, no URLs, ADR-006); a URL router would fight the architecture.

## Explicitly out of scope

- No backend/API server — all game content ships as static TypeScript/JSON with the frontend.
- No OS/window-manager library — single active application, no drag/resize/overlap (ADR-002, ADR-007).

See [Frontend Architecture](architecture/frontend-architecture.md) for full ADR list and C4 diagrams.
