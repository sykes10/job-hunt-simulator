import { describe, expect, it } from 'vitest'
import { assignments } from '@/content/assignments/assignments'
import { parseSchemaTables } from './schema-sql-parser'

describe('parseSchemaTables', () => {
  it('parses a single table with simple column types', () => {
    const tables = parseSchemaTables(
      'CREATE TABLE t (id INTEGER, name VARCHAR);',
    )

    expect(tables).toEqual([{ name: 't', columns: ['id', 'name'] }])
  })

  it('parses multiple tables', () => {
    const tables = parseSchemaTables(`
      CREATE TABLE a (id INTEGER);
      CREATE TABLE b (id INTEGER, a_id INTEGER);
    `)

    expect(tables).toEqual([
      { name: 'a', columns: ['id'] },
      { name: 'b', columns: ['id', 'a_id'] },
    ])
  })

  it('does not split on commas inside a column type like DECIMAL(10, 2)', () => {
    const tables = parseSchemaTables(
      'CREATE TABLE t (id INTEGER, amount DECIMAL(10, 2));',
    )

    expect(tables).toEqual([{ name: 't', columns: ['id', 'amount'] }])
  })

  it('parses the authored assign-1 schema', () => {
    const assign1 = assignments.find((a) => a.id === 'assign-1')
    if (!assign1) throw new Error('Expected assign-1 to exist')

    const tables = parseSchemaTables(assign1.database.schemaSql)

    expect(tables.map((table) => table.name)).toEqual(['customers', 'orders'])
  })
})
