import { beforeEach, describe, expect, it } from 'vitest'
import {
  completeAssignment,
  gameStore,
  resetGameStore,
  setActiveAssignment,
} from './game.store'

describe('game store', () => {
  beforeEach(() => {
    resetGameStore()
  })

  it('boots with fresh-game defaults', () => {
    expect(gameStore.state).toEqual({
      careerLevel: 'unemployed',
      activeAssignmentId: null,
      completedAssignmentIds: [],
      applications: [],
      emails: [],
    })
  })

  it('holds no desktop presentation fields', () => {
    expect(Object.keys(gameStore.state)).not.toEqual(
      expect.arrayContaining(['activeAppId', 'openedAppIds', 'notifications']),
    )
  })

  it('setActiveAssignment sets and clears the active assignment', () => {
    setActiveAssignment('assign-1')
    expect(gameStore.state.activeAssignmentId).toBe('assign-1')

    setActiveAssignment(null)
    expect(gameStore.state.activeAssignmentId).toBeNull()
  })

  it('completeAssignment records an id once, deduplicating repeats', () => {
    completeAssignment('assign-1')
    completeAssignment('assign-2')
    completeAssignment('assign-1')

    expect(gameStore.state.completedAssignmentIds).toEqual([
      'assign-1',
      'assign-2',
    ])
  })
})
