import { describe, expect, it } from 'vitest'
import { assignments } from '@/content/assignments/assignments'
import type { QueryResult, SqlEngine } from '@/sql/engine/sql-engine'
import {
  findChallenge,
  loadChallenge,
  validateSubmission,
} from './challenge-runner'

const assign1 = assignments.find((challenge) => challenge.id === 'assign-1')
if (!assign1)
  throw new Error('Expected the assignments fixture to include assign-1')

function makeFakeEngine(queryResults: Record<string, QueryResult>): SqlEngine {
  const loadChallengeCalls: Array<{ schemaSql: string; seedSql: string }> = []
  return {
    initialise: async () => {},
    loadChallenge: async (input) => {
      loadChallengeCalls.push(input)
    },
    execute: async (query: string) => {
      const result = queryResults[query]
      if (!result) throw new Error(`Unexpected query: ${query}`)
      return result
    },
    reset: async () => {},
    dispose: async () => {},
  }
}

describe('findChallenge', () => {
  it('finds the authored assign-1 challenge', () => {
    expect(findChallenge('assign-1')).toBe(assign1)
  })

  it('returns undefined for an unknown id', () => {
    expect(findChallenge('does-not-exist')).toBeUndefined()
  })
})

describe('loadChallenge', () => {
  it('calls engine.loadChallenge with the challenge schema and seed SQL', async () => {
    const calls: Array<{ schemaSql: string; seedSql: string }> = []
    const engine: SqlEngine = {
      initialise: async () => {},
      loadChallenge: async (input) => {
        calls.push(input)
      },
      execute: async () => ({ columns: [], rows: [], executionTimeMs: 0 }),
      reset: async () => {},
      dispose: async () => {},
    }

    await loadChallenge(engine, assign1)

    expect(calls).toEqual([
      {
        schemaSql: assign1.database.schemaSql,
        seedSql: assign1.database.seedSql,
      },
    ])
  })
})

describe('validateSubmission', () => {
  const columns = [{ name: 'customer_name', type: 'VARCHAR' }]

  it('passes a query whose results match the expected query', async () => {
    const result: QueryResult = {
      columns,
      rows: [['Acme Corp']],
      executionTimeMs: 0,
    }
    const engine = makeFakeEngine({
      'SELECT name FROM customers': result,
      [assign1.validation.expectedQuery]: result,
    })

    const outcome = await validateSubmission(
      engine,
      'SELECT name FROM customers',
      assign1,
    )

    expect(outcome.correct).toBe(true)
  })

  it('fails a query whose results do not match the expected query', async () => {
    const engine = makeFakeEngine({
      'SELECT name FROM customers': {
        columns,
        rows: [['Wrong Corp']],
        executionTimeMs: 0,
      },
      [assign1.validation.expectedQuery]: {
        columns,
        rows: [['Acme Corp']],
        executionTimeMs: 0,
      },
    })

    const outcome = await validateSubmission(
      engine,
      'SELECT name FROM customers',
      assign1,
    )

    expect(outcome.correct).toBe(false)
    expect(outcome.playerResult.rows).toEqual([['Wrong Corp']])
  })
})
