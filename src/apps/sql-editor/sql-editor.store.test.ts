import { beforeEach, describe, expect, it } from 'vitest'
import type { QueryResult } from '@/sql/engine/sql-engine'
import {
  clearDraft,
  initializeSqlEditorPersistedState,
  recordAttempt,
  resetSqlEditorStore,
  setDraftSql,
  setLoadedChallenge,
  setQueryError,
  setQueryResult,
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
    setQueryResult(sampleResult)
    setSubmissionFeedback('correct')

    setLoadedChallenge('assign-1')

    expect(sqlEditorStore.state.loadedChallengeId).toBe('assign-1')
    expect(sqlEditorStore.state.draftSql).toBe('SELECT 1')
    expect(sqlEditorStore.state.queryResult).toBeNull()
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

  it('setQueryResult clears any prior query error', () => {
    setQueryError('boom')

    setQueryResult(sampleResult)

    expect(sqlEditorStore.state.queryResult).toEqual(sampleResult)
    expect(sqlEditorStore.state.queryError).toBeNull()
  })

  it('setQueryError clears any prior query result', () => {
    setQueryResult(sampleResult)

    setQueryError('boom')

    expect(sqlEditorStore.state.queryError).toBe('boom')
    expect(sqlEditorStore.state.queryResult).toBeNull()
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
})
