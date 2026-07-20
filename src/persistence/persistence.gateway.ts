import {
  localStorageAdapter,
  type SaveStorageAdapter,
} from './local-storage.adapter'
import {
  type PersistedApplicationsState,
  type PersistedDesktopState,
  type PersistedGameState,
  SAVE_GAME_VERSION,
  type SavedGame,
  savedGameSchema,
} from './save-game.schema'

export interface SaveSnapshot {
  game: PersistedGameState
  desktop: PersistedDesktopState
  applications: PersistedApplicationsState
}

export interface PersistenceGateway {
  load(): SavedGame | null
  save(snapshot: SaveSnapshot): void
  clear(): void
}

export function createPersistenceGateway(
  adapter: SaveStorageAdapter = localStorageAdapter,
): PersistenceGateway {
  return {
    load() {
      let raw: string | null
      try {
        raw = adapter.read()
      } catch (error) {
        console.error('Failed to read save game', error)
        return null
      }
      if (raw === null) return null

      let parsed: unknown
      try {
        parsed = JSON.parse(raw)
      } catch {
        return null
      }

      const result = savedGameSchema.safeParse(parsed)
      return result.success ? result.data : null
    },

    save(snapshot) {
      const savedGame: SavedGame = {
        version: SAVE_GAME_VERSION,
        savedAt: new Date().toISOString(),
        game: snapshot.game,
        desktop: snapshot.desktop,
        applications: snapshot.applications,
      }
      try {
        adapter.write(JSON.stringify(savedGame))
      } catch (error) {
        // Losing a save beats crashing the shell (quota, private browsing).
        console.error('Failed to write save game', error)
      }
    },

    clear() {
      try {
        adapter.clear()
      } catch (error) {
        console.error('Failed to clear save game', error)
      }
    },
  }
}

export const persistenceGateway = createPersistenceGateway()
