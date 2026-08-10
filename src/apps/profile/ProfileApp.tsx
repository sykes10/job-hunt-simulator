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
        className="flex gap-1 border-b border-slate-700 p-2"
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
      <div className="flex-1 overflow-auto p-4">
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
  return (
    <button
      type="button"
      role="tab"
      aria-selected={activeSection === section}
      onClick={() => onSelect(section)}
      className={`rounded px-3 py-1 text-sm hover:bg-white/10 ${
        activeSection === section ? 'bg-white/10 font-semibold' : ''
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
    <div className="flex flex-col gap-3">
      <div>
        <span className="text-xs text-slate-400">Career level</span>
        <p
          data-testid="profile-career-level"
          className="text-base font-semibold capitalize"
        >
          {careerLevel}
        </p>
      </div>
      <div className="flex gap-6">
        <div>
          <span className="text-xs text-slate-400">Assignments completed</span>
          <p
            data-testid="profile-completed-count"
            className="text-base font-semibold"
          >
            {completedCount}
          </p>
        </div>
        <div>
          <span className="text-xs text-slate-400">Applications submitted</span>
          <p
            data-testid="profile-application-count"
            className="text-base font-semibold"
          >
            {applicationCount}
          </p>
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
      <p className="text-sm text-slate-400">
        No work history yet. Apply to a job and complete an assignment to build
        your CV.
      </p>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-sm font-semibold text-slate-300">
          Completed assignments
        </h2>
        {completedTitles.length === 0 ? (
          <p className="text-sm text-slate-400">
            No assignments completed yet.
          </p>
        ) : (
          <ul
            aria-label="Completed assignments"
            className="mt-1 flex flex-col gap-1"
          >
            {completedTitles.map((assignment) => (
              <li key={assignment.id} className="text-sm text-slate-200">
                {assignment.title}
              </li>
            ))}
          </ul>
        )}
      </div>
      <div>
        <h2 className="text-sm font-semibold text-slate-300">
          Job applications
        </h2>
        {applications.length === 0 ? (
          <p className="text-sm text-slate-400">
            No applications submitted yet.
          </p>
        ) : (
          <ul
            aria-label="Job applications"
            className="mt-1 flex flex-col gap-1"
          >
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

function ApplicationListItem({ application }: ApplicationListItemProps) {
  return (
    <li className="flex items-center justify-between text-sm text-slate-200">
      <span>{application.companyName}</span>
      <span className="text-xs text-slate-400 capitalize">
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
      <p className="text-sm text-slate-400">
        Complete an assignment to demonstrate skills here.
      </p>
    )
  }

  return (
    <ul aria-label="Skills" className="flex flex-wrap gap-2">
      {skills.map((skill) => (
        <li
          key={skill}
          className="rounded-full bg-white/10 px-3 py-1 text-xs text-slate-200"
        >
          {skill}
        </li>
      ))}
    </ul>
  )
}
