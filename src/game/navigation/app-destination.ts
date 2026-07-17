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
