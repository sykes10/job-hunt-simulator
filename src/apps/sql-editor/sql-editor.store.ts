import { Store } from '@tanstack/store'
import type { PersistedSqlEditorState } from '@/persistence/save-game.schema'
import type { QueryResult } from '@/sql/engine/sql-engine'
import type {
  RunKind,
  SqlEditorFeatureState,
  SubmissionFeedback,
} from './sql-editor.types'

const MAX_RUN_HISTORY = 20

const initialSqlEditorState: SqlEditorFeatureState = {
  loadedChallengeId: null,
  draftSql: '',
  runs: [],
  submissionFeedback: null,
  draftsByChallengeId: {},
  attemptsByChallengeId: {},
  hintsRevealedByChallengeId: {},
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
    runs: [],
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

/** Adds a new run to the front of the history (most recent first), capped at MAX_RUN_HISTORY. */
export function appendRun(run: {
  kind: RunKind
  sql: string
  result: QueryResult | null
  error: string | null
}): void {
  sqlEditorStore.setState((state) => ({
    ...state,
    runs: [{ id: crypto.randomUUID(), ...run }, ...state.runs].slice(
      0,
      MAX_RUN_HISTORY,
    ),
  }))
}

export function clearRuns(): void {
  sqlEditorStore.setState((state) => ({ ...state, runs: [] }))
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

/** Reveals the next hint for a challenge, clamped to its authored hint count. */
export function revealNextHint(challengeId: string, hintCount: number): void {
  sqlEditorStore.setState((state) => ({
    ...state,
    hintsRevealedByChallengeId: {
      ...state.hintsRevealedByChallengeId,
      [challengeId]: Math.min(
        (state.hintsRevealedByChallengeId[challengeId] ?? 0) + 1,
        hintCount,
      ),
    },
  }))
}

export function initializeSqlEditorPersistedState(
  persisted: PersistedSqlEditorState,
): void {
  sqlEditorStore.setState((state) => ({
    ...state,
    draftsByChallengeId: persisted.draftsByChallengeId,
    attemptsByChallengeId: persisted.attemptsByChallengeId,
    hintsRevealedByChallengeId: persisted.hintsRevealedByChallengeId ?? {},
  }))
}

export function resetSqlEditorStore(): void {
  sqlEditorStore.setState(() => initialSqlEditorState)
}
