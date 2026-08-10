import { useSelector } from '@tanstack/react-store'
import { navigateTo } from '@/game/navigation/application-navigation'
import { Button } from '@/shared/components/Button'
import { accentClasses } from '@/shell/accent-styles'
import { desktopStore, dismissNotification } from '@/shell/stores/desktop.store'

export function NotificationCentre() {
  const notifications = useSelector(
    desktopStore,
    (state) => state.notifications,
  )

  if (notifications.length === 0) return null

  return (
    <ol
      aria-label="Notifications"
      className="absolute top-4 right-4 z-10 flex w-72 flex-col gap-2"
    >
      {notifications.map((notification) => {
        const action = notification.action
        const accent = notification.accent
          ? accentClasses[notification.accent]
          : null
        return (
          <li
            key={notification.id}
            className={`animate-toast-in rounded-lg border border-border bg-surface-raised p-3 shadow-xl ${
              accent ? `border-l-2 ${accent.toastBorder}` : ''
            }`}
          >
            <p className="text-sm font-semibold">{notification.title}</p>
            <p className="mt-1 text-xs text-ink-muted">
              {notification.message}
            </p>
            <div className="mt-2.5 flex gap-2">
              {action ? (
                <Button
                  variant={notification.accent ?? 'muted'}
                  size="sm"
                  onClick={() => {
                    navigateTo(action.destination)
                    dismissNotification(notification.id)
                  }}
                >
                  {action.label}
                </Button>
              ) : null}
              <Button
                variant="muted"
                size="sm"
                onClick={() => dismissNotification(notification.id)}
              >
                Dismiss
              </Button>
            </div>
          </li>
        )
      })}
    </ol>
  )
}
