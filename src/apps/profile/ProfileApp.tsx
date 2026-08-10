import { useSelector } from '@tanstack/react-store'
import { assignments } from '@/content/assignments/assignments'
import type { SqlConcept } from '@/content/schemas/sql-challenge.schema'
import { gameStore } from '@/game/stores/game.store'
import type { JobApplication } from '@/game/types/game.types'
import { profileStore, setActiveSection } from './profile.store'
import type { ProfileSection } from './profile.types'

export default function ProfileApp() {
  const activeSection = useSelector(
    profileStore,
    (state) => state.activeSection,
  )

  return (
    <div className="flex h-full flex-col">
      <div
        role="tablist"
        aria-label="Profile"
        className="flex gap-1 border-b border-border-soft px-3 pt-3 pb-2.5"
      >
        <SectionButton
          label="Overview"
          section="overview"
          activeSection={activeSection}
          onSelect={setActiveSection}
        />
        <SectionButton
          label="CV"
          section="cv"
          activeSection={activeSection}
          onSelect={setActiveSection}
        />
        <SectionButton
          label="Skills"
          section="skills"
          activeSection={activeSection}
          onSelect={setActiveSection}
        />
      </div>
      <div className="flex-1 overflow-auto p-5">
        {activeSection === 'overview' ? (
          <OverviewSection />
        ) : activeSection === 'cv' ? (
          <CvSection />
        ) : (
          <SkillsSection />
        )}
      </div>
    </div>
  )
}

interface SectionButtonProps {
  label: string
  section: ProfileSection
  activeSection: ProfileSection
  onSelect: (section: ProfileSection) => void
}

function SectionButton({
  label,
  section,
  activeSection,
  onSelect,
}: SectionButtonProps) {
  const isActive = activeSection === section
  return (
    <button
      type="button"
      role="tab"
      aria-selected={isActive}
      onClick={() => onSelect(section)}
      className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${
        isActive
          ? 'bg-profile/15 text-profile'
          : 'text-ink-muted hover:bg-white/5 hover:text-ink'
      }`}
    >
      {label}
    </button>
  )
}

function OverviewSection() {
  const careerLevel = useSelector(gameStore, (state) => state.careerLevel)
  const completedCount = useSelector(
    gameStore,
    (state) => state.completedAssignmentIds.length,
  )
  const applicationCount = useSelector(
    gameStore,
    (state) => state.applications.length,
  )

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-3">
        <span
          data-testid="profile-career-level"
          className="rounded-full border border-profile/30 bg-profile/15 px-3 py-1 font-mono text-xs font-semibold tracking-wide text-profile uppercase"
        >
          {careerLevel}
        </span>
        <span className="text-xs text-ink-faint">Career level</span>
      </div>
      <div className="flex gap-3">
        <div className="flex-1 rounded-lg border border-border-soft bg-surface-raised px-4 py-3.5">
          <div className="text-[10.5px] tracking-wide text-ink-faint uppercase">
            Assignments completed
          </div>
          <div
            data-testid="profile-completed-count"
            className="font-mono text-2xl font-semibold"
          >
            {completedCount}
          </div>
        </div>
        <div className="flex-1 rounded-lg border border-border-soft bg-surface-raised px-4 py-3.5">
          <div className="text-[10.5px] tracking-wide text-ink-faint uppercase">
            Applications submitted
          </div>
          <div
            data-testid="profile-application-count"
            className="font-mono text-2xl font-semibold"
          >
            {applicationCount}
          </div>
        </div>
      </div>
    </div>
  )
}

function CvSection() {
  const completedAssignmentIds = useSelector(
    gameStore,
    (state) => state.completedAssignmentIds,
  )
  const applications = useSelector(gameStore, (state) => state.applications)

  const completedTitles = completedAssignmentIds
    .map((id) => assignments.find((assignment) => assignment.id === id))
    .filter((assignment) => assignment !== undefined)

  if (completedTitles.length === 0 && applications.length === 0) {
    return (
      <p className="text-sm text-ink-muted">
        No work history yet. Apply to a job and complete an assignment to build
        your CV.
      </p>
    )
  }

  return (
    <div className="flex flex-col gap-5">
      <div>
        <h2 className="mb-2 text-[10.5px] font-semibold tracking-wide text-ink-faint uppercase">
          Completed assignments
        </h2>
        {completedTitles.length === 0 ? (
          <p className="text-sm text-ink-muted">
            No assignments completed yet.
          </p>
        ) : (
          <ul
            aria-label="Completed assignments"
            className="flex flex-col gap-1.5"
          >
            {completedTitles.map((assignment) => (
              <li
                key={assignment.id}
                className="rounded-lg border border-border-soft bg-surface-raised px-3.5 py-2.5 text-sm"
              >
                {assignment.title}
              </li>
            ))}
          </ul>
        )}
      </div>
      <div>
        <h2 className="mb-2 text-[10.5px] font-semibold tracking-wide text-ink-faint uppercase">
          Job applications
        </h2>
        {applications.length === 0 ? (
          <p className="text-sm text-ink-muted">
            No applications submitted yet.
          </p>
        ) : (
          <ul aria-label="Job applications" className="flex flex-col gap-1.5">
            {applications.map((application) => (
              <ApplicationListItem
                key={application.id}
                application={application}
              />
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

interface ApplicationListItemProps {
  application: JobApplication
}

const statusChipClasses: Record<JobApplication['status'], string> = {
  submitted: 'bg-white/10 text-ink-muted',
  interview: 'bg-warning/15 text-warning',
  offer: 'bg-success/15 text-success',
  rejected: 'bg-danger/15 text-danger',
}

function ApplicationListItem({ application }: ApplicationListItemProps) {
  return (
    <li className="flex items-center justify-between rounded-lg border border-border-soft bg-surface-raised px-3.5 py-2.5 text-sm">
      <span>{application.companyName}</span>
      <span
        className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-wide uppercase ${statusChipClasses[application.status]}`}
      >
        {application.status}
      </span>
    </li>
  )
}

function SkillsSection() {
  const completedAssignmentIds = useSelector(
    gameStore,
    (state) => state.completedAssignmentIds,
  )

  const skills = Array.from(
    new Set<SqlConcept>(
      completedAssignmentIds.flatMap((id) => {
        const assignment = assignments.find((candidate) => candidate.id === id)
        return assignment?.validation.requiredConcepts ?? []
      }),
    ),
  )

  if (skills.length === 0) {
    return (
      <p className="text-sm text-ink-muted">
        Complete an assignment to demonstrate skills here.
      </p>
    )
  }

  return (
    <ul aria-label="Skills" className="flex flex-wrap gap-2">
      {skills.map((skill) => (
        <li
          key={skill}
          className="rounded-full border border-profile/30 bg-profile/15 px-3 py-1 font-mono text-xs font-medium text-profile"
        >
          {skill}
        </li>
      ))}
    </ul>
  )
}
