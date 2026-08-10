import type { SqlChallenge } from '@/content/schemas/sql-challenge.schema'

interface InstructionsPanelProps {
  challenge: SqlChallenge
}

export function InstructionsPanel({ challenge }: InstructionsPanelProps) {
  return (
    <div>
      <h2 className="text-base font-semibold">{challenge.title}</h2>
      <p className="mt-2 text-sm leading-relaxed whitespace-pre-wrap text-ink-muted">
        {challenge.instructions}
      </p>
    </div>
  )
}
