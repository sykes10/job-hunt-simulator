import type { SubmissionFeedback as SubmissionFeedbackValue } from '../sql-editor.types'

interface SubmissionFeedbackProps {
  feedback: SubmissionFeedbackValue | null
}

export function SubmissionFeedback({ feedback }: SubmissionFeedbackProps) {
  if (!feedback) return null

  if (feedback === 'correct') {
    return (
      <p role="status" className="text-sm font-semibold text-success">
        Correct! Assignment complete.
      </p>
    )
  }

  return (
    <p role="status" className="text-sm font-semibold text-warning">
      Not quite — results don't match yet. Try again.
    </p>
  )
}
