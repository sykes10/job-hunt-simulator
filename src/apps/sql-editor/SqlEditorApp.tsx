import { useSelector } from '@tanstack/react-store'
import { useEffect, useMemo, useState } from 'react'
import { completeAssignment, gameStore } from '@/game/stores/game.store'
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

  const engine: SqlEngine = useMemo(() => new DuckDbSqlEngine(), [])
  useEffect(() => () => void engine.dispose(), [engine])

  const challenge = activeAssignmentId
    ? findChallenge(activeAssignmentId)
    : undefined

  useEffect(() => {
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
        <p className="text-sm text-slate-400">No assignment selected.</p>
      </div>
    )
  }

  async function handleRun(): Promise<void> {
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
    if (!challenge) return
    setIsBusy(true)
    try {
      const outcome = await validateSubmission(engine, draftSql, challenge)
      recordAttempt(challenge.id)
      setSubmissionFeedback(outcome.correct ? 'correct' : 'incorrect')
      if (outcome.correct) completeAssignment(challenge.id)
    } catch (error) {
      setQueryError(error instanceof Error ? error.message : String(error))
    } finally {
      setIsBusy(false)
    }
  }

  async function handleReset(): Promise<void> {
    if (!challenge) return
    setIsBusy(true)
    try {
      await loadChallenge(engine, challenge)
      clearDraft()
    } finally {
      setIsBusy(false)
    }
  }

  return (
    <div className="grid h-full grid-cols-[16rem_1fr] gap-4 p-4">
      <div className="flex flex-col gap-4 overflow-y-auto">
        <InstructionsPanel challenge={challenge} />
        <SchemaBrowser schemaSql={challenge.database.schemaSql} />
      </div>
      <div className="flex min-h-0 flex-col gap-3">
        <div className="h-56 shrink-0 overflow-hidden rounded border border-slate-700">
          <QueryEditor value={draftSql} onChange={setDraftSql} />
        </div>
        <div className="flex gap-2">
          <Button size="sm" onClick={handleRun} disabled={isBusy}>
            Run
          </Button>
          <Button
            variant="accent"
            size="sm"
            onClick={handleSubmit}
            disabled={isBusy}
          >
            Submit
          </Button>
          <Button size="sm" onClick={handleReset} disabled={isBusy}>
            Reset
          </Button>
        </div>
        <SubmissionFeedback feedback={submissionFeedback} />
        <div className="min-h-0 flex-1 overflow-auto">
          <ResultTable result={queryResult} error={queryError} />
        </div>
      </div>
    </div>
  )
}
