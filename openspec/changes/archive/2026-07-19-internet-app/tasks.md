## 1. Content: schemas and datasets

- [x] 1.1 Add `content/schemas/job.schema.ts` (`jobSchema`, `Job = z.infer<typeof jobSchema>`: `id`, `title`, `companyName`, `description`, all `z.string()`)
- [x] 1.2 Add `content/schemas/documentation-page.schema.ts` (`documentationPageSchema`, `DocumentationPage`: `id`, `title`, `body`, all `z.string()`)
- [x] 1.3 Add `content/jobs/jobs.ts` exporting `jobs: Job[]`, a small (2-3) authored static array parsed against `jobSchema` at module load (`z.array(jobSchema).parse(...)`)
- [x] 1.4 Add `content/documentation/pages.ts` exporting `documentationPages: DocumentationPage[]`, a small (2-3) authored static array parsed against `documentationPageSchema` at module load
- [x] 1.5 Unit test: each schema accepts a valid entry and rejects one missing a required field / with a wrong-typed field

## 2. Game State: job application action

- [x] 2.1 Implement `submitApplication({ jobId, companyName }: { jobId: string; companyName: string })` in `game/stores/game.store.ts`: no-op if `applications` already has an entry with that `jobId`, otherwise appends a `JobApplication` with `id` set to `` `app-${jobId}` ``, the given `jobId`/`companyName`, and `status: 'submitted'`
- [x] 2.2 Unit test `submitApplication`: adds a new application with the derived id and `'submitted'` status; is a no-op (applications unchanged) when called again for the same `jobId`

## 3. Internet App: tabs, job search, documentation

- [x] 3.1 Rewrite `apps/internet/InternetApp.tsx`: render a tab control (Job Search / Documentation) reading/writing `internetStore.activeView` via `setActiveView`, clearing `selectedResourceId` via `selectResource(null)` on tab switch, and render only the active tab's content
- [x] 3.2 Implement the Job Search tab as list + detail (internal `JobListItem`/`JobDetail` subcomponents in the same file, matching `EmailApp`'s structure): list of `jobs` from `content/jobs/jobs.ts`, selecting one calls `selectResource(job.id)`, detail shows title/company/description
- [x] 3.3 In the job detail, render "Apply" when no application exists for that job's id in `gameStore.state.applications` (calls `submitApplication({ jobId: job.id, companyName: job.companyName })`), and an "Applied" indicator otherwise; reflect the same indicator on the matching list item
- [x] 3.4 Implement the Documentation tab as list + detail (internal `DocPageListItem`/`DocPageDetail` subcomponents): list of `documentationPages` from `content/documentation/pages.ts`, selecting one calls `selectResource(page.id)`, detail shows title/body
- [x] 3.5 Remove the now-unused `AppPlaceholder`/active-view-text stub content from `InternetApp.tsx`

## 4. Internet App tests

- [x] 4.1 Component test: Job Search tab renders every authored job's title/company
- [x] 4.2 Component test: selecting a job shows its detail (title/company/description) and sets `internetStore.state.selectedResourceId`
- [x] 4.3 Component test: clicking Apply on a job's detail records a `'submitted'` application in the game store and swaps the Apply action for an Applied indicator
- [x] 4.4 Component test: a job already applied to renders no Apply action on mount
- [x] 4.5 Component test: switching to the Documentation tab renders every authored page's title, and switching tabs clears `selectedResourceId`
- [x] 4.6 Component test: selecting a documentation page shows its title/body and sets `internetStore.state.selectedResourceId`

## 5. Docs and verification

- [x] 5.1 Fill in `docs/content-authoring.md` with the decided convention: `content/schemas/`, `content/<type>/`, Zod-parsed at module load, one dataset module per content type
- [x] 5.2 Run `pnpm check` (Biome + `tsc --noEmit` + fallow) and fix any findings
- [x] 5.3 Run `pnpm test` and confirm all unit/component tests pass
- [x] 5.4 Run the existing Playwright e2e smoke test (`pnpm test:e2e`) against the dev server to confirm Internet still opens/closes cleanly with the rewritten app; spot-check Job Search → Apply → Documentation in a real browser
