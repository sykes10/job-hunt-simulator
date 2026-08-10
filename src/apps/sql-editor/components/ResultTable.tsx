import type { QueryResult } from '@/sql/engine/sql-engine'
import { DataTable } from './DataTable'

interface ResultTableProps {
  result: QueryResult | null
  error: string | null
}

export function ResultTable({ result, error }: ResultTableProps) {
  if (error) {
    return (
      <p
        role="alert"
        className="rounded-lg border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger"
      >
        {error}
      </p>
    )
  }

  if (!result) {
    return <p className="text-sm text-ink-muted">Run a query to see results.</p>
  }

  return <DataTable columns={result.columns} rows={result.rows} />
}
