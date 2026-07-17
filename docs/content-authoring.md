# Content Authoring

Convention for authored game content (jobs, emails, SQL assignments, documentation) under `content/`. Placeholder — fill in once the first real content (beyond scaffold fixtures) is written and the shape stabilizes.

## To define

- Folder/file convention per content type (`content/jobs/`, `content/emails/`, `content/assignments/`, `content/documentation/`, `content/schemas/`).
- Zod schema per content type, and where schemas live relative to the content they validate.
- How assignment schema/seed SQL is authored and organized (per architecture doc section 10.4, `SqlChallenge.database.{schemaSql, seedSql}`).
- Naming/ID convention linking jobs → emails → assignments → progression prerequisites.
- Whether content is validated at build time, dev-server startup, or both.

## Constraints from architecture

- Content ships as TypeScript or JSON modules bundled with the frontend (ADR-009) — no CMS, no runtime fetch from an external source in the MVP.
- Content is validated with Zod at load time (see [Coding Standards](coding-standards.md)) — never trust untyped content past the boundary.
