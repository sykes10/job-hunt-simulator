import { gameStore } from '@/game/stores/game.store'

/**
 * Seeds one email into the game store for manual testing in `pnpm dev`.
 * No-ops in production builds and whenever a loaded save already has
 * emails, so it never clobbers real narrative progress — but it does
 * apply on top of an old, empty-inbox save (a stale save this seed
 * itself is otherwise the most common cause of).
 */
export function seedDevGameState(): void {
  if (!import.meta.env.DEV) return
  if (gameStore.state.emails.length > 0) return

  gameStore.setState((state) => ({
    ...state,
    emails: [
      {
        id: 'dev-email-1',
        from: 'hr@initech.example',
        subject: 'Welcome to Initech',
        body: "Thanks for applying! We've lined up your first SQL assignment.",
        read: false,
        action: {
          label: 'Open assignment',
          destination: { appId: 'sql-editor', assignmentId: 'assign-1' },
        },
      },
    ],
  }))
}
