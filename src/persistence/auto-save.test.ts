import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  resetSqlEditorStore,
  setDraftSql,
  setLoadedChallenge,
} from '@/apps/sql-editor/sql-editor.store'
import { resetGameStore, setActiveAssignment } from '@/game/stores/game.store'
import {
  openApp,
  pushNotification,
  resetDesktopStore,
} from '@/shell/stores/desktop.store'
import { startAutoSave } from './auto-save'
import type { PersistenceGateway } from './persistence.gateway'

function createGatewaySpy() {
  return {
    load: vi.fn<PersistenceGateway['load']>(() => null),
    save: vi.fn<PersistenceGateway['save']>(),
    clear: vi.fn<PersistenceGateway['clear']>(),
  } satisfies PersistenceGateway
}

describe('startAutoSave', () => {
  let stop: (() => void) | undefined

  beforeEach(() => {
    vi.useFakeTimers()
    resetDesktopStore()
    resetGameStore()
    resetSqlEditorStore()
  })

  afterEach(() => {
    stop?.()
    stop = undefined
    vi.useRealTimers()
  })

  it('collapses a burst of state changes into a single debounced save', () => {
    const gateway = createGatewaySpy()
    stop = startAutoSave(gateway, 100)

    openApp('email')
    openApp('internet')
    setActiveAssignment('assign-1')

    expect(gateway.save).not.toHaveBeenCalled()

    vi.advanceTimersByTime(150)

    expect(gateway.save).toHaveBeenCalledTimes(1)
    expect(gateway.save).toHaveBeenCalledWith({
      game: expect.objectContaining({ activeAssignmentId: 'assign-1' }),
      desktop: { activeAppId: 'internet', openedAppIds: ['email', 'internet'] },
      applications: {
        sqlEditor: {
          draftsByChallengeId: {},
          attemptsByChallengeId: {},
          hintsRevealedByChallengeId: {},
        },
      },
    })
  })

  it('includes SQL Editor drafts and attempts in the saved snapshot', () => {
    const gateway = createGatewaySpy()
    stop = startAutoSave(gateway, 100)

    setLoadedChallenge('assign-1')
    setDraftSql('SELECT * FROM customers')
    vi.advanceTimersByTime(150)

    expect(gateway.save).toHaveBeenCalledWith(
      expect.objectContaining({
        applications: {
          sqlEditor: {
            draftsByChallengeId: { 'assign-1': 'SELECT * FROM customers' },
            attemptsByChallengeId: {},
            hintsRevealedByChallengeId: {},
          },
        },
      }),
    )
  })

  it('does not save for notification-only desktop changes', () => {
    const gateway = createGatewaySpy()
    stop = startAutoSave(gateway, 100)

    pushNotification({ id: 'n-1', title: 'Hi', message: 'Transient' })
    vi.advanceTimersByTime(200)

    expect(gateway.save).not.toHaveBeenCalled()
  })

  it('stops saving after the returned cleanup runs', () => {
    const gateway = createGatewaySpy()
    stop = startAutoSave(gateway, 100)

    stop()
    stop = undefined
    openApp('email')
    vi.advanceTimersByTime(200)

    expect(gateway.save).not.toHaveBeenCalled()
  })
})
