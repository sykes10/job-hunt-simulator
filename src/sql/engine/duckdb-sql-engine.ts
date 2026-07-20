import { DuckDbWorkerClient } from './duckdb-worker-client'
import type { QueryResult, SqlEngine } from './sql-engine'

/**
 * `SqlEngine` implementation backed by DuckDB-Wasm running in a Web Worker
 * (ADR-011–014). Feature code depends only on `SqlEngine` and never
 * references this class or DuckDB directly.
 */
export class DuckDbSqlEngine implements SqlEngine {
  private readonly client: DuckDbWorkerClient

  constructor(client: DuckDbWorkerClient = new DuckDbWorkerClient()) {
    this.client = client
  }

  initialise(): Promise<void> {
    return this.client.initialise()
  }

  loadChallenge(input: { schemaSql: string; seedSql: string }): Promise<void> {
    return this.client.loadChallenge(input)
  }

  execute(query: string): Promise<QueryResult> {
    return this.client.execute(query)
  }

  reset(): Promise<void> {
    return this.client.reset()
  }

  dispose(): Promise<void> {
    return this.client.dispose()
  }
}
