import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { desktopStore, resetDesktopStore } from '@/shell/stores/desktop.store'
import { DesktopIcons } from './DesktopIcons'

describe('DesktopIcons', () => {
  beforeEach(() => {
    resetDesktopStore()
  })

  it('renders an icon per showOnDesktop registry entry', () => {
    render(<DesktopIcons />)

    for (const title of ['Internet', 'Email', 'Profile', 'SQL Studio']) {
      expect(
        screen.getByRole('button', { name: `Open ${title}` }),
      ).toBeInTheDocument()
    }
  })

  it('opens the app when its icon is selected', async () => {
    const user = userEvent.setup()
    render(<DesktopIcons />)

    await user.click(screen.getByRole('button', { name: 'Open Email' }))

    expect(desktopStore.state.openedAppIds).toContain('email')
    expect(desktopStore.state.activeAppId).toBe('email')
  })
})
