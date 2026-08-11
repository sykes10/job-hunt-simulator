## Context

`careerLevels` (`src/game/types/game.types.ts`) is a plain `as const` tuple, and `advanceCareerLevel()` (`src/game/stores/game.store.ts:89-95`) walks it generically by index with no hardcoded level names — so extending the tuple is a content change, not a logic change. The SQL challenge catalog (`src/content/assignments/assignments.ts`) has one entry today; nothing in the SQL Editor app assumes a single assignment, so adding entries is additive there too. The open question this design resolves is purely the content shape: what does each of the five tiers' `SqlChallenge` actually contain.

## Goals / Non-Goals

**Goals:**
- Define a concrete, strictly-increasing difficulty ladder across the five career levels, expressed through `requiredConcepts` from the existing `SqlConcept` enum.
- Keep every new challenge self-contained (its own `schemaSql`/`seedSql`) so challenges don't depend on shared fixtures that could drift.
- Preserve `assign-1` byte-for-byte as the junior tier — it's already shipped, tested, and linked from a job posting.

**Non-Goals:**
- No new `SqlConcept` values, no schema changes to `SqlChallenge`.
- No UI work to select/display "this is your career-level assignment" — the SQL Editor already lists all assignments; which one a player is nudged toward is out of scope for this change.
- No job-posting content for the new tiers (`content/jobs/`) — only `assign-1`'s existing job link is preserved.

## Decisions

- **Concept-to-tier mapping**: intern → none (bare `SELECT`/`WHERE`/`ORDER BY`), junior → `join`+`group-by`+`aggregate` (unchanged `assign-1`), mid-level → `subquery`, senior → `cte`, staff → `cte`+`window-function`. Rationale: this is a strictly increasing ladder using every value in the existing `sqlConceptSchema` enum exactly once (window-function reserved for the top tier), so no enum value goes unused and no tier is a strict subset of a lower one except staff intentionally building on senior's `cte`.
- **Reuse `assign-1` rather than re-author it**: relabeling in place avoids breaking `job-initech-junior-analyst`'s `assignmentId` reference and the existing `assignments.test.ts`/`ProfileApp.test.tsx` coverage that already targets it by id.
- **Ids**: new challenges get ids `assign-intern-1`, `assign-mid-1`, `assign-senior-1`, `assign-staff-1` (career-level-prefixed rather than sequential `assign-2..5`) so a future second challenge per tier doesn't force a renumber.
- **`advanceCareerLevel()` needs no code change**: since it walks `careerLevels` generically by index, inserting `'intern'` after `'unemployed'` and appending `'staff'` after `'senior'` is sufficient; the "top of ladder is a no-op" behavior falls out of the same `nextLevel ? ... : state` guard automatically.

## Risks / Trade-offs

- [Risk] Existing tests hardcode the old 4-level sequence or assume `assign-1` is "the" challenge (`game.store.test.ts`, `assignments.test.ts`, `ProfileApp.test.tsx`) → Mitigation: these are enumerated in tasks.md as required updates, not left for discovery mid-review.
- [Risk] `assign-1`'s title ("Initech: Top Customers by Completed Orders") doesn't visually signal "junior tier" → Mitigation: out of scope here; a future content pass can add level metadata to `SqlChallenge` if the game wants to surface it in UI.
- [Trade-off] One challenge per level means no variety within a tier yet — acceptable for now since the goal is establishing the ladder shape, not full content depth.

## Open Questions

None — scope and mapping are settled above.
