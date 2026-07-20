import type { AsyncDuckDB, AsyncDuckDBConnection } from '@duckdb/duckdb-wasm'
import type { QueryResult } from './sql-engine'

type ArrowTable = Awaited<ReturnType<AsyncDuckDBConnection['query']>>

function toQueryResult(
  table: ArrowTable,
  executionTimeMs: number,
): QueryResult {
  const columns = table.schema.fields.map((field) => ({
    name: field.name,
    type: String(field.type),
  }))
  const rows = table
    .toArray()
    .map((row) =>
      columns.map((column) => (row as Record<string, unknown>)[column.name]),
    )
  return { columns, rows, executionTimeMs }
}

/**
 * Thin wrapper around an already-instantiated `AsyncDuckDB` (ADR-012/013):
 * the same class runs inside the browser worker in production and directly
 * in Node for tests, since `AsyncDuckDB`'s shape is identical either way —
 * only how its underlying worker/wasm bundle was constructed differs.
 */
export class DuckDbRuntime {
  private readonly db: AsyncDuckDB
  private connection: AsyncDuckDBConnection | null = null

  constructor(db: AsyncDuckDB) {
    this.db = db
  }

  async connect(): Promise<void> {
    this.connection = await this.db.connect()
  }

  async loadChallenge({
    schemaSql,
    seedSql,
  }: {
    schemaSql: string
    seedSql: string
  }): Promise<void> {
    await this.reset()
    await this.execute(schemaSql)
    await this.execute(seedSql)
  }

  async execute(query: string): Promise<QueryResult> {
    if (!this.connection) throw new Error('DuckDbRuntime is not connected')
    const start = performance.now()
    const table = await this.connection.query(query)
    return toQueryResult(table, performance.now() - start)
  }

  async reset(): Promise<void> {
    await this.connection?.close()
    await this.db.reset()
    this.connection = await this.db.connect()
  }

  async dispose(): Promise<void> {
    await this.connection?.close()
    this.connection = null
    await this.db.terminate()
  }
}
