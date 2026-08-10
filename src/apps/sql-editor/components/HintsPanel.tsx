import { Button } from '@/shared/components/Button'

interface HintsPanelProps {
  hints: string[]
  revealedCount: number
  onRevealNext: () => void
}

export function HintsPanel({
  hints,
  revealedCount,
  onRevealNext,
}: HintsPanelProps) {
  if (hints.length === 0) return null

  const revealed = hints.slice(0, revealedCount)
  const hasMore = revealedCount < hints.length

  return (
    <div>
      <h3 className="text-[10.5px] font-semibold tracking-wide text-ink-faint uppercase">
        Hints
      </h3>
      {revealed.length > 0 ? (
        <ol className="mt-2 flex flex-col gap-2">
          {revealed.map((hint, index) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: hints are a fixed, ordered authored list
            <li key={index} className="flex gap-2 text-sm text-ink-muted">
              <span className="text-ink-faint">{index + 1}.</span>
              <span>{hint}</span>
            </li>
          ))}
        </ol>
      ) : null}
      {hasMore ? (
        <Button
          variant="muted"
          size="sm"
          className="mt-2"
          onClick={onRevealNext}
        >
          {revealedCount === 0 ? 'Show hint' : 'Show next hint'}
        </Button>
      ) : null}
    </div>
  )
}
