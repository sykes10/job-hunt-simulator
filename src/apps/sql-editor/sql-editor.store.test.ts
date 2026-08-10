import { beforeEach, describe, expect, it } from 'vitest'
import type { QueryResult } from '@/sql/engine/sql-engine'
import {
  appendRun,
  clearDraft,
  clearRuns,
  initializeSqlEditorPersistedState,
  recordAttempt,
  resetSqlEditorStore,
  revealNextHint,
  setDraftSql,
  setLoadedChallenge,
  setSubmissionFeedback,
  sqlEditorStore,
} from './sql-editor.store'

const sampleResult: QueryResult = {
  columns: [{ name: 'id', type: 'INTEGER' }],
  rows: [[1]],
  executionTimeMs: 1,
}

describe('sqlEditorStore actions', () => {
  beforeEach(() => {
    resetSqlEditorStore()
  })

  it('setLoadedChallenge restores a saved draft and clears run/submission state', () => {
    initializeSqlEditorPersistedState({
      draftsByChallengeId: { 'assign-1': 'SELECT 1' },
      attemptsByChallengeId: {},
    })
    appendRun({
      kind: 'run',
      sql: 'SELECT 1',
      result: sampleResult,
      error: null,
    })
    setSubmissionFeedback('correct')

    setLoadedChallenge('assign-1')

    expect(sqlEditorStore.state.loadedChallengeId).toBe('assign-1')
    expect(sqlEditorStore.state.draftSql).toBe('SELECT 1')
    expect(sqlEditorStore.state.runs).toEqual([])
    expect(sqlEditorStore.state.submissionFeedback).toBeNull()
  })

  it('setLoadedChallenge falls back to an empty draft when none is saved', () => {
    setLoadedChallenge('assign-1')

    expect(sqlEditorStore.state.draftSql).toBe('')
  })

  it('setDraftSql updates both the live draft and the persisted draft map', () => {
    setLoadedChallenge('assign-1')

    setDraftSql('SELECT * FROM t')

    expect(sqlEditorStore.state.draftSql).toBe('SELECT * FROM t')
    expect(sqlEditorStore.state.draftsByChallengeId['assign-1']).toBe(
      'SELECT * FROM t',
    )
  })

  describe('appendRun', () => {
    it('prepends new runs so the most recent is first', () => {
      appendRun({
        kind: 'run',
        sql: 'SELECT 1',
        result: sampleResult,
        error: null,
      })
      appendRun({
        kind: 'run',
        sql: 'SELECT 2',
        result: sampleResult,
        error: null,
      })

      expect(sqlEditorStore.state.runs.map((run) => run.sql)).toEqual([
        'SELECT 2',
        'SELECT 1',
      ])
    })

    it('records an error run with a null result', () => {
      appendRun({ kind: 'run', sql: 'bad sql', result: null, error: 'boom' })

      expect(sqlEditorStore.state.runs[0]).toEqual(
        expect.objectContaining({ result: null, error: 'boom' }),
      )
    })

    it('caps history at 20 entries', () => {
      for (let i = 0; i < 25; i += 1) {
        appendRun({
          kind: 'run',
          sql: `SELECT ${i}`,
          result: sampleResult,
          error: null,
        })
      }

      expect(sqlEditorStore.state.runs).toHaveLength(20)
      expect(sqlEditorStore.state.runs[0]?.sql).toBe('SELECT 24')
    })
  })

  it('clearRuns empties the run history', () => {
    appendRun({
      kind: 'run',
      sql: 'SELECT 1',
      result: sampleResult,
      error: null,
    })

    clearRuns()

    expect(sqlEditorStore.state.runs).toEqual([])
  })

  it('recordAttempt increments the count for a challenge and leaves others untouched', () => {
    recordAttempt('assign-1')
    recordAttempt('assign-1')
    recordAttempt('assign-2')

    expect(sqlEditorStore.state.attemptsByChallengeId).toEqual({
      'assign-1': 2,
      'assign-2': 1,
    })
  })

  it('clearDraft empties the draft without touching attempts', () => {
    setLoadedChallenge('assign-1')
    setDraftSql('SELECT 1')
    recordAttempt('assign-1')

    clearDraft()

    expect(sqlEditorStore.state.draftSql).toBe('')
    expect(sqlEditorStore.state.draftsByChallengeId['assign-1']).toBeUndefined()
    expect(sqlEditorStore.state.attemptsByChallengeId['assign-1']).toBe(1)
  })

  describe('revealNextHint', () => {
    it('increments the revealed count for a challenge, leaving others untouched', () => {
      revealNextHint('assign-1', 3)
      revealNextHint('assign-1', 3)
      revealNextHint('assign-2', 3)

      expect(sqlEditorStore.state.hintsRevealedByChallengeId).toEqual({
        'assign-1': 2,
        'assign-2': 1,
      })
    })

    it('clamps at the given hint count', () => {
      revealNextHint('assign-1', 2)
      revealNextHint('assign-1', 2)
      revealNextHint('assign-1', 2)

      expect(sqlEditorStore.state.hintsRevealedByChallengeId['assign-1']).toBe(
        2,
      )
    })
  })

  it('initializeSqlEditorPersistedState defaults hintsRevealedByChallengeId when omitted', () => {
    initializeSqlEditorPersistedState({
      draftsByChallengeId: {},
      attemptsByChallengeId: {},
    })

    expect(sqlEditorStore.state.hintsRevealedByChallengeId).toEqual({})
  })
})
