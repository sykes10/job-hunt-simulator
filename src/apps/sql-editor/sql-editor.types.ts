import type { QueryResult } from '@/sql/engine/sql-engine'

export type SubmissionFeedback = 'correct' | 'incorrect'
export type RunKind = 'run' | 'submit'

export interface SqlRunRecord {
  id: string
  kind: RunKind
  sql: string
  result: QueryResult | null
  error: string | null
}

export interface SampleTableData {
  status: 'loading' | 'ready' | 'error'
  result?: QueryResult
}

export interface SqlEditorFeatureState {
  loadedChallengeId: string | null
  draftSql: string
  runs: SqlRunRecord[]
  submissionFeedback: SubmissionFeedback | null
  draftsByChallengeId: Record<string, string>
  attemptsByChallengeId: Record<string, number>
  hintsRevealedByChallengeId: Record<string, number>
}
