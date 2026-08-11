## Why

The SQL Editor currently ships exactly one authored assignment (`assign-1`), so every player does the same join/group-by/aggregate exercise regardless of career level. `CareerLevel` only has three real states (`unemployed → junior → mid-level → senior`), with no on-ramp before junior and no capstone tier after senior. The game needs a real content ladder — one assignment per career stage — so progressing through `advanceCareerLevel()` maps to a visibly harder SQL challenge each time.

## What Changes

- **BREAKING**: `CareerLevel` expands from `'unemployed' | 'junior' | 'mid-level' | 'senior'` to `'unemployed' | 'intern' | 'junior' | 'mid-level' | 'senior' | 'staff'`; `advanceCareerLevel()`'s sequence is updated to walk all five employed levels, and the top-of-ladder no-op moves from `'senior'` to `'staff'`.
- Author four new `SqlChallenge` entries in `content/assignments/` — one each for intern, mid-level, senior, and staff — following the existing schema/seed/expectedQuery/hints convention.
- Relabel the existing `assign-1` (join + group-by + aggregate) as the junior-tier entry; its id, content, and `job-initech-junior-analyst` linkage are unchanged.
- Each tier's `validation.requiredConcepts` reflects a strictly increasing difficulty ladder built from the existing `SqlConcept` enum:
  - intern: no join (`SELECT`/`WHERE`/`ORDER BY` only, `requiredConcepts` omitted)
  - junior: `['join', 'group-by', 'aggregate']` (existing `assign-1`, unchanged)
  - mid-level: `['subquery']`
  - senior: `['cte']`
  - staff: `['cte', 'window-function']`
- No new UI, no new schema fields — this is a content and career-level-enum change only.

## Capabilities

### New Capabilities
(none)

### Modified Capabilities
- `game-state`: `CareerLevel` gains `'intern'` and `'staff'`; `advanceCareerLevel()`'s sequence and top-of-ladder no-op are updated to match.
- `sql-challenges`: the authored `content/assignments/` dataset gains four new challenges (intern, mid-level, senior, staff) alongside the existing junior-tier one, so "at least one authored challenge exists" becomes "one authored challenge per career level exists."

## Impact

- `src/game/types/game.types.ts` (or wherever `CareerLevel` is defined) and `src/game/stores/game.store.ts` (`advanceCareerLevel()` sequence)
- `openspec/specs/game-state/spec.md` delta (career level scenarios)
- `src/content/assignments/assignments.ts` (four new entries)
- `openspec/specs/sql-challenges/spec.md` delta (multi-challenge authoring requirement)
- Existing tests referencing `careerLevels` sequence or `assign-1` as "the" assignment (`game.store.test.ts`, `assignments.test.ts`, `ProfileApp.test.tsx`) will need updates for the new sequence/count — flagged for tasks.md, not re-scoped here.
- Out of scope: `content/jobs/`, SQL Editor UI, any new schema fields.
