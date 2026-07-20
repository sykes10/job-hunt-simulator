import type { QueryResult } from '@/sql/engine/sql-engine'

export interface ResultComparisonOptions {
  ordered: boolean
}

function rowKey(row: unknown[]): string {
  return JSON.stringify(row)
}

function sortedRowKeys(rows: unknown[][]): string[] {
  return rows.map(rowKey).sort()
}

/**
 * Compares two query results by shape and content, not by query text
 * (architecture 10.5) — multiple queries can produce the same correct answer.
 */
export function compareQueryResults(
  actual: QueryResult,
  expected: QueryResult,
  { ordered }: ResultComparisonOptions,
): boolean {
  if (actual.columns.length !== expected.columns.length) return false
  if (actual.rows.length !== expected.rows.length) return false

  const namesMatch = actual.columns.every(
    (column, index) => column.name === expected.columns[index]?.name,
  )
  if (!namesMatch) return false

  if (ordered) {
    return actual.rows.every(
      (row, index) => rowKey(row) === rowKey(expected.rows[index] ?? []),
    )
  }

  const actualKeys = sortedRowKeys(actual.rows)
  const expectedKeys = sortedRowKeys(expected.rows)
  return actualKeys.every((key, index) => key === expectedKeys[index])
}
