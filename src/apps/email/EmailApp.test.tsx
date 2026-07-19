import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { gameStore, resetGameStore } from '@/game/stores/game.store'
import type { GameEmail } from '@/game/types/game.types'
import { desktopStore, resetDesktopStore } from '@/shell/stores/desktop.store'
import EmailApp from './EmailApp'
import { resetEmailStore } from './email.store'

function seedEmails(emails: GameEmail[]): void {
  gameStore.setState((state) => ({ ...state, emails }))
}

describe('EmailApp', () => {
  beforeEach(() => {
    resetGameStore()
    resetDesktopStore()
    resetEmailStore()
  })

  it('renders every email in the inbox', () => {
    seedEmails([
      {
        id: 'email-1',
        from: 'hr@initech.example',
        subject: 'Welcome',
        body: 'Hello there',
        read: false,
      },
      {
        id: 'email-2',
        from: 'hiring@umbrella.example',
        subject: 'Assignment ready',
        body: 'Complete this',
        read: true,
      },
    ])

    render(<EmailApp />)

    expect(screen.getByText('Welcome')).toBeInTheDocument()
    expect(screen.getByText('hr@initech.example')).toBeInTheDocument()
    expect(screen.getByText('Assignment ready')).toBeInTheDocument()
    expect(screen.getByText('hiring@umbrella.example')).toBeInTheDocument()
  })

  it('renders an empty-inbox state and no detail view when there are no emails', () => {
    seedEmails([])

    render(<EmailApp />)

    expect(screen.getByText('Your inbox is empty.')).toBeInTheDocument()
    expect(screen.queryByRole('heading', { level: 2 })).not.toBeInTheDocument()
  })

  it('selecting an unread email shows its detail and marks it read', async () => {
    const user = userEvent.setup()
    seedEmails([
      {
        id: 'email-1',
        from: 'hr@initech.example',
        subject: 'Welcome',
        body: 'Hello there',
        read: false,
      },
    ])
    render(<EmailApp />)

    await user.click(screen.getByRole('button', { name: /Welcome/ }))

    expect(screen.getByRole('heading', { name: 'Welcome' })).toBeInTheDocument()
    expect(screen.getByText('Hello there')).toBeInTheDocument()
    expect(gameStore.state.emails[0]?.read).toBe(true)
  })

  it('marking the open email unread updates the game store and the inbox indicator', async () => {
    const user = userEvent.setup()
    seedEmails([
      {
        id: 'email-1',
        from: 'hr@initech.example',
        subject: 'Welcome',
        body: 'Hello there',
        read: true,
      },
    ])
    render(<EmailApp />)

    await user.click(screen.getByRole('button', { name: /Welcome/ }))
    await user.click(screen.getByRole('button', { name: 'Mark unread' }))

    expect(gameStore.state.emails[0]?.read).toBe(false)
    expect(
      screen.queryByRole('button', { name: 'Mark unread' }),
    ).not.toBeInTheDocument()
  })

  it('an email with an action navigates to the destination on click', async () => {
    const user = userEvent.setup()
    seedEmails([
      {
        id: 'email-1',
        from: 'hr@initech.example',
        subject: 'Assignment ready',
        body: 'A take-home awaits',
        read: false,
        action: {
          label: 'Open assignment',
          destination: { appId: 'sql-editor', assignmentId: 'assign-1' },
        },
      },
    ])
    render(<EmailApp />)

    await user.click(screen.getByRole('button', { name: /Assignment ready/ }))
    await user.click(screen.getByRole('button', { name: 'Open assignment' }))

    expect(gameStore.state.activeAssignmentId).toBe('assign-1')
    expect(desktopStore.state.activeAppId).toBe('sql-editor')
  })

  it('an email without an action renders no action button', async () => {
    const user = userEvent.setup()
    seedEmails([
      {
        id: 'email-1',
        from: 'hr@initech.example',
        subject: 'Welcome',
        body: 'Hello there',
        read: false,
      },
    ])
    render(<EmailApp />)

    await user.click(screen.getByRole('button', { name: /Welcome/ }))

    expect(
      screen.queryByRole('button', { name: 'Open assignment' }),
    ).not.toBeInTheDocument()
  })
})
