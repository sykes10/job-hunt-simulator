import duckdb from 'duckdb'
import { describe, expect, it } from 'vitest'
import { assignments } from './assignments'

function exec(db: duckdb.Database, sql: string): Promise<void> {
  return new Promise((resolve, reject) => {
    db.exec(sql, (err) => (err ? reject(err) : resolve()))
  })
}

function all(db: duckdb.Database, sql: string): Promise<duckdb.TableData> {
  return new Promise((resolve, reject) => {
    db.all(sql, (err, rows) => (err ? reject(err) : resolve(rows)))
  })
}

/**
 * Real (non-mocked) execution against DuckDB's native bindings — the SQL
 * Editor's own tests always mock SqlEngine, so this is the only place a
 * broken hand-authored schema/seed/expectedQuery gets caught.
 */
describe('assignments SQL executes against a real engine', () => {
  for (const challenge of assignments) {
    it(`${challenge.id}: schema, seed, and expected query all execute`, async () => {
      const db = new duckdb.Database(':memory:')
      try {
        await exec(db, challenge.database.schemaSql)
        await exec(db, challenge.database.seedSql)
        const rows = await all(db, challenge.validation.expectedQuery)
        expect(rows).toBeDefined()
      } finally {
        db.close()
      }
    })
  }
})
