import type { LucideIcon } from 'lucide-react'
import type { ComponentType, LazyExoticComponent } from 'react'
import type { AppDestination } from '@/game/navigation/app-destination'

export type AppId = 'internet' | 'email' | 'profile' | 'sql-editor'

export interface DesktopAppDefinition {
  id: AppId
  title: string
  icon: LucideIcon
  component: LazyExoticComponent<ComponentType>
  canClose: boolean
  showOnDesktop: boolean
  showOnTaskbar: boolean
}

export interface DesktopNotification {
  id: string
  title: string
  message: string
  action?: {
    label: string
    destination: AppDestination
  }
}

export interface DesktopState {
  activeAppId: AppId | null
  openedAppIds: AppId[]
  notifications: DesktopNotification[]
}
