import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import {
  desktopStore,
  openApp,
  resetDesktopStore,
} from '@/shell/stores/desktop.store'
import { DesktopTaskbar } from './DesktopTaskbar'

describe('DesktopTaskbar', () => {
  beforeEach(() => {
    resetDesktopStore()
  })

  it('lists opened apps and highlights the active one', () => {
    openApp('internet')
    openApp('email')

    render(<DesktopTaskbar />)

    expect(screen.getByRole('button', { name: 'Internet' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
    expect(screen.getByRole('button', { name: 'Email' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })

  it('activates an opened, inactive app on selection', async () => {
    const user = userEvent.setup()
    openApp('internet')
    openApp('email')
    render(<DesktopTaskbar />)

    await user.click(screen.getByRole('button', { name: 'Internet' }))

    expect(desktopStore.state.activeAppId).toBe('internet')
  })

  it('minimizes the active app on re-selection', async () => {
    const user = userEvent.setup()
    openApp('email')
    render(<DesktopTaskbar />)

    await user.click(screen.getByRole('button', { name: 'Email' }))

    expect(desktopStore.state.activeAppId).toBeNull()
    expect(desktopStore.state.openedAppIds).toContain('email')
  })
})
