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

export function markEmailRead(emailId: string): void {
  setEmailRead(emailId, true)
}

export function markEmailUnread(emailId: string): void {
  setEmailRead(emailId, false)
}

function setEmailRead(emailId: string, read: boolean): void {
  gameStore.setState((state) => ({
    ...state,
    emails: state.emails.map((email) =>
      email.id === emailId ? { ...email, read } : email,
    ),
  }))
}

export function submitApplication({
  jobId,
  companyName,
}: {
  jobId: string
  companyName: string
}): void {
  gameStore.setState((state) =>
    state.applications.some((application) => application.jobId === jobId)
      ? state
      : {
          ...state,
          applications: [
            ...state.applications,
            { id: `app-${jobId}`, jobId, companyName, status: 'submitted' },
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
