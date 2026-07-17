import { Store } from '@tanstack/store'
import { createInitialGameState, type GameState } from '@/game/types/game.types'

export const gameStore = new Store<GameState>(createInitialGameState())

export function setActiveAssignment(assignmentId: string | null): void {
  gameStore.setState((state) => ({
    ...state,
    activeAssignmentId: assignmentId,
  }))
}

export function completeAssignment(assignmentId: string): void {
  gameStore.setState((state) =>
    state.completedAssignmentIds.includes(assignmentId)
      ? state
      : {
          ...state,
          completedAssignmentIds: [
            ...state.completedAssignmentIds,
            assignmentId,
          ],
        },
  )
}

export function initializeGameState(persisted: GameState): void {
  gameStore.setState(() => persisted)
}

export function resetGameStore(): void {
  gameStore.setState(() => createInitialGameState())
}
