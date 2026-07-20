export interface QueryResultColumn {
  name: string
  type: string
}

export interface QueryResult {
  columns: QueryResultColumn[]
  rows: unknown[][]
  executionTimeMs: number
}

export interface SqlEngine {
  initialise(): Promise<void>
  loadChallenge(input: { schemaSql: string; seedSql: string }): Promise<void>
  execute(query: string): Promise<QueryResult>
  reset(): Promise<void>
  dispose(): Promise<void>
}
