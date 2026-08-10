import { useSelector } from '@tanstack/react-store'
import { documentationPages } from '@/content/documentation/pages'
import { jobs } from '@/content/jobs/jobs'
import type { DocumentationPage } from '@/content/schemas/documentation-page.schema'
import type { Job } from '@/content/schemas/job.schema'
import { dispatchGameEvent } from '@/game/events/game-event-coordinator'
import { gameStore } from '@/game/stores/game.store'
import { Button } from '@/shared/components/Button'
import { internetStore, selectResource, setActiveView } from './internet.store'
import type { InternetView } from './internet.types'

export default function InternetApp() {
  const activeView = useSelector(internetStore, (state) => state.activeView)
  const selectedResourceId = useSelector(
    internetStore,
    (state) => state.selectedResourceId,
  )

  function handleTabSelect(view: InternetView): void {
    setActiveView(view)
    selectResource(null)
  }

  return (
    <div className="flex h-full flex-col">
      <div
        role="tablist"
        aria-label="Internet"
        className="flex gap-1 border-b border-border-soft px-3 pt-3 pb-2.5"
      >
        <TabButton
          label="Job Search"
          view="job-search"
          activeView={activeView}
          onSelect={handleTabSelect}
        />
        <TabButton
          label="Documentation"
          view="documentation"
          activeView={activeView}
          onSelect={handleTabSelect}
        />
      </div>
      <div className="flex flex-1 overflow-hidden">
        {activeView === 'job-search' ? (
          <JobSearchTab selectedResourceId={selectedResourceId} />
        ) : activeView === 'documentation' ? (
          <DocumentationTab selectedResourceId={selectedResourceId} />
        ) : null}
      </div>
    </div>
  )
}

interface TabButtonProps {
  label: string
  view: InternetView
  activeView: InternetView
  onSelect: (view: InternetView) => void
}

function TabButton({ label, view, activeView, onSelect }: TabButtonProps) {
  const isActive = activeView === view
  return (
    <button
      type="button"
      role="tab"
      aria-selected={isActive}
      onClick={() => onSelect(view)}
      className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${
        isActive
          ? 'bg-internet/15 text-internet'
          : 'text-ink-muted hover:bg-white/5 hover:text-ink'
      }`}
    >
      {label}
    </button>
  )
}

interface JobSearchTabProps {
  selectedResourceId: string | null
}

function JobSearchTab({ selectedResourceId }: JobSearchTabProps) {
  const applications = useSelector(gameStore, (state) => state.applications)
  const selectedJob = jobs.find((job) => job.id === selectedResourceId) ?? null

  return (
    <>
      <div className="w-64 shrink-0 overflow-y-auto border-r border-border-soft p-3">
        <ul aria-label="Job listings" className="flex flex-col gap-1.5">
          {jobs.map((job) => (
            <JobListItem
              key={job.id}
              job={job}
              isSelected={job.id === selectedResourceId}
              isApplied={applications.some(
                (application) => application.jobId === job.id,
              )}
              onSelect={() => selectResource(job.id)}
            />
          ))}
        </ul>
      </div>
      <div className="flex-1 overflow-y-auto p-5">
        {selectedJob ? (
          <JobDetail
            job={selectedJob}
            isApplied={applications.some(
              (application) => application.jobId === selectedJob.id,
            )}
          />
        ) : null}
      </div>
    </>
  )
}

interface JobListItemProps {
  job: Job
  isSelected: boolean
  isApplied: boolean
  onSelect: () => void
}

function JobListItem({
  job,
  isSelected,
  isApplied,
  onSelect,
}: JobListItemProps) {
  return (
    <li>
      <button
        type="button"
        aria-current={isSelected}
        onClick={onSelect}
        className={`flex w-full flex-col items-start gap-0.5 rounded-lg p-2.5 text-left ${
          isSelected ? 'bg-surface-raised' : 'hover:bg-white/5'
        }`}
      >
        <span className="text-sm font-semibold">{job.title}</span>
        <span className="font-mono text-[10.5px] text-ink-faint">
          {job.companyName}
        </span>
        {isApplied ? (
          <span className="mt-0.5 font-mono text-[10px] font-semibold tracking-wide text-internet uppercase">
            Applied
          </span>
        ) : null}
      </button>
    </li>
  )
}

interface JobDetailProps {
  job: Job
  isApplied: boolean
}

function JobDetail({ job, isApplied }: JobDetailProps) {
  return (
    <div className="flex max-w-xl flex-col gap-4">
      <div>
        <h2 className="text-base font-semibold">{job.title}</h2>
        <p className="mt-1 font-mono text-xs text-ink-faint">
          {job.companyName}
        </p>
      </div>
      <p className="text-sm leading-relaxed text-ink-muted">
        {job.description}
      </p>
      {isApplied ? (
        <span className="w-fit rounded-full border border-internet/30 bg-internet/15 px-3 py-1 font-mono text-xs font-semibold tracking-wide text-internet uppercase">
          Applied
        </span>
      ) : (
        <Button
          variant="internet"
          size="sm"
          onClick={() =>
            dispatchGameEvent({ type: 'job-applied', jobId: job.id })
          }
        >
          Apply
        </Button>
      )}
    </div>
  )
}

interface DocumentationTabProps {
  selectedResourceId: string | null
}

function DocumentationTab({ selectedResourceId }: DocumentationTabProps) {
  const selectedPage =
    documentationPages.find((page) => page.id === selectedResourceId) ?? null

  return (
    <>
      <div className="w-64 shrink-0 overflow-y-auto border-r border-border-soft p-3">
        <ul aria-label="Documentation pages" className="flex flex-col gap-1.5">
          {documentationPages.map((page) => (
            <DocPageListItem
              key={page.id}
              page={page}
              isSelected={page.id === selectedResourceId}
              onSelect={() => selectResource(page.id)}
            />
          ))}
        </ul>
      </div>
      <div className="flex-1 overflow-y-auto p-5">
        {selectedPage ? <DocPageDetail page={selectedPage} /> : null}
      </div>
    </>
  )
}

interface DocPageListItemProps {
  page: DocumentationPage
  isSelected: boolean
  onSelect: () => void
}

function DocPageListItem({ page, isSelected, onSelect }: DocPageListItemProps) {
  return (
    <li>
      <button
        type="button"
        aria-current={isSelected}
        onClick={onSelect}
        className={`w-full rounded-lg p-2.5 text-left text-sm ${
          isSelected ? 'bg-surface-raised font-semibold' : 'hover:bg-white/5'
        }`}
      >
        {page.title}
      </button>
    </li>
  )
}

interface DocPageDetailProps {
  page: DocumentationPage
}

function DocPageDetail({ page }: DocPageDetailProps) {
  return (
    <div className="flex max-w-2xl flex-col gap-3">
      <h2 className="text-base font-semibold">{page.title}</h2>
      <p className="text-sm leading-relaxed whitespace-pre-wrap text-ink-muted">
        {page.body}
      </p>
    </div>
  )
}
