import type { ParsedTable } from '../schema-sql-parser'
import type { SampleTableData } from '../sql-editor.types'

interface SchemaBrowserProps {
  tables: ParsedTable[]
  sampleDataByTable: Record<string, SampleTableData>
}

export function SchemaBrowser({
  tables,
  sampleDataByTable,
}: SchemaBrowserProps) {
  return (
    <ul className="flex flex-col gap-4">
      {tables.map((table) => {
        const sample = sampleDataByTable[table.name]
        const typesByColumn =
          sample?.status === 'ready' && sample.result
            ? new Map(sample.result.columns.map((c) => [c.name, c.type]))
            : null
        return (
          <li key={table.name}>
            <p className="font-mono text-sm font-semibold text-sql">
              {table.name}
            </p>
            <ul className="mt-1 flex flex-col gap-0.5 pl-3 font-mono text-xs">
              {table.columns.map((column) => (
                <li key={column} className="flex gap-2 text-ink-muted">
                  <span>{column}</span>
                  {typesByColumn?.has(column) ? (
                    <span className="text-ink-faint">
                      {typesByColumn.get(column)}
                    </span>
                  ) : null}
                </li>
              ))}
            </ul>
          </li>
        )
      })}
    </ul>
  )
}
