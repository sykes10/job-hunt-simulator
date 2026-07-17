import { Store } from '@tanstack/store'
import { applicationRegistry } from '@/shell/application-registry'
import type {
  AppId,
  DesktopNotification,
  DesktopState,
} from '@/shell/desktop.types'

const initialDesktopState: DesktopState = {
  activeAppId: null,
  openedAppIds: [],
  notifications: [],
}

export const desktopStore = new Store<DesktopState>(initialDesktopState)

export function openApp(appId: AppId): void {
  desktopStore.setState((state) => ({
    ...state,
    openedAppIds: state.openedAppIds.includes(appId)
      ? state.openedAppIds
      : [...state.openedAppIds, appId],
    activeAppId: appId,
  }))
}

export function activateApp(appId: AppId): void {
  desktopStore.setState((state) =>
    state.openedAppIds.includes(appId)
      ? { ...state, activeAppId: appId }
      : state,
  )
}

export function minimizeActiveApp(): void {
  desktopStore.setState((state) => ({ ...state, activeAppId: null }))
}

export function closeApp(appId: AppId): void {
  if (!applicationRegistry[appId].canClose) return

  desktopStore.setState((state) => ({
    ...state,
    openedAppIds: state.openedAppIds.filter((openedId) => openedId !== appId),
    activeAppId: state.activeAppId === appId ? null : state.activeAppId,
  }))
}

export function pushNotification(notification: DesktopNotification): void {
  desktopStore.setState((state) => ({
    ...state,
    notifications: [...state.notifications, notification],
  }))
}

export function dismissNotification(notificationId: string): void {
  desktopStore.setState((state) => ({
    ...state,
    notifications: state.notifications.filter(
      (notification) => notification.id !== notificationId,
    ),
  }))
}

export function initializeDesktopState(
  persisted: Pick<DesktopState, 'activeAppId' | 'openedAppIds'>,
): void {
  desktopStore.setState((state) => ({
    ...state,
    activeAppId: persisted.activeAppId,
    openedAppIds: persisted.openedAppIds,
  }))
}

export function resetDesktopStore(): void {
  desktopStore.setState(() => initialDesktopState)
}
