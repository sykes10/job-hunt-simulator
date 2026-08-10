import type { QueryResult } from '@/sql/engine/sql-engine'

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

  return (
    <table className="w-full text-left text-sm">
      <thead>
        <tr>
          {result.columns.map((column) => (
            <th
              key={column.name}
              className="border-b border-border-soft px-2 py-1.5 font-mono text-xs font-semibold text-ink-muted"
            >
              {column.name}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {result.rows.map((row, rowIndex) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: query result rows have no stable identity
          <tr key={rowIndex} className="border-b border-border-soft/50">
            {row.map((value, columnIndex) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: query result cells have no stable identity
              <td key={columnIndex} className="px-2 py-1.5 font-mono text-ink">
                {String(value)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
