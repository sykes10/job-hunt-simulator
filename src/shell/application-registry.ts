import { Database, Globe, Mail, UserRound } from 'lucide-react'
import { lazy } from 'react'
import { canCloseByAppId } from '@/shell/application-registry.meta'
import type { AppId, DesktopAppDefinition } from '@/shell/desktop.types'

export const applicationRegistry: Record<AppId, DesktopAppDefinition> = {
  internet: {
    id: 'internet',
    title: 'Internet',
    icon: Globe,
    accent: 'internet',
    component: lazy(() => import('@/apps/internet/InternetApp')),
    canClose: canCloseByAppId.internet,
    showOnDesktop: true,
    showOnTaskbar: true,
  },
  email: {
    id: 'email',
    title: 'Email',
    icon: Mail,
    accent: 'email',
    component: lazy(() => import('@/apps/email/EmailApp')),
    canClose: canCloseByAppId.email,
    showOnDesktop: true,
    showOnTaskbar: true,
  },
  profile: {
    id: 'profile',
    title: 'Profile',
    icon: UserRound,
    accent: 'profile',
    component: lazy(() => import('@/apps/profile/ProfileApp')),
    canClose: canCloseByAppId.profile,
    showOnDesktop: true,
    showOnTaskbar: true,
  },
  'sql-editor': {
    id: 'sql-editor',
    title: 'SQL Studio',
    icon: Database,
    accent: 'sql',
    component: lazy(() => import('@/apps/sql-editor/SqlEditorApp')),
    canClose: canCloseByAppId['sql-editor'],
    showOnDesktop: true,
    showOnTaskbar: true,
  },
}
