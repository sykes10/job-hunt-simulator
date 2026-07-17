import { useSelector } from '@tanstack/react-store'
import { navigateTo } from '@/game/navigation/application-navigation'
import { Button } from '@/shared/components/Button'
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
      className="absolute top-4 right-4 flex w-72 flex-col gap-2"
    >
      {notifications.map((notification) => {
        const action = notification.action
        return (
          <li
            key={notification.id}
            className="rounded-lg border border-slate-700 bg-slate-800/95 p-3 shadow-lg"
          >
            <p className="text-sm font-semibold">{notification.title}</p>
            <p className="mt-1 text-xs text-slate-300">
              {notification.message}
            </p>
            <div className="mt-2 flex gap-2">
              {action ? (
                <Button
                  variant="accent"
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
