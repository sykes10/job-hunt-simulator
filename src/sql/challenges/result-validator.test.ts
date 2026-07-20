import { describe, expect, it } from 'vitest'
import type { QueryResult } from '@/sql/engine/sql-engine'
import { compareQueryResults } from './result-validator'

function makeResult(
  rows: unknown[][],
  columns = [{ name: 'id', type: 'INTEGER' }],
): QueryResult {
  return { columns, rows, executionTimeMs: 0 }
}

describe('compareQueryResults', () => {
  it('passes when ordered results match exactly', () => {
    const actual = makeResult([[1], [2]])
    const expected = makeResult([[1], [2]])

    expect(compareQueryResults(actual, expected, { ordered: true })).toBe(true)
  })

  it('fails when ordered results are in a different order', () => {
    const actual = makeResult([[2], [1]])
    const expected = makeResult([[1], [2]])

    expect(compareQueryResults(actual, expected, { ordered: true })).toBe(false)
  })

  it('passes when unordered results contain the same rows in a different order', () => {
    const actual = makeResult([[2], [1]])
    const expected = makeResult([[1], [2]])

    expect(compareQueryResults(actual, expected, { ordered: false })).toBe(true)
  })

  it('fails when columns differ', () => {
    const actual = makeResult([[1]], [{ name: 'other', type: 'INTEGER' }])
    const expected = makeResult([[1]], [{ name: 'id', type: 'INTEGER' }])

    expect(compareQueryResults(actual, expected, { ordered: true })).toBe(false)
  })

  it('fails when row values differ', () => {
    const actual = makeResult([[1]])
    const expected = makeResult([[2]])

    expect(compareQueryResults(actual, expected, { ordered: true })).toBe(false)
  })
})
