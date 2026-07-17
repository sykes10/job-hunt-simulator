import { beforeEach, describe, expect, it } from 'vitest'
import { emailStore, resetEmailStore } from '@/apps/email/email.store'
import {
  internetStore,
  resetInternetStore,
} from '@/apps/internet/internet.store'
import { profileStore, resetProfileStore } from '@/apps/profile/profile.store'
import {
  resetSqlEditorStore,
  sqlEditorStore,
} from '@/apps/sql-editor/sql-editor.store'
import { gameStore, resetGameStore } from '@/game/stores/game.store'
import { desktopStore, resetDesktopStore } from '@/shell/stores/desktop.store'
import { navigateTo } from './application-navigation'

describe('navigateTo', () => {
  beforeEach(() => {
    resetDesktopStore()
    resetGameStore()
    resetInternetStore()
    resetEmailStore()
    resetProfileStore()
    resetSqlEditorStore()
  })

  it('applies assignmentId to the game store, not the SQL Editor store, and opens the app', () => {
    navigateTo({ appId: 'sql-editor', assignmentId: 'assign-1' })

    expect(gameStore.state.activeAssignmentId).toBe('assign-1')
    expect(sqlEditorStore.state).not.toHaveProperty('assignmentId')
    expect(sqlEditorStore.state).not.toHaveProperty('activeAssignmentId')
    expect(desktopStore.state.activeAppId).toBe('sql-editor')
    expect(desktopStore.state.openedAppIds).toContain('sql-editor')
  })

  it('applies emailId to the email feature store and opens Email', () => {
    navigateTo({ appId: 'email', emailId: 'email-7' })

    expect(emailStore.state.selectedEmailId).toBe('email-7')
    expect(desktopStore.state.activeAppId).toBe('email')
  })

  it('applies view and resourceId to the internet feature store and opens Internet', () => {
    navigateTo({
      appId: 'internet',
      view: 'documentation',
      resourceId: 'doc-3',
    })

    expect(internetStore.state.activeView).toBe('documentation')
    expect(internetStore.state.selectedResourceId).toBe('doc-3')
    expect(desktopStore.state.activeAppId).toBe('internet')
  })

  it('applies section to the profile feature store and opens Profile', () => {
    navigateTo({ appId: 'profile', section: 'cv' })

    expect(profileStore.state.activeSection).toBe('cv')
    expect(desktopStore.state.activeAppId).toBe('profile')
  })

  it('opens the target app without touching state when optional fields are omitted', () => {
    navigateTo({ appId: 'email' })

    expect(emailStore.state.selectedEmailId).toBeNull()
    expect(desktopStore.state.activeAppId).toBe('email')
  })
})
