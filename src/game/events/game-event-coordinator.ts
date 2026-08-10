import { jobs } from '@/content/jobs/jobs'
import type { GameEvent } from '@/game/events/game-events'
import {
  addEmail,
  advanceCareerLevel,
  completeAssignment,
  submitApplication,
  updateApplicationStatus,
} from '@/game/stores/game.store'
import type { GameEmail } from '@/game/types/game.types'
import { pushNotification } from '@/shell/stores/desktop.store'

export function dispatchGameEvent(event: GameEvent): void {
  switch (event.type) {
    case 'job-applied':
      handleJobApplied(event.jobId)
      return
    case 'assignment-submitted':
      handleAssignmentSubmitted(event.assignmentId)
      return
  }
}

function handleJobApplied(jobId: string): void {
  const job = jobs.find((candidate) => candidate.id === jobId)
  if (!job) return

  submitApplication({ jobId: job.id, companyName: job.companyName })

  if (!job.assignmentId) return

  addEmailAndNotify({
    id: `email-confirm-${job.id}`,
    from: companyEmailAddress(job.companyName),
    subject: `Thanks for applying to ${job.title}`,
    body: `Hi! Thanks for applying for the ${job.title} role at ${job.companyName}. Complete the attached SQL assignment to move forward.`,
    read: false,
    action: {
      label: 'Open assignment',
      destination: { appId: 'sql-editor', assignmentId: job.assignmentId },
    },
  })
}

function handleAssignmentSubmitted(assignmentId: string): void {
  completeAssignment(assignmentId)

  const job = jobs.find((candidate) => candidate.assignmentId === assignmentId)
  if (!job) return

  updateApplicationStatus(job.id, 'offer')
  advanceCareerLevel()

  addEmailAndNotify({
    id: `email-offer-${job.id}`,
    from: companyEmailAddress(job.companyName),
    subject: `An offer from ${job.companyName}`,
    body: `Congratulations! Your submission for the ${job.title} role was correct. We'd like to offer you the position.`,
    read: false,
  })
}

function addEmailAndNotify(email: GameEmail): void {
  addEmail(email)
  pushNotification({
    id: `notification-${email.id}`,
    title: email.subject,
    message: `New email from ${email.from}`,
    action: email.action,
  })
}

function companyEmailAddress(companyName: string): string {
  const domain = companyName.toLowerCase().replace(/[^a-z0-9]+/g, '')
  return `hiring@${domain}.example`
}
