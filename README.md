# job-hunt-simulator

SQL Career Game — browser-based simulated desktop where player job-hunts, solves SQL take-home assignments, progresses through career levels.

## Status

Desktop shell foundation implemented (`openspec/changes/desktop-shell-foundation`): desktop shell, app registry with four stub apps, desktop/game stores, typed navigation, local persistence. Feature apps (Internet, Email, Profile, SQL Editor) and the SQL platform land in follow-on changes.

## Docs

- [Tech Stack](docs/tech-stack.md) — libraries, versions, why each chosen
- [Coding Standards](docs/coding-standards.md) — conventions for this codebase
- [Design](docs/design.md) — visual style guide (placeholder)
- [Content Authoring](docs/content-authoring.md) — jobs/emails/assignments/docs conventions (placeholder)
- [Lessons Learned](docs/lessons-learned.md) — mistakes made and the rule each one produced
- [Frontend Architecture](docs/architecture/frontend-architecture.md) — C4 diagrams, ADRs, component boundaries
- `openspec/` — active/archived change proposals and specs (OpenSpec workflow)

## Quick facts

- React 19 + TypeScript + Vite, client-side only, no backend
- TanStack Store for state (desktop store, game store, per-app feature stores)
- DuckDB-Wasm in a Web Worker for SQL execution
- Monaco Editor for the SQL Editor app
- Zod for schema validation (content, save-game)
- Tailwind CSS for styling, Motion (Framer Motion) for animation, lucide-react for icons
- shadcn/ui for reusable UI primitives (copied in, owned, editable — not a dependency)
- Vitest + React Testing Library for unit/component tests, Playwright for e2e
- pnpm as package manager, Biome for lint + format

## Getting started

```bash
pnpm install
pnpm dev
pnpm test
pnpm test:e2e
```
