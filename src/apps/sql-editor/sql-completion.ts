import type { ParsedTable } from './schema-sql-parser'

export interface SchemaCompletionItem {
  label: string
  insertText: string
  kind: 'table' | 'column'
  detail?: string
}

/** Builds table/column completion suggestions from the loaded challenge's schema. */
export function buildSchemaCompletionItems(
  tables: ParsedTable[],
): SchemaCompletionItem[] {
  const tableItems: SchemaCompletionItem[] = tables.map((table) => ({
    label: table.name,
    insertText: table.name,
    kind: 'table',
  }))
  const columnItems: SchemaCompletionItem[] = tables.flatMap((table) =>
    table.columns.map((column) => ({
      label: column,
      insertText: column,
      kind: 'column' as const,
      detail: table.name,
    })),
  )
  return [...tableItems, ...columnItems]
}
