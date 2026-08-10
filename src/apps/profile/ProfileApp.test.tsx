import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { assignments } from '@/content/assignments/assignments'
import { gameStore, resetGameStore } from '@/game/stores/game.store'
import ProfileApp from './ProfileApp'
import { resetProfileStore } from './profile.store'

const assignment = assignments.find((candidate) => candidate.id === 'assign-1')
if (!assignment) throw new Error('expected assign-1 in authored assignments')

describe('ProfileApp', () => {
  beforeEach(() => {
    resetGameStore()
    resetProfileStore()
  })

  it('renders the Overview section by default with career level and counts', () => {
    gameStore.setState((state) => ({
      ...state,
      careerLevel: 'junior',
      completedAssignmentIds: ['assign-1'],
      applications: [
        {
          id: 'app-job-1',
          jobId: 'job-1',
          companyName: 'Initech',
          status: 'submitted',
        },
      ],
    }))

    render(<ProfileApp />)

    expect(screen.getByTestId('profile-career-level')).toHaveTextContent(
      'junior',
    )
    expect(screen.getByTestId('profile-completed-count')).toHaveTextContent('1')
    expect(screen.getByTestId('profile-application-count')).toHaveTextContent(
      '1',
    )
  })

  it('switching to CV shows the corresponding content', async () => {
    const user = userEvent.setup()
    render(<ProfileApp />)

    await user.click(screen.getByRole('tab', { name: 'CV' }))

    expect(screen.getByRole('tab', { name: 'CV' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    expect(
      screen.getByText(
        'No work history yet. Apply to a job and complete an assignment to build your CV.',
        { exact: false },
      ),
    ).toBeInTheDocument()
  })

  it('CV lists completed assignment titles and application company/status', async () => {
    const user = userEvent.setup()
    gameStore.setState((state) => ({
      ...state,
      completedAssignmentIds: ['assign-1'],
      applications: [
        {
          id: 'app-job-1',
          jobId: 'job-1',
          companyName: 'Initech',
          status: 'submitted',
        },
      ],
    }))
    render(<ProfileApp />)

    await user.click(screen.getByRole('tab', { name: 'CV' }))

    expect(screen.getByText(assignment.title)).toBeInTheDocument()
    expect(screen.getByText('Initech')).toBeInTheDocument()
    expect(screen.getByText('submitted')).toBeInTheDocument()
  })

  it('CV skips a completed-assignment id with no matching authored assignment', async () => {
    const user = userEvent.setup()
    gameStore.setState((state) => ({
      ...state,
      completedAssignmentIds: ['does-not-exist'],
      applications: [
        {
          id: 'app-job-1',
          jobId: 'job-1',
          companyName: 'Initech',
          status: 'submitted',
        },
      ],
    }))
    render(<ProfileApp />)

    await user.click(screen.getByRole('tab', { name: 'CV' }))

    expect(
      screen.getByText('No assignments completed yet.'),
    ).toBeInTheDocument()
  })

  it('Skills aggregates the distinct concepts required by completed assignments', async () => {
    const user = userEvent.setup()
    gameStore.setState((state) => ({
      ...state,
      completedAssignmentIds: ['assign-1'],
    }))
    render(<ProfileApp />)

    await user.click(screen.getByRole('tab', { name: 'Skills' }))

    for (const concept of assignment.validation.requiredConcepts ?? []) {
      expect(screen.getByText(concept)).toBeInTheDocument()
    }
  })

  it('a repeated completed-assignment id does not duplicate its concepts', async () => {
    const user = userEvent.setup()
    gameStore.setState((state) => ({
      ...state,
      completedAssignmentIds: ['assign-1', 'assign-1'],
    }))
    render(<ProfileApp />)

    await user.click(screen.getByRole('tab', { name: 'Skills' }))

    expect(screen.getAllByText('join')).toHaveLength(1)
  })

  it('Skills shows an empty state when no assignments are completed', async () => {
    const user = userEvent.setup()
    render(<ProfileApp />)

    await user.click(screen.getByRole('tab', { name: 'Skills' }))

    expect(
      screen.getByText('Complete an assignment to demonstrate skills here.'),
    ).toBeInTheDocument()
  })
})
