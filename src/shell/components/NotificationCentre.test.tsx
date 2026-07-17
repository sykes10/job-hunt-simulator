import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { gameStore, resetGameStore } from '@/game/stores/game.store'
import {
  desktopStore,
  pushNotification,
  resetDesktopStore,
} from '@/shell/stores/desktop.store'
import { NotificationCentre } from './NotificationCentre'

describe('NotificationCentre', () => {
  beforeEach(() => {
    resetDesktopStore()
    resetGameStore()
  })

  it('renders nothing when there are no notifications', () => {
    const { container } = render(<NotificationCentre />)

    expect(container).toBeEmptyDOMElement()
  })

  it('renders pushed notifications and dismisses them', async () => {
    const user = userEvent.setup()
    pushNotification({
      id: 'n-1',
      title: 'New email',
      message: 'You have mail',
    })
    render(<NotificationCentre />)

    expect(screen.getByText('New email')).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Dismiss' }))

    expect(desktopStore.state.notifications).toEqual([])
  })

  it('navigates to the typed destination when a notification action is selected', async () => {
    const user = userEvent.setup()
    pushNotification({
      id: 'n-2',
      title: 'Assignment ready',
      message: 'A take-home awaits',
      action: {
        label: 'Open assignment',
        destination: { appId: 'sql-editor', assignmentId: 'assign-9' },
      },
    })
    render(<NotificationCentre />)

    await user.click(screen.getByRole('button', { name: 'Open assignment' }))

    expect(gameStore.state.activeAssignmentId).toBe('assign-9')
    expect(desktopStore.state.activeAppId).toBe('sql-editor')
    expect(desktopStore.state.notifications).toEqual([])
  })
})
