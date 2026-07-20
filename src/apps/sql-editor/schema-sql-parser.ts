export interface ParsedTable {
  name: string
  columns: string[]
}

function splitTopLevel(text: string): string[] {
  const parts: string[] = []
  let depth = 0
  let current = ''
  for (const char of text) {
    if (char === '(') depth += 1
    if (char === ')') depth -= 1
    if (char === ',' && depth === 0) {
      parts.push(current)
      current = ''
    } else {
      current += char
    }
  }
  if (current.trim().length > 0) parts.push(current)
  return parts
}

/**
 * Parses table/column names out of authored `CREATE TABLE` SQL for the
 * schema browser — not a general SQL parser, just enough for the simple
 * DDL our authored challenges use (design.md: authored SQL is the source
 * of truth, a real parser is only worth it if content gets more complex).
 */
export function parseSchemaTables(schemaSql: string): ParsedTable[] {
  const tables: ParsedTable[] = []
  const tableRegex = /CREATE TABLE\s+(\w+)\s*\(([\s\S]*?)\)\s*;/gi

  for (const match of schemaSql.matchAll(tableRegex)) {
    const name = match[1]
    const body = match[2]
    if (!name || body === undefined) continue
    const columns = splitTopLevel(body)
      .map((part) => part.trim().split(/\s+/)[0])
      .filter((column): column is string => Boolean(column))
    tables.push({ name, columns })
  }

  return tables
}
