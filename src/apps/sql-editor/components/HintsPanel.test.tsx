import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { HintsPanel } from './HintsPanel'

describe('HintsPanel', () => {
  it('renders nothing when there are no hints', () => {
    const { container } = render(
      <HintsPanel hints={[]} revealedCount={0} onRevealNext={vi.fn()} />,
    )

    expect(container).toBeEmptyDOMElement()
  })

  it('shows only the revealed hints, and a reveal control while more remain', () => {
    render(
      <HintsPanel
        hints={['first', 'second', 'third']}
        revealedCount={1}
        onRevealNext={vi.fn()}
      />,
    )

    expect(screen.getByText('first')).toBeInTheDocument()
    expect(screen.queryByText('second')).not.toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Show next hint' }),
    ).toBeInTheDocument()
  })

  it('calls onRevealNext when the button is clicked', async () => {
    const user = userEvent.setup()
    const onRevealNext = vi.fn()
    render(
      <HintsPanel
        hints={['first']}
        revealedCount={0}
        onRevealNext={onRevealNext}
      />,
    )

    await user.click(screen.getByRole('button', { name: 'Show hint' }))

    expect(onRevealNext).toHaveBeenCalledOnce()
  })

  it('shows no reveal control once every hint is revealed', () => {
    render(
      <HintsPanel
        hints={['first', 'second']}
        revealedCount={2}
        onRevealNext={vi.fn()}
      />,
    )

    expect(screen.getByText('first')).toBeInTheDocument()
    expect(screen.getByText('second')).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })
})
