import { beforeEach, describe, expect, it } from 'vitest'
import { jobs } from '@/content/jobs/jobs'
import { gameStore, resetGameStore } from '@/game/stores/game.store'
import { desktopStore, resetDesktopStore } from '@/shell/stores/desktop.store'
import { dispatchGameEvent } from './game-event-coordinator'

const jobWithAssignment = jobs.find((job) => job.assignmentId !== undefined)
if (!jobWithAssignment) throw new Error('expected a job with an assignmentId')
const jobWithoutAssignment = jobs.find((job) => job.assignmentId === undefined)
if (!jobWithoutAssignment)
  throw new Error('expected a job without an assignmentId')

describe('dispatchGameEvent', () => {
  beforeEach(() => {
    resetGameStore()
    resetDesktopStore()
  })

  describe('job-applied', () => {
    it('records the application, sends a confirmation email, and notifies', () => {
      dispatchGameEvent({ type: 'job-applied', jobId: jobWithAssignment.id })

      expect(gameStore.state.applications).toEqual([
        expect.objectContaining({
          jobId: jobWithAssignment.id,
          companyName: jobWithAssignment.companyName,
          status: 'submitted',
        }),
      ])
      expect(gameStore.state.emails).toHaveLength(1)
      expect(gameStore.state.emails[0]?.action).toEqual({
        label: 'Open assignment',
        destination: {
          appId: 'sql-editor',
          assignmentId: jobWithAssignment.assignmentId,
        },
      })
      expect(desktopStore.state.notifications).toHaveLength(1)
    })

    it('records the application but sends no email for a job with no assignment', () => {
      dispatchGameEvent({
        type: 'job-applied',
        jobId: jobWithoutAssignment.id,
      })

      expect(gameStore.state.applications).toHaveLength(1)
      expect(gameStore.state.emails).toEqual([])
      expect(desktopStore.state.notifications).toEqual([])
    })
  })

  describe('assignment-submitted', () => {
    it('completes the assignment, advances the application and career level, and sends an outcome email', () => {
      dispatchGameEvent({ type: 'job-applied', jobId: jobWithAssignment.id })
      const assignmentId = jobWithAssignment.assignmentId
      if (!assignmentId) throw new Error('expected job to have an assignmentId')

      dispatchGameEvent({ type: 'assignment-submitted', assignmentId })

      expect(gameStore.state.completedAssignmentIds).toContain(assignmentId)
      expect(gameStore.state.applications).toEqual([
        expect.objectContaining({
          jobId: jobWithAssignment.id,
          status: 'offer',
        }),
      ])
      expect(gameStore.state.careerLevel).toBe('junior')
      expect(gameStore.state.emails).toHaveLength(2)
      expect(desktopStore.state.notifications).toHaveLength(2)
    })

    it('only completes the assignment when it maps to no job', () => {
      dispatchGameEvent({
        type: 'assignment-submitted',
        assignmentId: 'assign-unmapped',
      })

      expect(gameStore.state.completedAssignmentIds).toEqual([
        'assign-unmapped',
      ])
      expect(gameStore.state.applications).toEqual([])
      expect(gameStore.state.careerLevel).toBe('unemployed')
      expect(gameStore.state.emails).toEqual([])
      expect(desktopStore.state.notifications).toEqual([])
    })
  })
})
