import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  activateApp,
  closeApp,
  desktopStore,
  dismissNotification,
  minimizeActiveApp,
  openApp,
  pushNotification,
  resetDesktopStore,
} from './desktop.store'

vi.mock('@/shell/application-registry', () => ({
  applicationRegistry: {
    internet: { id: 'internet', canClose: true },
    email: { id: 'email', canClose: true },
    profile: { id: 'profile', canClose: false },
    'sql-editor': { id: 'sql-editor', canClose: true },
  },
}))

describe('desktop store', () => {
  beforeEach(() => {
    resetDesktopStore()
  })

  it('holds only presentation state, no game fields', () => {
    expect(Object.keys(desktopStore.state).sort()).toEqual([
      'activeAppId',
      'notifications',
      'openedAppIds',
    ])
  })

  it('openApp adds a new app and makes it active', () => {
    openApp('email')

    expect(desktopStore.state.openedAppIds).toEqual(['email'])
    expect(desktopStore.state.activeAppId).toBe('email')
  })

  it('openApp on an already-opened app activates without duplicating', () => {
    openApp('email')
    openApp('internet')
    openApp('email')

    expect(desktopStore.state.openedAppIds).toEqual(['email', 'internet'])
    expect(desktopStore.state.activeAppId).toBe('email')
  })

  it('activateApp switches to an opened app', () => {
    openApp('email')
    openApp('internet')

    activateApp('email')

    expect(desktopStore.state.activeAppId).toBe('email')
  })

  it('activateApp ignores apps that are not opened', () => {
    openApp('email')

    activateApp('internet')

    expect(desktopStore.state.activeAppId).toBe('email')
    expect(desktopStore.state.openedAppIds).toEqual(['email'])
  })

  it('minimizeActiveApp clears the active app but keeps it opened', () => {
    openApp('internet')

    minimizeActiveApp()

    expect(desktopStore.state.activeAppId).toBeNull()
    expect(desktopStore.state.openedAppIds).toEqual(['internet'])
  })

  it('closeApp removes the active app and clears activeAppId', () => {
    openApp('email')

    closeApp('email')

    expect(desktopStore.state.openedAppIds).toEqual([])
    expect(desktopStore.state.activeAppId).toBeNull()
  })

  it('closeApp on an inactive app keeps the active app unchanged', () => {
    openApp('email')
    openApp('internet')

    closeApp('email')

    expect(desktopStore.state.openedAppIds).toEqual(['internet'])
    expect(desktopStore.state.activeAppId).toBe('internet')
  })

  it('closeApp is a no-op when the registry definition has canClose: false', () => {
    openApp('profile')

    closeApp('profile')

    expect(desktopStore.state.openedAppIds).toEqual(['profile'])
    expect(desktopStore.state.activeAppId).toBe('profile')
  })

  it('pushNotification appends and dismissNotification removes by id', () => {
    pushNotification({
      id: 'n-1',
      title: 'New email',
      message: 'You have mail',
    })
    pushNotification({ id: 'n-2', title: 'Offer', message: 'Congrats' })

    expect(desktopStore.state.notifications.map((n) => n.id)).toEqual([
      'n-1',
      'n-2',
    ])

    dismissNotification('n-1')

    expect(desktopStore.state.notifications.map((n) => n.id)).toEqual(['n-2'])
  })
})
