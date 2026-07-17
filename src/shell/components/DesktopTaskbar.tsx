import { useSelector } from '@tanstack/react-store'
import { tv } from 'tailwind-variants'
import { applicationRegistry } from '@/shell/application-registry'
import type { AppId } from '@/shell/desktop.types'
import {
  activateApp,
  desktopStore,
  minimizeActiveApp,
} from '@/shell/stores/desktop.store'

const taskbarEntry = tv({
  base: 'flex items-center gap-2 rounded px-3 py-1.5 text-xs hover:bg-slate-700',
  variants: {
    active: { true: 'bg-slate-700' },
  },
})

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
      className="absolute inset-x-0 bottom-0 flex h-12 items-center gap-1 border-t border-slate-700 bg-slate-900/95 px-2"
    >
      {taskbarApps.map((application) => (
        <button
          key={application.id}
          type="button"
          aria-pressed={application.id === activeAppId}
          className={taskbarEntry({ active: application.id === activeAppId })}
          onClick={() => selectTaskbarApp(application.id)}
        >
          <application.icon size={16} aria-hidden="true" />
          <span>{application.title}</span>
        </button>
      ))}
    </nav>
  )
}
