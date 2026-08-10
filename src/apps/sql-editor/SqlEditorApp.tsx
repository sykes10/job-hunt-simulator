import { useSelector } from '@tanstack/react-store'
import { useEffect, useState } from 'react'
import { dispatchGameEvent } from '@/game/events/game-event-coordinator'
import { gameStore } from '@/game/stores/game.store'
import { Button } from '@/shared/components/Button'
import {
  findChallenge,
  loadChallenge,
  validateSubmission,
} from '@/sql/challenges/challenge-runner'
import { DuckDbSqlEngine } from '@/sql/engine/duckdb-sql-engine'
import type { SqlEngine } from '@/sql/engine/sql-engine'
import { InstructionsPanel } from './components/InstructionsPanel'
import { QueryEditor } from './components/QueryEditor'
import { ResultTable } from './components/ResultTable'
import { SchemaBrowser } from './components/SchemaBrowser'
import { SubmissionFeedback } from './components/SubmissionFeedback'
import {
  clearDraft,
  recordAttempt,
  setDraftSql,
  setLoadedChallenge,
  setQueryError,
  setQueryResult,
  setSubmissionFeedback,
  sqlEditorStore,
} from './sql-editor.store'

export default function SqlEditorApp() {
  const activeAssignmentId = useSelector(
    gameStore,
    (state) => state.activeAssignmentId,
  )
  const draftSql = useSelector(sqlEditorStore, (state) => state.draftSql)
  const queryResult = useSelector(sqlEditorStore, (state) => state.queryResult)
  const queryError = useSelector(sqlEditorStore, (state) => state.queryError)
  const submissionFeedback = useSelector(
    sqlEditorStore,
    (state) => state.submissionFeedback,
  )
  const [isBusy, setIsBusy] = useState(false)

  // Constructing the engine spawns a Web Worker, so it happens in an effect
  // (not useMemo) — React Strict Mode double-invokes useMemo factories on
  // mount with no cleanup slot, which would leak the first worker.
  const [engine, setEngine] = useState<SqlEngine | null>(null)
  useEffect(() => {
    const created = new DuckDbSqlEngine()
    setEngine(created)
    return () => void created.dispose()
  }, [])

  const challenge = activeAssignmentId
    ? findChallenge(activeAssignmentId)
    : undefined

  useEffect(() => {
    if (!engine) return
    const found = activeAssignmentId
      ? findChallenge(activeAssignmentId)
      : undefined
    setLoadedChallenge(found?.id ?? null)
    if (!found) return
    setIsBusy(true)
    loadChallenge(engine, found).finally(() => setIsBusy(false))
  }, [activeAssignmentId, engine])

  if (!activeAssignmentId || !challenge) {
    return (
      <div className="flex h-full items-center justify-center p-4">
        <p className="text-sm text-ink-muted">No assignment selected.</p>
      </div>
    )
  }

  async function handleRun(): Promise<void> {
    if (!engine) return
    setIsBusy(true)
    try {
      const result = await engine.execute(draftSql)
      setQueryResult(result)
    } catch (error) {
      setQueryError(error instanceof Error ? error.message : String(error))
    } finally {
      setIsBusy(false)
    }
  }

  async function handleSubmit(): Promise<void> {
    if (!engine || !challenge) return
    setIsBusy(true)
    try {
      const outcome = await validateSubmission(engine, draftSql, challenge)
      recordAttempt(challenge.id)
      setQueryResult(outcome.playerResult)
      setSubmissionFeedback(outcome.correct ? 'correct' : 'incorrect')
      if (outcome.correct)
        dispatchGameEvent({
          type: 'assignment-submitted',
          assignmentId: challenge.id,
        })
    } catch (error) {
      setQueryError(error instanceof Error ? error.message : String(error))
    } finally {
      setIsBusy(false)
    }
  }

  async function handleReset(): Promise<void> {
    if (!engine || !challenge) return
    setIsBusy(true)
    try {
      await loadChallenge(engine, challenge)
      clearDraft()
    } finally {
      setIsBusy(false)
    }
  }

  return (
    <div className="grid h-full grid-cols-[16rem_1fr] gap-5 p-5">
      <div className="flex flex-col gap-5 overflow-y-auto">
        <InstructionsPanel challenge={challenge} />
        <SchemaBrowser schemaSql={challenge.database.schemaSql} />
      </div>
      <div className="flex min-h-0 flex-col gap-3">
        <div className="h-56 shrink-0 overflow-hidden rounded-lg border border-border-soft">
          <QueryEditor value={draftSql} onChange={setDraftSql} />
        </div>
        <div className="flex gap-2">
          <Button
            variant="muted"
            size="sm"
            onClick={handleRun}
            disabled={isBusy || !engine}
          >
            Run
          </Button>
          <Button
            variant="sql"
            size="sm"
            onClick={handleSubmit}
            disabled={isBusy || !engine}
          >
            Submit
          </Button>
          <Button
            variant="muted"
            size="sm"
            onClick={handleReset}
            disabled={isBusy || !engine}
          >
            Reset
          </Button>
        </div>
        <SubmissionFeedback feedback={submissionFeedback} />
        <div className="min-h-0 flex-1 overflow-auto rounded-lg border border-border-soft bg-surface-raised p-1">
          <ResultTable result={queryResult} error={queryError} />
        </div>
      </div>
    </div>
  )
}
