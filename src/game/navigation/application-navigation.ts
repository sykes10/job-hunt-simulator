import { selectEmail } from '@/apps/email/email.store'
import { selectResource, setActiveView } from '@/apps/internet/internet.store'
import { setActiveSection } from '@/apps/profile/profile.store'
import { setActiveAssignment } from '@/game/stores/game.store'
import { openApp } from '@/shell/stores/desktop.store'
import type { AppDestination } from './app-destination'

/**
 * The one intentional cross-application coupling point (ADR-006): each
 * destination field is applied to the store that owns it — assignment
 * selection belongs to the game store, UI-level fields to feature stores.
 */
export function navigateTo(destination: AppDestination): void {
  applyDestinationState(destination)
  openApp(destination.appId)
}

function applyDestinationState(destination: AppDestination): void {
  switch (destination.appId) {
    case 'internet':
      if (destination.view !== undefined) setActiveView(destination.view)
      if (destination.resourceId !== undefined)
        selectResource(destination.resourceId)
      break
    case 'email':
      if (destination.emailId !== undefined) selectEmail(destination.emailId)
      break
    case 'profile':
      if (destination.section !== undefined)
        setActiveSection(destination.section)
      break
    case 'sql-editor':
      if (destination.assignmentId !== undefined)
        setActiveAssignment(destination.assignmentId)
      break
  }
}
