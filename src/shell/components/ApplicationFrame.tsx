import type { ReactNode } from 'react'
import { accentClasses } from '@/shell/accent-styles'
import type { DesktopAppDefinition } from '@/shell/desktop.types'
import { closeApp, minimizeActiveApp } from '@/shell/stores/desktop.store'

interface ApplicationFrameProps {
  application: DesktopAppDefinition
  children: ReactNode
}

export function ApplicationFrame({
  application,
  children,
}: ApplicationFrameProps) {
  const accent = accentClasses[application.accent]

  return (
    <section
      aria-label={application.title}
      className="absolute inset-4 bottom-16 flex flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-2xl"
    >
      <header className="relative flex items-center gap-2 border-b border-border bg-surface-raised px-3 py-2.5">
        <span className={`absolute inset-x-0 top-0 h-0.5 ${accent.stripe}`} />
        <span
          className={`flex size-6 items-center justify-center rounded-md ${accent.chipBg} ${accent.chipText}`}
        >
          <application.icon size={13} aria-hidden="true" />
        </span>
        <h2 className="flex-1 text-sm font-semibold">{application.title}</h2>
        <button
          type="button"
          aria-label={`Minimize ${application.title}`}
          className="flex size-6 items-center justify-center rounded-md text-ink-muted hover:bg-white/10 hover:text-ink"
          onClick={() => minimizeActiveApp()}
        >
          &#8722;
        </button>
        {application.canClose ? (
          <button
            type="button"
            aria-label={`Close ${application.title}`}
            className="flex size-6 items-center justify-center rounded-md text-ink-muted hover:bg-danger hover:text-ground"
            onClick={() => closeApp(application.id)}
          >
            &#10005;
          </button>
        ) : null}
      </header>
      <div className="flex-1 overflow-auto">{children}</div>
    </section>
  )
}
