# Content Authoring

Convention for authored game content (jobs, emails, SQL assignments, documentation) under `content/`, established with the first real content (`content/jobs/`, `content/documentation/`) in the `internet-app` change.

## Convention

- **Schemas live in `content/schemas/`**, one file per content type: `<type>.schema.ts` exports a Zod schema (`<type>Schema`) and its inferred type (`export type X = z.infer<typeof xSchema>`). Example: `content/schemas/job.schema.ts` → `jobSchema`, `Job`.
- **Datasets live in `content/<type>/`**, e.g. `content/jobs/jobs.ts`, `content/documentation/pages.ts`. Each dataset module exports a plain array (`export const jobs: Job[] = ...`) built from a static, hand-authored literal.
- **Validated at module load, not lazily.** Each dataset calls `<type>Schema.array().parse(...)` directly on the literal it exports, so an authoring mistake (missing field, wrong type) throws immediately when the module is imported — at dev-server startup or build time, whichever imports it first — rather than surfacing as a rendering bug later. There's no separate build-time validation step; the `.parse()` call at the bottom of the dataset module *is* the validation.
- **Every content entry has a stable, human-readable `id`** (e.g. `'job-initech-junior-analyst'`, `'doc-select-basics'`) used both as the React list key and as the id feature apps pass to `selectResource`/store actions. IDs are permanent once referenced elsewhere (e.g. a `JobApplication.jobId`) — don't renumber or reshuffle them.

## Still to define

- How assignment schema/seed SQL is authored and organized (per architecture doc section 10.4, `SqlChallenge.database.{schemaSql, seedSql}`) — lands with the SQL platform change.
- Authored (non-dev-seed) email content, and the naming/ID convention linking jobs → emails → assignments → progression prerequisites — lands with the Game Event Coordinator (architecture section 11).

## Constraints from architecture

- Content ships as TypeScript or JSON modules bundled with the frontend (ADR-009) — no CMS, no runtime fetch from an external source in the MVP.
- Content is validated with Zod at load time (see [Coding Standards](coding-standards.md)) — never trust untyped content past the boundary.
