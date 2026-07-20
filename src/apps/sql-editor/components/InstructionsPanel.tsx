import type { SqlChallenge } from '@/content/schemas/sql-challenge.schema'

interface InstructionsPanelProps {
  challenge: SqlChallenge
}

export function InstructionsPanel({ challenge }: InstructionsPanelProps) {
  return (
    <div>
      <h2 className="text-base font-semibold">{challenge.title}</h2>
      <p className="mt-1 text-sm whitespace-pre-wrap text-slate-200">
        {challenge.instructions}
      </p>
    </div>
  )
}
