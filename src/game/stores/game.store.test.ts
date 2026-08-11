import { beforeEach, describe, expect, it } from 'vitest'
import {
  addEmail,
  advanceCareerLevel,
  completeAssignment,
  gameStore,
  markEmailRead,
  markEmailUnread,
  resetGameStore,
  setActiveAssignment,
  submitApplication,
  updateApplicationStatus,
} from './game.store'

describe('game store', () => {
  beforeEach(() => {
    resetGameStore()
  })

  it('boots with fresh-game defaults', () => {
    expect(gameStore.state).toEqual({
      careerLevel: 'unemployed',
      activeAssignmentId: null,
      completedAssignmentIds: [],
      applications: [],
      emails: [],
    })
  })

  it('holds no desktop presentation fields', () => {
    expect(Object.keys(gameStore.state)).not.toEqual(
      expect.arrayContaining(['activeAppId', 'openedAppIds', 'notifications']),
    )
  })

  it('setActiveAssignment sets and clears the active assignment', () => {
    setActiveAssignment('assign-1')
    expect(gameStore.state.activeAssignmentId).toBe('assign-1')

    setActiveAssignment(null)
    expect(gameStore.state.activeAssignmentId).toBeNull()
  })

  it('completeAssignment records an id once, deduplicating repeats', () => {
    completeAssignment('assign-1')
    completeAssignment('assign-2')
    completeAssignment('assign-1')

    expect(gameStore.state.completedAssignmentIds).toEqual([
      'assign-1',
      'assign-2',
    ])
  })

  describe('email read state', () => {
    beforeEach(() => {
      gameStore.setState((state) => ({
        ...state,
        emails: [
          {
            id: 'email-1',
            from: 'hr@initech.example',
            subject: 'Welcome',
            body: 'Hello',
            read: false,
          },
          {
            id: 'email-2',
            from: 'hr@initech.example',
            subject: 'Assignment',
            body: 'Complete this',
            read: true,
          },
        ],
      }))
    })

    it('markEmailRead sets the target email read, leaving others untouched', () => {
      markEmailRead('email-1')

      expect(gameStore.state.emails).toEqual([
        expect.objectContaining({ id: 'email-1', read: true }),
        expect.objectContaining({ id: 'email-2', read: true }),
      ])
    })

    it('markEmailUnread sets the target email unread, leaving others untouched', () => {
      markEmailUnread('email-2')

      expect(gameStore.state.emails).toEqual([
        expect.objectContaining({ id: 'email-1', read: false }),
        expect.objectContaining({ id: 'email-2', read: false }),
      ])
    })

    it('is a no-op when no email matches the id', () => {
      const before = gameStore.state.emails

      markEmailRead('does-not-exist')

      expect(gameStore.state.emails).toEqual(before)
    })
  })

  describe('submitApplication', () => {
    it('adds a new application with a derived id and submitted status', () => {
      submitApplication({ jobId: 'job-1', companyName: 'Initech' })

      expect(gameStore.state.applications).toEqual([
        {
          id: 'app-job-1',
          jobId: 'job-1',
          companyName: 'Initech',
          status: 'submitted',
        },
      ])
    })

    it('is a no-op when an application for the job already exists', () => {
      submitApplication({ jobId: 'job-1', companyName: 'Initech' })
      submitApplication({ jobId: 'job-1', companyName: 'Initech' })

      expect(gameStore.state.applications).toHaveLength(1)
    })
  })

  it('addEmail appends an email to the inbox', () => {
    addEmail({
      id: 'email-1',
      from: 'hr@initech.example',
      subject: 'Hi',
      body: 'Hello',
      read: false,
    })

    expect(gameStore.state.emails).toEqual([
      {
        id: 'email-1',
        from: 'hr@initech.example',
        subject: 'Hi',
        body: 'Hello',
        read: false,
      },
    ])
  })

  describe('updateApplicationStatus', () => {
    beforeEach(() => {
      submitApplication({ jobId: 'job-1', companyName: 'Initech' })
    })

    it('updates the matching application status, leaving others untouched', () => {
      updateApplicationStatus('job-1', 'offer')

      expect(gameStore.state.applications).toEqual([
        expect.objectContaining({ jobId: 'job-1', status: 'offer' }),
      ])
    })

    it('is a no-op when no application matches the job id', () => {
      const before = gameStore.state.applications

      updateApplicationStatus('does-not-exist', 'offer')

      expect(gameStore.state.applications).toEqual(before)
    })
  })

  describe('advanceCareerLevel', () => {
    it('steps through the career level sequence', () => {
      advanceCareerLevel()
      expect(gameStore.state.careerLevel).toBe('intern')

      advanceCareerLevel()
      expect(gameStore.state.careerLevel).toBe('junior')

      advanceCareerLevel()
      expect(gameStore.state.careerLevel).toBe('mid-level')

      advanceCareerLevel()
      expect(gameStore.state.careerLevel).toBe('senior')

      advanceCareerLevel()
      expect(gameStore.state.careerLevel).toBe('staff')
    })

    it('is a no-op once already at the top level', () => {
      advanceCareerLevel()
      advanceCareerLevel()
      advanceCareerLevel()
      advanceCareerLevel()
      advanceCareerLevel()
      advanceCareerLevel()

      expect(gameStore.state.careerLevel).toBe('staff')
    })
  })
})
