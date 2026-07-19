## Why

The Internet application is currently a stub (renders the active tab name only). Per the architecture doc (section 9.1) it's a simulated browser with fixed tabs — Job Search is the entry point to the entire game loop (browse jobs → apply → get a confirmation email → complete an assignment), and nothing behind that loop exists yet. Building it also forces the first real decision on `docs/content-authoring.md`, currently a placeholder ("fill in once the first real content... is written").

## What Changes

- Internet app renders two switchable tabs — Job Search and SQL Documentation — each with a list/detail layout, replacing the placeholder tab-name text. (Company Page stays unbuilt; `InternetView` already includes `'company'` for a future change, but no tab renders it yet.)
- Job Search lists authored job postings; selecting one shows its detail and an "Apply" action that records a `JobApplication` in the game store (status `'submitted'`), deduplicated per job.
- SQL Documentation lists authored documentation pages; selecting one shows its body.
- First real authored content ships under `content/`: `content/schemas/` (Zod schemas + inferred types for `Job` and `DocumentationPage`), `content/jobs/` and `content/documentation/` (small static, validated-at-load-time datasets) — establishing the convention `docs/content-authoring.md` currently defers.
- Game store gains `submitApplication({ jobId, companyName })`, a no-op if an application for that `jobId` already exists.

## Capabilities

### New Capabilities
- `internet-app`: tab switching (Job Search / SQL Documentation), job listing/detail/apply, documentation listing/detail, and the `Job`/`DocumentationPage` content shape (schema + first authored dataset).

### Modified Capabilities
- `game-state`: adds `submitApplication({ jobId, companyName })`, an action for recording a job application, deduplicated per `jobId`.

## Impact

- `src/apps/internet/` (InternetApp, internet.store, internet.types) — rewritten from stub to tabbed job-search/documentation UI.
- `src/content/schemas/`, `src/content/jobs/`, `src/content/documentation/` (new) — first authored content, Zod-validated at load time.
- `src/game/stores/game.store.ts` — `submitApplication`.
- `docs/content-authoring.md` — filled in with the decided folder/schema convention (no longer a placeholder).
- No changes to `local-persistence` (the persisted `JobApplication` shape is unchanged) or to `AppDestination`/navigation.
- Non-goals: the Game Event Coordinator that would auto-generate a confirmation email on application submit (architecture section 11, deferred to a later change — `submitApplication` only touches the game store); the SQL platform / DuckDB-Wasm engine; a Company tab; job search/filter/sort; multiple applications to the same job over time.
