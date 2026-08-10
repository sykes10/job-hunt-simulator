## 1. Section switching

- [x] 1.1 Build the section control (Overview / CV / Skills) in `ProfileApp.tsx`, mirroring `InternetApp`'s `role="tablist"` tab-button pattern, calling `setActiveSection` on click and rendering only the active section's content.

## 2. Overview section

- [x] 2.1 Render `careerLevel` from the game store.
- [x] 2.2 Render `completedAssignmentIds.length` and `applications.length` as progress counts.

## 3. CV section

- [x] 3.1 Render one list entry per `completedAssignmentIds` id, resolving the title via `assignments.find((a) => a.id === id)` from `content/assignments`, skipping ids with no match.
- [x] 3.2 Render one list entry per `applications` entry showing `companyName` and `status`.
- [x] 3.3 Add an empty-state message for CV when both lists are empty.

## 4. Skills section

- [x] 4.1 Derive the distinct `SqlConcept[]` by mapping `completedAssignmentIds` to their assignments' `validation.requiredConcepts`, flattening and deduplicating.
- [x] 4.2 Render the derived concepts; show an empty-state message when the set is empty.

## 5. Tests

- [x] 5.1 Write `ProfileApp.test.tsx` covering: section switching, Overview counts, CV assignment/application lists (including the orphaned-id skip case), Skills aggregation (including the shared-concept dedup case and the empty state) — following `EmailApp.test.tsx`/`InternetApp.test.tsx`'s `resetGameStore`/`resetProfileStore` + `render`/`userEvent` pattern.

## 6. Verification

- [x] 6.1 Run `pnpm test`, `pnpm check` (or project's lint/typecheck/fallow gate), and confirm the Profile app renders correctly via `pnpm dev` in the browser.
- [ ] 6.2 Sync `openspec/specs/profile-app/spec.md` from the change's delta spec and archive the change.
