import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { resetEmailStore } from '@/apps/email/email.store'
import { gameStore, resetGameStore } from '@/game/stores/game.store'
import { resetDesktopStore } from '@/shell/stores/desktop.store'
import { DesktopSurface } from './DesktopSurface'

describe('DesktopSurface', () => {
  beforeEach(() => {
    resetDesktopStore()
    resetEmailStore()
    resetGameStore()
  })

  it('boots with icons and taskbar but no application content', () => {
    render(<DesktopSurface />)

    expect(
      screen.getByRole('button', { name: 'Open Email' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('navigation', { name: 'Taskbar' }),
    ).toBeInTheDocument()
    expect(screen.queryByRole('region')).not.toBeInTheDocument()
  })

  it('preserves feature store state across close and reopen', async () => {
    const user = userEvent.setup()
    gameStore.setState((state) => ({
      ...state,
      emails: [
        {
          id: 'email-1',
          from: 'hr@initech.example',
          subject: 'Welcome',
          body: 'Hello there',
          read: false,
        },
      ],
    }))
    render(<DesktopSurface />)

    await user.click(screen.getByRole('button', { name: 'Open Email' }))
    await user.click(await screen.findByRole('button', { name: /Welcome/ }))
    expect(screen.getByRole('heading', { name: 'Welcome' })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Close Email' }))
    expect(
      screen.queryByRole('region', { name: 'Email' }),
    ).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Open Email' }))

    expect(
      await screen.findByRole('heading', { name: 'Welcome' }),
    ).toBeInTheDocument()
  })

  it('shows only one application at a time while keeping others in the taskbar', async () => {
    const user = userEvent.setup()
    render(<DesktopSurface />)

    await user.click(screen.getByRole('button', { name: 'Open Internet' }))
    expect(
      await screen.findByRole('region', { name: 'Internet' }),
    ).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Open Email' }))
    expect(
      await screen.findByRole('region', { name: 'Email' }),
    ).toBeInTheDocument()
    expect(
      screen.queryByRole('region', { name: 'Internet' }),
    ).not.toBeInTheDocument()

    const taskbar = screen.getByRole('navigation', { name: 'Taskbar' })
    expect(taskbar).toHaveTextContent('Internet')
    expect(taskbar).toHaveTextContent('Email')
  })
})
