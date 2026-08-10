## Context

Profile is the last of the four stub feature apps. Its store already has `activeSection: ProfileSection` (`'overview' | 'cv' | 'skills'`) and `setActiveSection`/`resetProfileStore` — unchanged by this proposal. Everything Profile needs to render already exists: `careerLevel`, `completedAssignmentIds`, `applications` on the game store, and `assignments` (with `title` and `validation.requiredConcepts`) under `content/assignments`. Unlike Internet, this change introduces no new content type and no new game store action — it's a pure read/presentation layer, matching architecture section 9.3 ("reads progression state but does not calculate progression").

## Goals / Non-Goals

**Goals:**
- Render Overview, CV and Skills as real sections, replacing the placeholder text, switched via the existing `activeSection` store field.
- Overview: career level plus completed-assignment and application counts.
- CV: completed-assignment titles (work history) and submitted applications with status.
- Skills: the distinct set of SQL concepts drawn from completed assignments' `requiredConcepts`.

**Non-Goals:**
- Any new game store field or action — Profile only reads `careerLevel`, `completedAssignmentIds`, `applications`.
- Any new content type or schema — `requiredConcepts` already exists on `SqlChallenge`/`sqlChallengeSchema`, unused until now.
- CV export/print, editable skills or experience entries.
- The Game Event Coordinator (architecture section 11) pushing updates into Profile — it just reads current store state on render, so no push mechanism is needed yet.

## Decisions

**Skills are derived in the component, not stored.** `ProfileApp` computes the distinct `SqlConcept[]` by looking up each id in `completedAssignmentIds` against `content/assignments`, flattening `validation.requiredConcepts`, and deduplicating — plain derived-at-render data, same as `InternetApp` already does `jobs.find(...)` against `selectedResourceId`. No new store field, so there's nothing to keep in sync or persist.

**Assignment id → title lookup mirrors the Internet app's job lookup.** CV resolves each `completedAssignmentIds` entry against the `assignments` array from `content/assignments` (`assignments.find((a) => a.id === id)`) to get its title, the same `content` array `.find()` pattern `InternetApp` uses for jobs/docs. If a completed id has no matching assignment (shouldn't happen, but content and progression are independently editable), it's skipped rather than rendered as broken — consistent with content being developer-authored and Zod-validated at load, not user input needing an error UI.

**Sections stay simple lists, no sub-selection state.** Unlike Internet (list + detail pane) or Email (list + detail pane), CV and Skills have no drill-down — each completed assignment/application/skill renders fully inline in its list item. `activeSection` is the only piece of Profile-local UI state needed; no `selectedResourceId`-style field is added.

## Risks / Trade-offs

- **Skills list is only as good as `requiredConcepts` tagging.** Today only one assignment exists and it tags three concepts; the Skills section will look sparse until more assignments ship. Acceptable — Skills legitimately grows with content, same as Internet's job/doc lists.
- **No memoization of the derived skills/title lookups.** `completedAssignmentIds` and `assignments` are both small (single digits for the foreseeable game scope), so recomputing on every render is cheap; add `useMemo` later only if profiling shows otherwise.
