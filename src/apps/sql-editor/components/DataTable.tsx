import { useState } from 'react'
import type { QueryResultColumn } from '@/sql/engine/sql-engine'

interface DataTableProps {
  columns: QueryResultColumn[]
  rows: unknown[][]
  showColumnTypes?: boolean
  emptyMessage?: string
}

export function DataTable({
  columns,
  rows,
  showColumnTypes = false,
  emptyMessage = 'No rows.',
}: DataTableProps) {
  const [copiedKey, setCopiedKey] = useState<string | null>(null)

  if (columns.length === 0) {
    return <p className="text-sm text-ink-muted">{emptyMessage}</p>
  }

  async function handleCopy(key: string, value: unknown): Promise<void> {
    try {
      await navigator.clipboard.writeText(String(value))
      setCopiedKey(key)
      window.setTimeout(() => {
        setCopiedKey((current) => (current === key ? null : current))
      }, 1200)
    } catch {
      // Clipboard access can fail (insecure context, permissions) — copying
      // is a convenience, not a critical path, so it fails silently.
    }
  }

  return (
    <table className="w-full text-left text-sm">
      <thead>
        <tr>
          {columns.map((column) => (
            <th
              key={column.name}
              className="border-b border-border-soft px-2 py-1.5 font-mono text-xs font-semibold text-ink-muted"
            >
              {column.name}
              {showColumnTypes ? (
                <span className="ml-1.5 font-normal text-ink-faint normal-case">
                  {column.type}
                </span>
              ) : null}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, rowIndex) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: query result rows have no stable identity
          <tr key={rowIndex} className="border-b border-border-soft/50">
            {row.map((value, columnIndex) => {
              const key = `${rowIndex}-${columnIndex}`
              return (
                <td
                  // biome-ignore lint/suspicious/noArrayIndexKey: query result cells have no stable identity
                  key={columnIndex}
                  className="px-2 py-1.5 font-mono text-ink"
                >
                  <button
                    type="button"
                    onClick={() => handleCopy(key, value)}
                    className="rounded hover:bg-white/10"
                    title="Click to copy"
                  >
                    {String(value)}
                    {copiedKey === key ? (
                      <span className="ml-1.5 text-[10px] text-success">
                        Copied
                      </span>
                    ) : null}
                  </button>
                </td>
              )
            })}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
