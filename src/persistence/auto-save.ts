import { debounce } from '@tanstack/pacer'
import { gameStore } from '@/game/stores/game.store'
import type { DesktopState } from '@/shell/desktop.types'
import { desktopStore } from '@/shell/stores/desktop.store'
import {
  type PersistenceGateway,
  persistenceGateway,
} from './persistence.gateway'
import type { PersistedDesktopState } from './save-game.schema'

const AUTO_SAVE_WAIT_MS = 500

function selectPersistedDesktop(state: DesktopState): PersistedDesktopState {
  return { activeAppId: state.activeAppId, openedAppIds: state.openedAppIds }
}

function persistedDesktopEquals(
  a: PersistedDesktopState,
  b: PersistedDesktopState,
): boolean {
  return (
    a.activeAppId === b.activeAppId &&
    a.openedAppIds.length === b.openedAppIds.length &&
    a.openedAppIds.every((appId, index) => appId === b.openedAppIds[index])
  )
}

export function startAutoSave(
  gateway: PersistenceGateway = persistenceGateway,
  wait: number = AUTO_SAVE_WAIT_MS,
): () => void {
  const write = debounce(
    () => {
      gateway.save({
        game: gameStore.state,
        desktop: selectPersistedDesktop(desktopStore.state),
      })
    },
    { wait },
  )

  // Notifications are transient (spec: not persisted), so desktop changes
  // only schedule a save when the persisted projection actually changed.
  let lastDesktop = selectPersistedDesktop(desktopStore.state)
  const desktopSubscription = desktopStore.subscribe((state: DesktopState) => {
    const next = selectPersistedDesktop(state)
    if (persistedDesktopEquals(next, lastDesktop)) return
    lastDesktop = next
    write()
  })

  let lastGameState = gameStore.state
  const gameSubscription = gameStore.subscribe((state) => {
    if (state === lastGameState) return
    lastGameState = state
    write()
  })

  return () => {
    desktopSubscription.unsubscribe()
    gameSubscription.unsubscribe()
  }
}
