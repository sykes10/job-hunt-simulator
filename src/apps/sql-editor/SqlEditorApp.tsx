import { useSelector } from '@tanstack/react-store'
import { useEffect, useMemo, useState } from 'react'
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
import { HintsPanel } from './components/HintsPanel'
import { InstructionsPanel } from './components/InstructionsPanel'
import { QueryEditor } from './components/QueryEditor'
import { ResultTable } from './components/ResultTable'
import { RunHistory } from './components/RunHistory'
import { SampleDataPanel } from './components/SampleDataPanel'
import { SchemaBrowser } from './components/SchemaBrowser'
import { SubmissionFeedback } from './components/SubmissionFeedback'
import { parseSchemaTables } from './schema-sql-parser'
import {
  appendRun,
  clearDraft,
  clearRuns,
  recordAttempt,
  revealNextHint,
  setDraftSql,
  setLoadedChallenge,
  setSubmissionFeedback,
  sqlEditorStore,
} from './sql-editor.store'
import type { SampleTableData } from './sql-editor.types'

type ResultsTab = 'schema' | 'data' | 'output'

export default function SqlEditorApp() {
  const activeAssignmentId = useSelector(
    gameStore,
    (state) => state.activeAssignmentId,
  )
  const draftSql = useSelector(sqlEditorStore, (state) => state.draftSql)
  const runs = useSelector(sqlEditorStore, (state) => state.runs)
  const submissionFeedback = useSelector(
    sqlEditorStore,
    (state) => state.submissionFeedback,
  )
  const revealedHintCount = useSelector(sqlEditorStore, (state) =>
    activeAssignmentId
      ? (state.hintsRevealedByChallengeId[activeAssignmentId] ?? 0)
      : 0,
  )
  const [isBusy, setIsBusy] = useState(false)
  const [sampleDataByTable, setSampleDataByTable] = useState<
    Record<string, SampleTableData>
  >({})
  const [selectedRunId, setSelectedRunId] = useState<string | null>(null)
  const [resultsTab, setResultsTab] = useState<ResultsTab>('schema')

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

  const schemaTables = useMemo(
    () => (challenge ? parseSchemaTables(challenge.database.schemaSql) : []),
    [challenge],
  )

  useEffect(() => {
    if (!engine) return
    const found = activeAssignmentId
      ? findChallenge(activeAssignmentId)
      : undefined
    setLoadedChallenge(found?.id ?? null)
    setSampleDataByTable({})
    setResultsTab('schema')
    if (!found) return

    let cancelled = false
    const tables = parseSchemaTables(found.database.schemaSql)
    setIsBusy(true)
    ;(async () => {
      await loadChallenge(engine, found)
      if (cancelled) return
      setSampleDataByTable(
        Object.fromEntries(
          tables.map((table) => [table.name, { status: 'loading' as const }]),
        ),
      )
      await Promise.all(
        tables.map(async (table) => {
          try {
            const result = await engine.execute(
              `SELECT * FROM ${table.name} LIMIT 5`,
            )
            if (cancelled) return
            setSampleDataByTable((prev) => ({
              ...prev,
              [table.name]: { status: 'ready', result },
            }))
          } catch {
            if (cancelled) return
            setSampleDataByTable((prev) => ({
              ...prev,
              [table.name]: { status: 'error' },
            }))
          }
        }),
      )
    })().finally(() => {
      if (!cancelled) setIsBusy(false)
    })

    return () => {
      cancelled = true
    }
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
      appendRun({ kind: 'run', sql: draftSql, result, error: null })
    } catch (error) {
      appendRun({
        kind: 'run',
        sql: draftSql,
        result: null,
        error: error instanceof Error ? error.message : String(error),
      })
    } finally {
      setSelectedRunId(null)
      setResultsTab('output')
      setIsBusy(false)
    }
  }

  async function handleSubmit(): Promise<void> {
    if (!engine || !challenge) return
    setIsBusy(true)
    try {
      const outcome = await validateSubmission(engine, draftSql, challenge)
      recordAttempt(challenge.id)
      appendRun({
        kind: 'submit',
        sql: draftSql,
        result: outcome.playerResult,
        error: null,
      })
      setSubmissionFeedback(outcome.correct ? 'correct' : 'incorrect')
      if (outcome.correct)
        dispatchGameEvent({
          type: 'assignment-submitted',
          assignmentId: challenge.id,
        })
    } catch (error) {
      appendRun({
        kind: 'submit',
        sql: draftSql,
        result: null,
        error: error instanceof Error ? error.message : String(error),
      })
    } finally {
      setSelectedRunId(null)
      setResultsTab('output')
      setIsBusy(false)
    }
  }

  async function handleReset(): Promise<void> {
    if (!engine || !challenge) return
    setIsBusy(true)
    try {
      await loadChallenge(engine, challenge)
      clearDraft()
      clearRuns()
      setSelectedRunId(null)
    } finally {
      setIsBusy(false)
    }
  }

  function handleRevealHint(): void {
    if (!challenge) return
    revealNextHint(challenge.id, challenge.hints?.length ?? 0)
  }

  const displayedRun =
    runs.find((run) => run.id === selectedRunId) ?? runs[0] ?? null

  return (
    <div className="grid h-full grid-cols-[2fr_3fr] gap-5 p-5">
      <div className="flex flex-col gap-5 overflow-y-auto">
        <InstructionsPanel challenge={challenge} />
        <HintsPanel
          hints={challenge.hints ?? []}
          revealedCount={revealedHintCount}
          onRevealNext={handleRevealHint}
        />
      </div>
      <div className="flex min-h-0 flex-col gap-3">
        <div className="h-56 shrink-0 overflow-hidden rounded-lg border border-border-soft">
          <QueryEditor
            value={draftSql}
            onChange={setDraftSql}
            schemaTables={schemaTables}
          />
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
        <div
          role="tablist"
          aria-label="Results"
          className="flex gap-1 border-b border-border-soft pb-2"
        >
          <ResultsTabButton
            label="Schema"
            tab="schema"
            activeTab={resultsTab}
            onSelect={setResultsTab}
          />
          <ResultsTabButton
            label="Data"
            tab="data"
            activeTab={resultsTab}
            onSelect={setResultsTab}
          />
          <ResultsTabButton
            label="Output"
            tab="output"
            activeTab={resultsTab}
            onSelect={setResultsTab}
          />
        </div>
        <div className="min-h-0 flex-1 overflow-auto rounded-lg border border-border-soft bg-surface-raised p-3">
          {resultsTab === 'schema' ? (
            <SchemaBrowser
              tables={schemaTables}
              sampleDataByTable={sampleDataByTable}
            />
          ) : resultsTab === 'data' ? (
            <SampleDataPanel
              tables={schemaTables}
              sampleDataByTable={sampleDataByTable}
            />
          ) : (
            <div className="flex flex-col gap-3">
              <RunHistory
                runs={runs}
                selectedRunId={selectedRunId}
                onSelect={setSelectedRunId}
              />
              <ResultTable
                result={displayedRun?.result ?? null}
                error={displayedRun?.error ?? null}
              />
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

interface ResultsTabButtonProps {
  label: string
  tab: ResultsTab
  activeTab: ResultsTab
  onSelect: (tab: ResultsTab) => void
}

function ResultsTabButton({
  label,
  tab,
  activeTab,
  onSelect,
}: ResultsTabButtonProps) {
  const isActive = activeTab === tab
  return (
    <button
      type="button"
      role="tab"
      aria-selected={isActive}
      onClick={() => onSelect(tab)}
      className={`rounded-lg px-3 py-1.5 text-sm font-semibold ${
        isActive
          ? 'bg-sql/15 text-sql'
          : 'text-ink-muted hover:bg-white/5 hover:text-ink'
      }`}
    >
      {label}
    </button>
  )
}
