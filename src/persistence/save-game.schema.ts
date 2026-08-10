import { z } from 'zod'
import { appDestinationSchema } from '@/game/navigation/app-destination'
import { careerLevels, jobApplicationStatuses } from '@/game/types/game.types'

export const SAVE_GAME_VERSION = 1

const appIdSchema = z.enum(['internet', 'email', 'profile', 'sql-editor'])

const jobApplicationSchema = z.object({
  id: z.string(),
  jobId: z.string(),
  companyName: z.string(),
  status: z.enum(jobApplicationStatuses),
})

const gameEmailSchema = z.object({
  id: z.string(),
  from: z.string(),
  subject: z.string(),
  body: z.string(),
  read: z.boolean(),
  action: z
    .object({
      label: z.string(),
      destination: appDestinationSchema,
    })
    .optional(),
})

const persistedGameStateSchema = z.object({
  careerLevel: z.enum(careerLevels),
  activeAssignmentId: z.string().nullable(),
  completedAssignmentIds: z.array(z.string()),
  applications: z.array(jobApplicationSchema),
  emails: z.array(gameEmailSchema),
})

const persistedDesktopStateSchema = z.object({
  activeAppId: appIdSchema.nullable(),
  openedAppIds: z.array(appIdSchema),
})

const sqlEditorStateSchema = z.object({
  draftsByChallengeId: z.record(z.string(), z.string()),
  attemptsByChallengeId: z.record(z.string(), z.number()),
  hintsRevealedByChallengeId: z.record(z.string(), z.number()).optional(),
})

// Remaining feature-application slices (Internet tab, email read state)
// still await their own changes.
const persistedApplicationsStateSchema = z.object({
  sqlEditor: sqlEditorStateSchema,
})

export const savedGameSchema = z.object({
  version: z.literal(SAVE_GAME_VERSION),
  savedAt: z.string(),
  game: persistedGameStateSchema,
  desktop: persistedDesktopStateSchema,
  applications: persistedApplicationsStateSchema,
})

export type SavedGame = z.infer<typeof savedGameSchema>
export type PersistedGameState = z.infer<typeof persistedGameStateSchema>
export type PersistedDesktopState = z.infer<typeof persistedDesktopStateSchema>
export type PersistedApplicationsState = z.infer<
  typeof persistedApplicationsStateSchema
>
export type PersistedSqlEditorState = z.infer<typeof sqlEditorStateSchema>
