import { useSelector } from '@tanstack/react-store'
import { accentClasses } from '@/shell/accent-styles'
import { applicationRegistry } from '@/shell/application-registry'
import type { AppId } from '@/shell/desktop.types'
import {
  activateApp,
  desktopStore,
  minimizeActiveApp,
} from '@/shell/stores/desktop.store'

function selectTaskbarApp(appId: AppId): void {
  if (desktopStore.state.activeAppId === appId) {
    minimizeActiveApp()
    return
  }
  activateApp(appId)
}

export function DesktopTaskbar() {
  const openedAppIds = useSelector(desktopStore, (state) => state.openedAppIds)
  const activeAppId = useSelector(desktopStore, (state) => state.activeAppId)

  const taskbarApps = openedAppIds
    .map((appId) => applicationRegistry[appId])
    .filter((application) => application.showOnTaskbar)

  return (
    <nav
      aria-label="Taskbar"
      className="absolute inset-x-0 bottom-0 flex h-12 items-center gap-1.5 border-t border-border bg-surface-sunken/95 px-3 backdrop-blur-sm"
    >
      {taskbarApps.map((application) => {
        const isActive = application.id === activeAppId
        const accent = accentClasses[application.accent]
        return (
          <button
            key={application.id}
            type="button"
            aria-pressed={isActive}
            className={`flex items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold ${
              isActive
                ? `text-ink ring-1 ${accent.pillActiveBg} ${accent.pillActiveRing}`
                : 'text-ink-muted hover:bg-white/5'
            }`}
            onClick={() => selectTaskbarApp(application.id)}
          >
            <span
              className={`size-1.5 rounded-full ${isActive ? accent.dot : 'bg-ink-faint'}`}
            />
            {application.title}
          </button>
        )
      })}
    </nav>
  )
}
