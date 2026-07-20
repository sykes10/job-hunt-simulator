import { Store } from '@tanstack/store'
import type { PersistedSqlEditorState } from '@/persistence/save-game.schema'
import type { QueryResult } from '@/sql/engine/sql-engine'
import type {
  SqlEditorFeatureState,
  SubmissionFeedback,
} from './sql-editor.types'

const initialSqlEditorState: SqlEditorFeatureState = {
  loadedChallengeId: null,
  draftSql: '',
  queryResult: null,
  queryError: null,
  submissionFeedback: null,
  draftsByChallengeId: {},
  attemptsByChallengeId: {},
}

export const sqlEditorStore = new Store<SqlEditorFeatureState>(
  initialSqlEditorState,
)

/** Loads a challenge's saved draft (if any) and clears prior run/submission state. */
export function setLoadedChallenge(challengeId: string | null): void {
  sqlEditorStore.setState((state) => ({
    ...state,
    loadedChallengeId: challengeId,
    draftSql: (challengeId && state.draftsByChallengeId[challengeId]) || '',
    queryResult: null,
    queryError: null,
    submissionFeedback: null,
  }))
}

export function setDraftSql(sql: string): void {
  sqlEditorStore.setState((state) => {
    if (!state.loadedChallengeId) return { ...state, draftSql: sql }
    return {
      ...state,
      draftSql: sql,
      draftsByChallengeId: {
        ...state.draftsByChallengeId,
        [state.loadedChallengeId]: sql,
      },
    }
  })
}

export function setQueryResult(result: QueryResult): void {
  sqlEditorStore.setState((state) => ({
    ...state,
    queryResult: result,
    queryError: null,
  }))
}

export function setQueryError(error: string): void {
  sqlEditorStore.setState((state) => ({
    ...state,
    queryError: error,
    queryResult: null,
  }))
}

export function setSubmissionFeedback(
  feedback: SubmissionFeedback | null,
): void {
  sqlEditorStore.setState((state) => ({
    ...state,
    submissionFeedback: feedback,
  }))
}

export function recordAttempt(challengeId: string): void {
  sqlEditorStore.setState((state) => ({
    ...state,
    attemptsByChallengeId: {
      ...state.attemptsByChallengeId,
      [challengeId]: (state.attemptsByChallengeId[challengeId] ?? 0) + 1,
    },
  }))
}

/** Clears the current draft (Reset control) without touching attempts or completion. */
export function clearDraft(): void {
  sqlEditorStore.setState((state) => {
    if (!state.loadedChallengeId) return { ...state, draftSql: '' }
    const { [state.loadedChallengeId]: _removed, ...rest } =
      state.draftsByChallengeId
    return { ...state, draftSql: '', draftsByChallengeId: rest }
  })
}

export function initializeSqlEditorPersistedState(
  persisted: PersistedSqlEditorState,
): void {
  sqlEditorStore.setState((state) => ({
    ...state,
    draftsByChallengeId: persisted.draftsByChallengeId,
    attemptsByChallengeId: persisted.attemptsByChallengeId,
  }))
}

export function resetSqlEditorStore(): void {
  sqlEditorStore.setState(() => initialSqlEditorState)
}
