import type { ReactNode } from 'react'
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
  return (
    <section
      aria-label={application.title}
      className="absolute inset-4 bottom-16 flex flex-col overflow-hidden rounded-lg border border-slate-700 bg-slate-800 shadow-2xl"
    >
      <header className="flex items-center gap-2 border-b border-slate-700 bg-slate-900 px-3 py-2">
        <application.icon size={16} aria-hidden="true" />
        <h2 className="flex-1 text-sm font-medium">{application.title}</h2>
        <button
          type="button"
          aria-label={`Minimize ${application.title}`}
          className="rounded px-2 py-0.5 hover:bg-slate-700"
          onClick={() => minimizeActiveApp()}
        >
          _
        </button>
        {application.canClose ? (
          <button
            type="button"
            aria-label={`Close ${application.title}`}
            className="rounded px-2 py-0.5 hover:bg-red-600"
            onClick={() => closeApp(application.id)}
          >
            ×
          </button>
        ) : null}
      </header>
      <div className="flex-1 overflow-auto">{children}</div>
    </section>
  )
}
