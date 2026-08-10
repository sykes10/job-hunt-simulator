import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Mail } from 'lucide-react'
import { lazy } from 'react'
import { beforeEach, describe, expect, it } from 'vitest'
import type { DesktopAppDefinition } from '@/shell/desktop.types'
import {
  desktopStore,
  openApp,
  resetDesktopStore,
} from '@/shell/stores/desktop.store'
import { ApplicationFrame } from './ApplicationFrame'

function makeDefinition(
  overrides: Partial<DesktopAppDefinition> = {},
): DesktopAppDefinition {
  return {
    id: 'email',
    title: 'Email',
    icon: Mail,
    accent: 'email',
    component: lazy(async () => ({ default: () => null })),
    canClose: true,
    showOnDesktop: true,
    showOnTaskbar: true,
    ...overrides,
  }
}

describe('ApplicationFrame', () => {
  beforeEach(() => {
    resetDesktopStore()
  })

  it('shows title, minimize and close controls for a closable app', () => {
    render(
      <ApplicationFrame application={makeDefinition()}>
        content
      </ApplicationFrame>,
    )

    expect(screen.getByRole('heading', { name: 'Email' })).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Minimize Email' }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Close Email' }),
    ).toBeInTheDocument()
    expect(screen.getByText('content')).toBeInTheDocument()
  })

  it('hides the close control when canClose is false', () => {
    render(
      <ApplicationFrame application={makeDefinition({ canClose: false })}>
        content
      </ApplicationFrame>,
    )

    expect(
      screen.queryByRole('button', { name: 'Close Email' }),
    ).not.toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Minimize Email' }),
    ).toBeInTheDocument()
  })

  it('minimize control minimizes the active application', async () => {
    const user = userEvent.setup()
    openApp('email')
    render(
      <ApplicationFrame application={makeDefinition()}>
        content
      </ApplicationFrame>,
    )

    await user.click(screen.getByRole('button', { name: 'Minimize Email' }))

    expect(desktopStore.state.activeAppId).toBeNull()
    expect(desktopStore.state.openedAppIds).toContain('email')
  })

  it('close control closes the application', async () => {
    const user = userEvent.setup()
    openApp('email')
    render(
      <ApplicationFrame application={makeDefinition()}>
        content
      </ApplicationFrame>,
    )

    await user.click(screen.getByRole('button', { name: 'Close Email' }))

    expect(desktopStore.state.openedAppIds).not.toContain('email')
    expect(desktopStore.state.activeAppId).toBeNull()
  })
})
