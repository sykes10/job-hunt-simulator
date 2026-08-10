import type { ParsedTable } from '../schema-sql-parser'
import type { SampleTableData } from '../sql-editor.types'
import { DataTable } from './DataTable'

interface SchemaBrowserProps {
  tables: ParsedTable[]
  sampleDataByTable: Record<string, SampleTableData>
}

export function SchemaBrowser({
  tables,
  sampleDataByTable,
}: SchemaBrowserProps) {
  return (
    <div>
      <h3 className="text-[10.5px] font-semibold tracking-wide text-ink-faint uppercase">
        Schema
      </h3>
      <ul className="mt-2 flex flex-col gap-4">
        {tables.map((table) => (
          <li key={table.name}>
            <p className="font-mono text-sm font-semibold text-sql">
              {table.name}
            </p>
            <div className="mt-1">
              <TableSample
                table={table}
                sample={sampleDataByTable[table.name]}
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

interface TableSampleProps {
  table: ParsedTable
  sample: SampleTableData | undefined
}

function TableSample({ table, sample }: TableSampleProps) {
  if (!sample || sample.status === 'loading') {
    return (
      <ul className="flex flex-col gap-0.5 pl-3 font-mono text-xs text-ink-muted">
        {table.columns.map((column) => (
          <li key={column}>{column}</li>
        ))}
      </ul>
    )
  }

  if (sample.status === 'error' || !sample.result) {
    return (
      <p className="pl-3 text-xs text-ink-faint">Sample data unavailable.</p>
    )
  }

  return (
    <DataTable
      columns={sample.result.columns}
      rows={sample.result.rows}
      showColumnTypes
      emptyMessage="No sample rows."
    />
  )
}
