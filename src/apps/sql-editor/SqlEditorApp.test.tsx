import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { assignments } from '@/content/assignments/assignments'
import { dispatchGameEvent } from '@/game/events/game-event-coordinator'
import {
  gameStore,
  resetGameStore,
  setActiveAssignment,
} from '@/game/stores/game.store'
import { desktopStore, resetDesktopStore } from '@/shell/stores/desktop.store'
import type { QueryResult, SqlEngine } from '@/sql/engine/sql-engine'
import SqlEditorApp from './SqlEditorApp'
import {
  initializeSqlEditorPersistedState,
  resetSqlEditorStore,
} from './sql-editor.store'

const assign1 = assignments.find((a) => a.id === 'assign-1')
if (!assign1) throw new Error('Expected assign-1 to exist')

const fakeEngine: SqlEngine = {
  initialise: vi.fn(async () => {}),
  loadChallenge: vi.fn(async () => {}),
  execute: vi.fn(async (_query: string) => ({
    columns: [],
    rows: [],
    executionTimeMs: 0,
  })),
  reset: vi.fn(async () => {}),
  dispose: vi.fn(async () => {}),
}

vi.mock('@/sql/engine/duckdb-sql-engine', () => ({
  DuckDbSqlEngine: vi.fn(function DuckDbSqlEngineStub() {
    return fakeEngine
  }),
}))

vi.mock('@monaco-editor/react', () => ({
  default: ({
    value,
    onChange,
  }: {
    value: string
    onChange: (value: string) => void
  }) => (
    <textarea
      aria-label="Query"
      value={value}
      onChange={(event) => onChange(event.target.value)}
    />
  ),
}))

function setExecuteResult(result: QueryResult): void {
  vi.mocked(fakeEngine.execute).mockImplementation(async () => result)
}

function setExecuteImpl(impl: (query: string) => Promise<QueryResult>): void {
  vi.mocked(fakeEngine.execute).mockImplementation(impl)
}

describe('SqlEditorApp', () => {
  beforeEach(() => {
    resetGameStore()
    resetDesktopStore()
    resetSqlEditorStore()
    vi.mocked(fakeEngine.execute).mockClear()
    vi.mocked(fakeEngine.loadChallenge).mockClear()
    setExecuteResult({ columns: [], rows: [], executionTimeMs: 0 })
  })

  it('renders an empty state when there is no active assignment', () => {
    render(<SqlEditorApp />)

    expect(screen.getByText('No assignment selected.')).toBeInTheDocument()
  })

  it('loads and renders the active challenge instructions, with the Schema tab active by default', async () => {
    setActiveAssignment('assign-1')

    render(<SqlEditorApp />)

    expect(
      await screen.findByRole('heading', { name: assign1.title }),
    ).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Schema' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    expect(screen.getByText('customers')).toBeInTheDocument()
    expect(screen.getByText('orders')).toBeInTheDocument()
  })

  it('the Data tab shows sample rows queried from the seeded database', async () => {
    const user = userEvent.setup()
    setActiveAssignment('assign-1')
    setExecuteImpl(async (query) => {
      if (query.includes('LIMIT 5')) {
        return {
          columns: [{ name: 'name', type: 'VARCHAR' }],
          rows: [['Acme Corp']],
          executionTimeMs: 0,
        }
      }
      return { columns: [], rows: [], executionTimeMs: 0 }
    })
    render(<SqlEditorApp />)
    await screen.findByRole('heading', { name: assign1.title })

    await user.click(screen.getByRole('tab', { name: 'Data' }))

    expect(
      (await screen.findAllByRole('cell', { name: 'Acme Corp' })).length,
    ).toBeGreaterThan(0)
  })

  it('running a query renders the result table', async () => {
    const user = userEvent.setup()
    setActiveAssignment('assign-1')
    setExecuteImpl(async (query) => {
      if (query.includes('LIMIT 5')) {
        return { columns: [], rows: [], executionTimeMs: 0 }
      }
      return {
        columns: [{ name: 'id', type: 'INTEGER' }],
        rows: [[1]],
        executionTimeMs: 1,
      }
    })
    render(<SqlEditorApp />)
    await screen.findByRole('heading', { name: assign1.title })

    await user.click(screen.getByRole('button', { name: 'Run' }))

    expect(
      await screen.findByRole('columnheader', { name: 'id' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('cell', { name: '1' })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Output' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
  })

  it('running an invalid query renders the error state', async () => {
    const user = userEvent.setup()
    setActiveAssignment('assign-1')
    setExecuteImpl(async () => {
      throw new Error('syntax error')
    })
    render(<SqlEditorApp />)
    await screen.findByRole('heading', { name: assign1.title })

    await user.click(screen.getByRole('button', { name: 'Run' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('syntax error')
  })

  it('submitting a correct query completes the assignment and shows success feedback', async () => {
    const user = userEvent.setup()
    setActiveAssignment('assign-1')
    const matchingResult: QueryResult = {
      columns: [{ name: 'customer_name', type: 'VARCHAR' }],
      rows: [['Acme Corp']],
      executionTimeMs: 0,
    }
    setExecuteResult(matchingResult)
    render(<SqlEditorApp />)
    await screen.findByRole('heading', { name: assign1.title })

    await user.click(screen.getByRole('button', { name: 'Submit' }))

    expect(
      await screen.findByText('Correct! Assignment complete.'),
    ).toBeInTheDocument()
    expect(gameStore.state.completedAssignmentIds).toContain('assign-1')
  })

  it('submitting a correct query for an assignment mapped to a job advances the application, career level, and sends an outcome email', async () => {
    const user = userEvent.setup()
    dispatchGameEvent({
      type: 'job-applied',
      jobId: 'job-initech-junior-analyst',
    })
    setActiveAssignment('assign-1')
    const matchingResult: QueryResult = {
      columns: [{ name: 'customer_name', type: 'VARCHAR' }],
      rows: [['Acme Corp']],
      executionTimeMs: 0,
    }
    setExecuteResult(matchingResult)
    render(<SqlEditorApp />)
    await screen.findByRole('heading', { name: assign1.title })

    await user.click(screen.getByRole('button', { name: 'Submit' }))
    await screen.findByText('Correct! Assignment complete.')

    expect(gameStore.state.applications).toEqual([
      expect.objectContaining({
        jobId: 'job-initech-junior-analyst',
        status: 'offer',
      }),
    ])
    expect(gameStore.state.careerLevel).toBe('junior')
    expect(gameStore.state.emails).toHaveLength(2)
    expect(desktopStore.state.notifications).toHaveLength(2)
  })

  it('submitting an incorrect query does not complete the assignment', async () => {
    const user = userEvent.setup()
    setActiveAssignment('assign-1')
    let call = 0
    setExecuteImpl(async (query) => {
      if (query.includes('LIMIT 5')) {
        return { columns: [], rows: [], executionTimeMs: 0 }
      }
      call += 1
      return {
        columns: [{ name: 'customer_name', type: 'VARCHAR' }],
        rows: [[call === 1 ? 'Wrong Corp' : 'Acme Corp']],
        executionTimeMs: 0,
      }
    })
    render(<SqlEditorApp />)
    await screen.findByRole('heading', { name: assign1.title })

    await user.click(screen.getByRole('button', { name: 'Submit' }))

    expect(
      await screen.findByText(
        "Not quite — results don't match yet. Try again.",
      ),
    ).toBeInTheDocument()
    expect(gameStore.state.completedAssignmentIds).not.toContain('assign-1')
    expect(screen.getByRole('cell', { name: 'Wrong Corp' })).toBeInTheDocument()
  })

  it('restores a saved draft into the editor on mount', async () => {
    initializeSqlEditorPersistedState({
      draftsByChallengeId: { 'assign-1': 'SELECT * FROM customers' },
      attemptsByChallengeId: {},
    })
    setActiveAssignment('assign-1')

    render(<SqlEditorApp />)

    expect(await screen.findByRole('textbox', { name: 'Query' })).toHaveValue(
      'SELECT * FROM customers',
    )
  })

  it('reset clears the draft without changing attempt count or completion', async () => {
    const user = userEvent.setup()
    setActiveAssignment('assign-1')
    let call = 0
    setExecuteImpl(async (query) => {
      if (query.includes('LIMIT 5')) {
        return { columns: [], rows: [], executionTimeMs: 0 }
      }
      call += 1
      return {
        columns: [{ name: 'customer_name', type: 'VARCHAR' }],
        rows: [[call === 1 ? 'Wrong Corp' : 'Acme Corp']],
        executionTimeMs: 0,
      }
    })
    render(<SqlEditorApp />)
    await screen.findByRole('heading', { name: assign1.title })

    const editor = screen.getByRole('textbox', { name: 'Query' })
    await user.type(editor, 'SELECT 1')
    await user.click(screen.getByRole('button', { name: 'Submit' }))
    await screen.findByText("Not quite — results don't match yet. Try again.")

    await user.click(screen.getByRole('button', { name: 'Reset' }))

    await waitFor(() => expect(editor).toHaveValue(''))
    expect(gameStore.state.completedAssignmentIds).not.toContain('assign-1')
    expect(screen.getByText('Run a query to see results.')).toBeInTheDocument()
  })

  it('running two queries keeps both in history and lets you switch between them', async () => {
    const user = userEvent.setup()
    setActiveAssignment('assign-1')
    setExecuteImpl(async (query) => {
      if (query.includes('LIMIT 5')) {
        return { columns: [], rows: [], executionTimeMs: 0 }
      }
      if (query.includes('customers')) {
        return {
          columns: [{ name: 'name', type: 'VARCHAR' }],
          rows: [['Acme Corp']],
          executionTimeMs: 0,
        }
      }
      return {
        columns: [{ name: 'name', type: 'VARCHAR' }],
        rows: [['Globex Inc']],
        executionTimeMs: 0,
      }
    })
    render(<SqlEditorApp />)
    await screen.findByRole('heading', { name: assign1.title })
    const editor = screen.getByRole('textbox', { name: 'Query' })

    await user.type(editor, 'SELECT * FROM customers')
    await user.click(screen.getByRole('button', { name: 'Run' }))
    await screen.findByRole('cell', { name: 'Acme Corp' })

    await user.clear(editor)
    await user.type(editor, 'SELECT * FROM orders')
    await user.click(screen.getByRole('button', { name: 'Run' }))
    await screen.findByRole('cell', { name: 'Globex Inc' })

    expect(screen.getByRole('tab', { name: 'Run 1' })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Run 2' })).toBeInTheDocument()

    await user.click(screen.getByRole('tab', { name: 'Run 1' }))

    expect(screen.getByRole('cell', { name: 'Acme Corp' })).toBeInTheDocument()
    expect(
      screen.queryByRole('cell', { name: 'Globex Inc' }),
    ).not.toBeInTheDocument()
  })
})
