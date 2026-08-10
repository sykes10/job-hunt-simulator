import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import type { SqlRunRecord } from '../sql-editor.types'
import { RunHistory } from './RunHistory'

const sampleResult = { columns: [], rows: [], executionTimeMs: 0 }

function makeRun(overrides: Partial<SqlRunRecord> = {}): SqlRunRecord {
  return {
    id: 'run-1',
    kind: 'run',
    sql: 'SELECT 1',
    result: sampleResult,
    error: null,
    ...overrides,
  }
}

describe('RunHistory', () => {
  it('renders nothing for zero or one runs', () => {
    const { container: empty } = render(
      <RunHistory runs={[]} selectedRunId={null} onSelect={vi.fn()} />,
    )
    expect(empty).toBeEmptyDOMElement()

    const { container: single } = render(
      <RunHistory runs={[makeRun()]} selectedRunId={null} onSelect={vi.fn()} />,
    )
    expect(single).toBeEmptyDOMElement()
  })

  it('renders a chip per run, most recent first, labeled by kind and ordinal', () => {
    const runs = [
      makeRun({ id: 'run-2', kind: 'submit' }),
      makeRun({ id: 'run-1', kind: 'run' }),
    ]
    render(<RunHistory runs={runs} selectedRunId={null} onSelect={vi.fn()} />)

    expect(screen.getByRole('tab', { name: 'Submit 2' })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Run 1' })).toBeInTheDocument()
  })

  it('marks the latest run selected when selectedRunId is null', () => {
    const runs = [makeRun({ id: 'run-2' }), makeRun({ id: 'run-1' })]
    render(<RunHistory runs={runs} selectedRunId={null} onSelect={vi.fn()} />)

    expect(screen.getAllByRole('tab')[0]).toHaveAttribute(
      'aria-selected',
      'true',
    )
    expect(screen.getAllByRole('tab')[1]).toHaveAttribute(
      'aria-selected',
      'false',
    )
  })

  it('calls onSelect with the clicked run id', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    const runs = [makeRun({ id: 'run-2' }), makeRun({ id: 'run-1' })]
    render(<RunHistory runs={runs} selectedRunId={null} onSelect={onSelect} />)

    await user.click(screen.getByRole('tab', { name: 'Run 1' }))

    expect(onSelect).toHaveBeenCalledWith('run-1')
  })
})
