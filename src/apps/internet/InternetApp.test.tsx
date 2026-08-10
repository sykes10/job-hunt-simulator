import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { documentationPages } from '@/content/documentation/pages'
import { jobs } from '@/content/jobs/jobs'
import { gameStore, resetGameStore } from '@/game/stores/game.store'
import { desktopStore, resetDesktopStore } from '@/shell/stores/desktop.store'
import InternetApp from './InternetApp'
import { internetStore, resetInternetStore } from './internet.store'

describe('InternetApp', () => {
  beforeEach(() => {
    resetGameStore()
    resetDesktopStore()
    resetInternetStore()
  })

  it('renders every authored job in the Job Search tab', () => {
    render(<InternetApp />)

    for (const job of jobs) {
      expect(screen.getByText(job.title)).toBeInTheDocument()
      expect(screen.getByText(job.companyName)).toBeInTheDocument()
    }
  })

  it('selecting a job shows its detail and sets the selected resource', async () => {
    const user = userEvent.setup()
    const job = jobs[0]
    if (!job) throw new Error('expected at least one authored job')
    render(<InternetApp />)

    await user.click(
      screen.getByRole('button', { name: new RegExp(job.title) }),
    )

    expect(screen.getByRole('heading', { name: job.title })).toBeInTheDocument()
    expect(screen.getByText(job.description)).toBeInTheDocument()
    expect(internetStore.state.selectedResourceId).toBe(job.id)
  })

  it('clicking Apply records a submitted application and shows Applied', async () => {
    const user = userEvent.setup()
    const job = jobs[0]
    if (!job) throw new Error('expected at least one authored job')
    render(<InternetApp />)

    await user.click(
      screen.getByRole('button', { name: new RegExp(job.title) }),
    )
    await user.click(screen.getByRole('button', { name: 'Apply' }))

    expect(gameStore.state.applications).toEqual([
      {
        id: `app-${job.id}`,
        jobId: job.id,
        companyName: job.companyName,
        status: 'submitted',
      },
    ])
    expect(
      screen.queryByRole('button', { name: 'Apply' }),
    ).not.toBeInTheDocument()
    expect(screen.getAllByText('Applied').length).toBeGreaterThan(0)
  })

  it('clicking Apply on a job with an assignment sends a confirmation email and desktop notification', async () => {
    const user = userEvent.setup()
    const job = jobs.find((candidate) => candidate.assignmentId !== undefined)
    if (!job) throw new Error('expected a job with an assignmentId')
    render(<InternetApp />)

    await user.click(
      screen.getByRole('button', { name: new RegExp(job.title) }),
    )
    await user.click(screen.getByRole('button', { name: 'Apply' }))

    expect(gameStore.state.emails).toHaveLength(1)
    expect(gameStore.state.emails[0]?.action).toEqual({
      label: 'Open assignment',
      destination: { appId: 'sql-editor', assignmentId: job.assignmentId },
    })
    expect(desktopStore.state.notifications).toHaveLength(1)
  })

  it('renders no Apply action for a job already applied to', async () => {
    const user = userEvent.setup()
    const job = jobs[0]
    if (!job) throw new Error('expected at least one authored job')
    gameStore.setState((state) => ({
      ...state,
      applications: [
        {
          id: `app-${job.id}`,
          jobId: job.id,
          companyName: job.companyName,
          status: 'submitted',
        },
      ],
    }))
    render(<InternetApp />)

    await user.click(
      screen.getByRole('button', { name: new RegExp(job.title) }),
    )

    expect(
      screen.queryByRole('button', { name: 'Apply' }),
    ).not.toBeInTheDocument()
  })

  it('switching to Documentation renders every authored page and clears the selected resource', async () => {
    const user = userEvent.setup()
    const job = jobs[0]
    if (!job) throw new Error('expected at least one authored job')
    render(<InternetApp />)

    await user.click(
      screen.getByRole('button', { name: new RegExp(job.title) }),
    )
    expect(internetStore.state.selectedResourceId).toBe(job.id)

    await user.click(screen.getByRole('tab', { name: 'Documentation' }))

    for (const page of documentationPages) {
      expect(screen.getByText(page.title)).toBeInTheDocument()
    }
    expect(internetStore.state.selectedResourceId).toBeNull()
  })

  it('selecting a documentation page shows its title/body and sets the selected resource', async () => {
    const user = userEvent.setup()
    const page = documentationPages[0]
    if (!page) throw new Error('expected at least one authored doc page')
    render(<InternetApp />)

    await user.click(screen.getByRole('tab', { name: 'Documentation' }))
    await user.click(screen.getByRole('button', { name: page.title }))

    expect(
      screen.getByRole('heading', { name: page.title }),
    ).toBeInTheDocument()
    expect(screen.getByText(page.body)).toBeInTheDocument()
    expect(internetStore.state.selectedResourceId).toBe(page.id)
  })
})
