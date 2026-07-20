import type { QueryResult } from '@/sql/engine/sql-engine'

export type SubmissionFeedback = 'correct' | 'incorrect'

export interface SqlEditorFeatureState {
  loadedChallengeId: string | null
  draftSql: string
  queryResult: QueryResult | null
  queryError: string | null
  submissionFeedback: SubmissionFeedback | null
  draftsByChallengeId: Record<string, string>
  attemptsByChallengeId: Record<string, number>
}
