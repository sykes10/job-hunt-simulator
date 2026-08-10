import { Copy } from 'lucide-react'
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
                  className="group relative px-2 py-1.5 font-mono text-ink"
                >
                  <button
                    type="button"
                    onClick={() => handleCopy(key, value)}
                    className="inline-flex items-center gap-1 rounded hover:bg-white/10"
                    title="Click to copy"
                  >
                    <span>{String(value)}</span>
                    <Copy
                      size={11}
                      aria-hidden="true"
                      className="shrink-0 text-ink-faint opacity-0 transition-opacity group-hover:opacity-100"
                    />
                  </button>
                  {copiedKey === key ? (
                    <span className="pointer-events-none absolute top-0 left-2 -translate-y-full rounded bg-success px-1.5 py-0.5 font-sans text-[10px] font-semibold whitespace-nowrap text-ground">
                      Copied
                    </span>
                  ) : null}
                </td>
              )
            })}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
