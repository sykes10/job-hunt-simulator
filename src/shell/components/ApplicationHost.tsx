import { useSelector } from '@tanstack/react-store'
import { Suspense } from 'react'
import { applicationRegistry } from '@/shell/application-registry'
import { desktopStore } from '@/shell/stores/desktop.store'
import { ApplicationFrame } from './ApplicationFrame'

function ApplicationLoadingState() {
  return (
    <p role="status" className="p-4 text-sm text-ink-muted">
      Loading…
    </p>
  )
}

export function ApplicationHost() {
  const activeAppId = useSelector(desktopStore, (state) => state.activeAppId)

  if (!activeAppId) return null

  const application = applicationRegistry[activeAppId]
  const ApplicationComponent = application.component

  return (
    <ApplicationFrame application={application}>
      <Suspense fallback={<ApplicationLoadingState />}>
        <ApplicationComponent />
      </Suspense>
    </ApplicationFrame>
  )
}
