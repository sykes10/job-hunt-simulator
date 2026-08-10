import { ApplicationHost } from './ApplicationHost'
import { DesktopBackground } from './DesktopBackground'
import { DesktopIcons } from './DesktopIcons'
import { DesktopTaskbar } from './DesktopTaskbar'
import { NotificationCentre } from './NotificationCentre'

export function DesktopSurface() {
  return (
    <main className="relative h-dvh w-full overflow-hidden font-sans text-ink">
      <DesktopBackground />
      <DesktopIcons />
      <ApplicationHost />
      <NotificationCentre />
      <DesktopTaskbar />
    </main>
  )
}
