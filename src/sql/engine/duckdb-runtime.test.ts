import { describe, expect, it, vi } from 'vitest'
import { DuckDbRuntime } from './duckdb-runtime'

interface FakeArrowTable {
  schema: { fields: Array<{ name: string; type: unknown }> }
  toArray(): Record<string, unknown>[]
}

function fakeTable(
  rows: Record<string, unknown>[],
  fieldNames: string[],
): FakeArrowTable {
  return {
    schema: { fields: fieldNames.map((name) => ({ name, type: 'INTEGER' })) },
    toArray: () => rows,
  }
}

function makeFakeDb(queryImpl: (sql: string) => FakeArrowTable) {
  const close = vi.fn(async () => {})
  const connection = {
    query: vi.fn(async (sql: string) => queryImpl(sql)),
    close,
  }
  const connect = vi.fn(async () => connection)
  const reset = vi.fn(async () => null)
  const terminate = vi.fn(async () => {})
  // biome-ignore lint/suspicious/noExplicitAny: minimal fake matching the AsyncDuckDB surface DuckDbRuntime calls
  const db: any = { connect, reset, terminate }
  return { db, connection, connect, reset, terminate }
}

describe('DuckDbRuntime', () => {
  it('executes a query and returns columns, rows and timing', async () => {
    const { db } = makeFakeDb(() =>
      fakeTable([{ id: 1, name: 'a' }], ['id', 'name']),
    )
    const runtime = new DuckDbRuntime(db)
    await runtime.connect()

    const result = await runtime.execute('SELECT * FROM t')

    expect(result.columns).toEqual([
      { name: 'id', type: 'INTEGER' },
      { name: 'name', type: 'INTEGER' },
    ])
    expect(result.rows).toEqual([[1, 'a']])
    expect(result.executionTimeMs).toBeGreaterThanOrEqual(0)
  })

  it('loadChallenge resets then executes schema SQL followed by seed SQL', async () => {
    const executed: string[] = []
    const { db, reset } = makeFakeDb((sql) => {
      executed.push(sql)
      return fakeTable([], [])
    })
    const runtime = new DuckDbRuntime(db)
    await runtime.connect()

    await runtime.loadChallenge({
      schemaSql: 'CREATE TABLE t (id INT)',
      seedSql: 'INSERT INTO t VALUES (1)',
    })

    expect(reset).toHaveBeenCalledTimes(1)
    expect(executed).toEqual([
      'CREATE TABLE t (id INT)',
      'INSERT INTO t VALUES (1)',
    ])
  })

  it('reset closes the prior connection and opens a fresh one', async () => {
    const { db, connect } = makeFakeDb(() => fakeTable([], []))
    const runtime = new DuckDbRuntime(db)
    await runtime.connect()

    await runtime.reset()

    expect(connect).toHaveBeenCalledTimes(2)
  })

  it('dispose closes the connection and terminates the underlying db', async () => {
    const { db, connection, terminate } = makeFakeDb(() => fakeTable([], []))
    const runtime = new DuckDbRuntime(db)
    await runtime.connect()

    await runtime.dispose()

    expect(connection.close).toHaveBeenCalledTimes(1)
    expect(terminate).toHaveBeenCalledTimes(1)
  })

  it('throws if execute is called before connecting', async () => {
    const { db } = makeFakeDb(() => fakeTable([], []))
    const runtime = new DuckDbRuntime(db)

    await expect(runtime.execute('SELECT 1')).rejects.toThrow('not connected')
  })
})
