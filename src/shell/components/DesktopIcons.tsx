import { applicationRegistry } from '@/shell/application-registry'
import { openApp } from '@/shell/stores/desktop.store'

const desktopApps = Object.values(applicationRegistry).filter(
  (application) => application.showOnDesktop,
)

export function DesktopIcons() {
  return (
    <ul className="absolute top-4 left-4 flex flex-col gap-3">
      {desktopApps.map((application) => (
        <li key={application.id}>
          <button
            type="button"
            aria-label={`Open ${application.title}`}
            className="flex w-20 flex-col items-center gap-1 rounded-md p-2 hover:bg-white/10"
            onClick={() => openApp(application.id)}
          >
            <application.icon size={36} aria-hidden="true" />
            <span className="text-xs">{application.title}</span>
          </button>
        </li>
      ))}
    </ul>
  )
}
