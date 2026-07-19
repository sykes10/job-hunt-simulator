## Context

Internet is one of the four stub feature apps. Its store already has `activeView: InternetView` (`'job-search' | 'documentation' | 'company'`) and `selectedResourceId: string | null`, plus `setActiveView`/`selectResource` actions — all unchanged by this proposal. `JobApplication` already exists on the game store (`id`, `jobId`, `companyName`, `status`) and is already persisted, but nothing creates one. `docs/content-authoring.md` is a placeholder pointing at ADR-009 ("content ships as TypeScript or JSON modules under `content/`, validated with Zod at load time") without a concrete folder/schema shape — this change has to pick one, since Job Search needs real listings to render.

## Goals / Non-Goals

**Goals:**
- Render Job Search and SQL Documentation as real list/detail tabs.
- Let the player apply to a job, recording a `JobApplication` in the game store.
- Establish a first concrete content convention: schema location, dataset location, validate-at-load-time.

**Non-Goals:**
- The Game Event Coordinator generating a confirmation email on application submit (architecture section 11) — a later, larger change once more than one narrative effect needs it.
- The Company tab — `InternetView` already types `'company'`, but no tab renders it; adding it is cheap later and isn't needed for the job-search/documentation loop.
- Search, filtering, sorting, or pagination of jobs/docs — render the authored list in dataset order.
- Reapplying to a job, withdrawing an application, or any application-status transitions beyond the initial `'submitted'` — status progression is a career-progression concern for a later change.

## Decisions

**Content convention: `content/schemas/`, `content/jobs/`, `content/documentation/`, Zod-parsed at module load.** Each content type gets a Zod schema in `content/schemas/<type>.schema.ts` (schema + `z.infer`-derived type, e.g. `jobSchema`/`Job`), and a dataset module (`content/jobs/jobs.ts`, `content/documentation/pages.ts`) that calls `.parse()` on its static array at module load — an authoring mistake throws immediately in dev/build rather than surfacing as a runtime rendering bug. This mirrors the existing `SavedGame`/worker-message pattern of "Zod at the boundary, trust the type after." `docs/content-authoring.md` gets filled in with this shape once it's built, closing out its own "TBD."

**Content datasets are small and real, not behind a dev flag.** Unlike the Email app's single `import.meta.env.DEV`-gated seed email (narrative content that depends on the not-yet-built Game Event Coordinator to mean anything), job postings and documentation pages are static authored data with no narrative dependency — they ship for real, always visible, from day one. A small set (2-3 jobs, 2-3 doc pages) is enough to prove the list/detail/apply loop; growing the dataset is pure content work for a later change, not a structural one.

**`submitApplication` takes primitives, not a `Job`.** Signature is `submitApplication({ jobId, companyName }: { jobId: string; companyName: string })`, called by `InternetApp` with fields read off the selected `Job`. The game store stays decoupled from the `content/` layer — it has no reason to import a content type, the same way it doesn't import `AppDestination`'s owning apps' types beyond what `GameEmail.action` already needed.

**Dedup and id scheme mirror `completeAssignment`.** `submitApplication` is a no-op if `state.applications` already has an entry with that `jobId` (same guard shape as `completeAssignment`'s id-dedup). The new application's `id` is derived deterministically as `` `app-${jobId}` `` rather than a random id — keeps the action pure and its output testable without mocking `crypto.randomUUID`, and is sufficient because this change only supports one application per job.

**Tab-switch clears `selectedResourceId`, but only as a UI-level action, not inside `setActiveView`.** `InternetApp`'s tab buttons call both `setActiveView(view)` and `selectResource(null)` on click, so a stale job/doc id from the previous tab can't be misread by the new tab (job ids and documentation-page ids are separate namespaces sharing one field). `setActiveView` itself stays a pure single-field setter — `navigateTo`'s existing "omitted optional fields don't touch state" behavior (already tested for `email`) stays intact for `internet` destinations that specify `view` without `resourceId`.

## Risks / Trade-offs

- **`app-${jobId}` as the application id is a real constraint**, not just an implementation detail — the moment a future change needs multiple applications to the same job (e.g. reapplying after a rejection), this id scheme has to change together with the dedup rule. Acceptable now since the proposal explicitly excludes that case; flagged here so it isn't rediscovered as a bug later.
- **Content Zod-parsing at module load means a bad authored entry breaks the whole app**, not just that one job/page (import throws, `InternetApp`'s lazy import rejects). Consistent with "never trust untyped content past the boundary," and content is developer-authored (not user input), so failing loud and immediately is the right trade-off over a partial/degraded render.
