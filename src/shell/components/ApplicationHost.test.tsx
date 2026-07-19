import { render, screen } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { resetGameStore } from '@/game/stores/game.store'
import { openApp, resetDesktopStore } from '@/shell/stores/desktop.store'
import { ApplicationHost } from './ApplicationHost'

describe('ApplicationHost', () => {
  beforeEach(() => {
    resetDesktopStore()
    resetGameStore()
  })

  it('renders nothing when no application is active', () => {
    const { container } = render(<ApplicationHost />)

    expect(container).toBeEmptyDOMElement()
  })

  it('mounts the active application from the registry inside the frame', async () => {
    openApp('email')

    render(<ApplicationHost />)

    expect(
      await screen.findByRole('region', { name: 'Email' }),
    ).toBeInTheDocument()
    expect(await screen.findByText('Your inbox is empty.')).toBeInTheDocument()
  })
})
