import { describe, expect, it, vi } from 'vitest'
import { DuckDbSqlEngine } from './duckdb-sql-engine'
import type { DuckDbWorkerClient } from './duckdb-worker-client'

function makeFakeClient(): DuckDbWorkerClient {
  return {
    initialise: vi.fn(async () => {}),
    loadChallenge: vi.fn(async () => {}),
    execute: vi.fn(async () => ({ columns: [], rows: [], executionTimeMs: 0 })),
    reset: vi.fn(async () => {}),
    dispose: vi.fn(async () => {}),
    // biome-ignore lint/suspicious/noExplicitAny: minimal fake matching the DuckDbWorkerClient surface
  } as any
}

describe('DuckDbSqlEngine', () => {
  it('delegates every SqlEngine method to the worker client', async () => {
    const client = makeFakeClient()
    const engine = new DuckDbSqlEngine(client)

    await engine.initialise()
    await engine.loadChallenge({ schemaSql: 'a', seedSql: 'b' })
    await engine.execute('SELECT 1')
    await engine.reset()
    await engine.dispose()

    expect(client.initialise).toHaveBeenCalledTimes(1)
    expect(client.loadChallenge).toHaveBeenCalledWith({
      schemaSql: 'a',
      seedSql: 'b',
    })
    expect(client.execute).toHaveBeenCalledWith('SELECT 1')
    expect(client.reset).toHaveBeenCalledTimes(1)
    expect(client.dispose).toHaveBeenCalledTimes(1)
  })
})
