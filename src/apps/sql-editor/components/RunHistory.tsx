import { tv } from 'tailwind-variants'
import type { SqlRunRecord } from '../sql-editor.types'

interface RunHistoryProps {
  runs: SqlRunRecord[]
  selectedRunId: string | null
  onSelect: (id: string) => void
}

const chip = tv({
  base: 'shrink-0 rounded-full border px-3 py-1 font-mono text-xs font-semibold whitespace-nowrap',
  variants: {
    selected: {
      true: 'border-sql/40 bg-sql/15 text-sql',
      false: 'border-border-soft text-ink-muted hover:bg-white/5',
    },
    errored: {
      true: '',
    },
  },
  compoundVariants: [
    {
      errored: true,
      selected: false,
      class: 'border-danger/30 text-danger',
    },
  ],
})

export function RunHistory({ runs, selectedRunId, onSelect }: RunHistoryProps) {
  if (runs.length <= 1) return null

  return (
    <div
      role="tablist"
      aria-label="Run history"
      className="flex gap-1.5 overflow-x-auto pb-0.5"
    >
      {runs.map((run, index) => {
        const isSelected = selectedRunId
          ? run.id === selectedRunId
          : index === 0
        const ordinal = runs.length - index
        const label =
          run.kind === 'submit' ? `Submit ${ordinal}` : `Run ${ordinal}`
        return (
          <button
            key={run.id}
            type="button"
            role="tab"
            aria-selected={isSelected}
            className={chip({
              selected: isSelected,
              errored: run.error !== null,
            })}
            onClick={() => onSelect(run.id)}
          >
            {label}
          </button>
        )
      })}
    </div>
  )
}
