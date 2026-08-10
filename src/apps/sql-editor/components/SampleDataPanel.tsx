import type { ParsedTable } from '../schema-sql-parser'
import type { SampleTableData } from '../sql-editor.types'
import { DataTable } from './DataTable'

interface SampleDataPanelProps {
  tables: ParsedTable[]
  sampleDataByTable: Record<string, SampleTableData>
}

export function SampleDataPanel({
  tables,
  sampleDataByTable,
}: SampleDataPanelProps) {
  return (
    <div className="flex flex-col gap-5">
      {tables.map((table) => {
        const sample = sampleDataByTable[table.name]
        return (
          <div key={table.name}>
            <p className="mb-1.5 font-mono text-sm font-semibold text-sql">
              {table.name}
            </p>
            {!sample || sample.status === 'loading' ? (
              <p className="text-xs text-ink-faint">Loading…</p>
            ) : sample.status === 'error' || !sample.result ? (
              <p className="text-xs text-ink-faint">Sample data unavailable.</p>
            ) : (
              <DataTable
                columns={sample.result.columns}
                rows={sample.result.rows}
                emptyMessage="No sample rows."
              />
            )}
          </div>
        )
      })}
    </div>
  )
}
