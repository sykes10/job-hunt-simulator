import { parseSchemaTables } from '../schema-sql-parser'

interface SchemaBrowserProps {
  schemaSql: string
}

export function SchemaBrowser({ schemaSql }: SchemaBrowserProps) {
  const tables = parseSchemaTables(schemaSql)

  return (
    <div>
      <h3 className="text-xs font-semibold tracking-wide text-slate-400 uppercase">
        Schema
      </h3>
      <ul className="mt-1 flex flex-col gap-2">
        {tables.map((table) => (
          <li key={table.name}>
            <p className="text-sm font-medium">{table.name}</p>
            <ul className="pl-3 text-xs text-slate-400">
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
