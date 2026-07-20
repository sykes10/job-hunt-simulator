import type { QueryResult } from '@/sql/engine/sql-engine'

interface ResultTableProps {
  result: QueryResult | null
  error: string | null
}

export function ResultTable({ result, error }: ResultTableProps) {
  if (error) {
    return (
      <p role="alert" className="text-sm text-red-400">
        {error}
      </p>
    )
  }

  if (!result) {
    return <p className="text-sm text-slate-400">Run a query to see results.</p>
  }

  return (
    <table className="w-full text-left text-sm">
      <thead>
        <tr>
          {result.columns.map((column) => (
            <th
              key={column.name}
              className="border-b border-slate-700 px-2 py-1 font-medium"
            >
              {column.name}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {result.rows.map((row, rowIndex) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: query result rows have no stable identity
          <tr key={rowIndex}>
            {row.map((value, columnIndex) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: query result cells have no stable identity
              <td key={columnIndex} className="px-2 py-1 text-slate-200">
                {String(value)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
