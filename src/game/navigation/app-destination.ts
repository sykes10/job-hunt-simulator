import { z } from 'zod'
import type { InternetView } from '@/apps/internet/internet.types'
import type { ProfileSection } from '@/apps/profile/profile.types'

export type AppDestination =
  | {
      appId: 'internet'
      view?: InternetView
      resourceId?: string
    }
  | {
      appId: 'email'
      emailId?: string
    }
  | {
      appId: 'profile'
      section?: ProfileSection
    }
  | {
      appId: 'sql-editor'
      assignmentId?: string
    }

export const appDestinationSchema = z.discriminatedUnion('appId', [
  z.object({
    appId: z.literal('internet'),
    view: z.enum(['job-search', 'documentation', 'company']).optional(),
    resourceId: z.string().optional(),
  }),
  z.object({
    appId: z.literal('email'),
    emailId: z.string().optional(),
  }),
  z.object({
    appId: z.literal('profile'),
    section: z.enum(['overview', 'cv', 'skills']).optional(),
  }),
  z.object({
    appId: z.literal('sql-editor'),
    assignmentId: z.string().optional(),
  }),
])
