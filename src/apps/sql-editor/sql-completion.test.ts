import { describe, expect, it } from 'vitest'
import { buildSchemaCompletionItems } from './sql-completion'

describe('buildSchemaCompletionItems', () => {
  it('returns an empty array for no tables', () => {
    expect(buildSchemaCompletionItems([])).toEqual([])
  })

  it('builds a table item and a column item per column, tagged with the owning table', () => {
    const items = buildSchemaCompletionItems([
      { name: 'customers', columns: ['id', 'name'] },
      { name: 'orders', columns: ['id', 'amount'] },
    ])

    expect(items).toContainEqual({
      label: 'customers',
      insertText: 'customers',
      kind: 'table',
    })
    expect(items).toContainEqual({
      label: 'name',
      insertText: 'name',
      kind: 'column',
      detail: 'customers',
    })
    expect(items).toContainEqual({
      label: 'amount',
      insertText: 'amount',
      kind: 'column',
      detail: 'orders',
    })
    // Both tables' `id` columns are included, undeduplicated — each is tagged
    // with its own owning table via `detail`.
    expect(items.filter((item) => item.label === 'id')).toHaveLength(2)
  })
})
