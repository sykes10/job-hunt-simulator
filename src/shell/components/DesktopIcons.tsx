import { accentClasses } from '@/shell/accent-styles'
import { applicationRegistry } from '@/shell/application-registry'
import { openApp } from '@/shell/stores/desktop.store'

const desktopApps = Object.values(applicationRegistry).filter(
  (application) => application.showOnDesktop,
)

export function DesktopIcons() {
  return (
    <ul className="absolute top-4 left-4 flex flex-col gap-3">
      {desktopApps.map((application) => {
        const accent = accentClasses[application.accent]
        return (
          <li key={application.id}>
            <button
              type="button"
              aria-label={`Open ${application.title}`}
              className="flex w-20 flex-col items-center gap-1.5 rounded-lg p-2 hover:bg-white/10"
              onClick={() => openApp(application.id)}
            >
              <span
                className={`flex size-10 items-center justify-center rounded-lg border ${accent.chipBg} ${accent.chipText} ${accent.chipBorder}`}
              >
                <application.icon size={20} aria-hidden="true" />
              </span>
              <span className="text-xs font-medium text-ink-muted">
                {application.title}
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}
