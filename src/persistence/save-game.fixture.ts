import { SAVE_GAME_VERSION, type SavedGame } from './save-game.schema'

export function makeValidSave(): SavedGame {
  return {
    version: SAVE_GAME_VERSION,
    savedAt: new Date().toISOString(),
    game: {
      careerLevel: 'unemployed',
      activeAssignmentId: 'assign-1',
      completedAssignmentIds: ['assign-0'],
      applications: [
        {
          id: 'app-1',
          jobId: 'job-1',
          companyName: 'Initech',
          status: 'submitted',
        },
      ],
      emails: [
        {
          id: 'email-1',
          from: 'hr@initech.example',
          subject: 'Hi',
          body: 'Hello',
          read: false,
          action: {
            label: 'Open assignment',
            destination: { appId: 'sql-editor', assignmentId: 'assign-1' },
          },
        },
      ],
    },
    desktop: { activeAppId: 'email', openedAppIds: ['email', 'internet'] },
    applications: {
      sqlEditor: {
        draftsByChallengeId: { 'assign-1': 'SELECT * FROM customers' },
        attemptsByChallengeId: { 'assign-1': 1 },
        hintsRevealedByChallengeId: { 'assign-1': 1 },
      },
    },
  }
}
