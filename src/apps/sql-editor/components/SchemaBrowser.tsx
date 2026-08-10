import { parseSchemaTables } from '../schema-sql-parser'

interface SchemaBrowserProps {
  schemaSql: string
}

export function SchemaBrowser({ schemaSql }: SchemaBrowserProps) {
  const tables = parseSchemaTables(schemaSql)

  return (
    <div>
      <h3 className="text-[10.5px] font-semibold tracking-wide text-ink-faint uppercase">
        Schema
      </h3>
      <ul className="mt-2 flex flex-col gap-3">
        {tables.map((table) => (
          <li key={table.name}>
            <p className="font-mono text-sm font-semibold text-sql">
              {table.name}
            </p>
            <ul className="mt-0.5 flex flex-col gap-0.5 pl-3 font-mono text-xs text-ink-muted">
              {table.columns.map((column) => (
                <li key={column}>{column}</li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </div>
  )
}
