import { useSelector } from '@tanstack/react-store'
import { navigateTo } from '@/game/navigation/application-navigation'
import {
  gameStore,
  markEmailRead,
  markEmailUnread,
} from '@/game/stores/game.store'
import type { GameEmail } from '@/game/types/game.types'
import { Button } from '@/shared/components/Button'
import { emailStore, selectEmail } from './email.store'

export default function EmailApp() {
  const emails = useSelector(gameStore, (state) => state.emails)
  const selectedEmailId = useSelector(
    emailStore,
    (state) => state.selectedEmailId,
  )
  const selectedEmail =
    emails.find((email) => email.id === selectedEmailId) ?? null

  function handleSelect(email: GameEmail): void {
    selectEmail(email.id)
    if (!email.read) markEmailRead(email.id)
  }

  return (
    <div className="flex h-full">
      <div className="w-64 shrink-0 overflow-y-auto border-r border-border-soft p-3">
        <h1 className="px-1 pb-3 text-sm font-semibold text-ink-muted">
          Email
        </h1>
        {emails.length === 0 ? (
          <p className="px-1 py-4 text-sm text-ink-muted">
            Your inbox is empty.
          </p>
        ) : (
          <ul aria-label="Inbox" className="flex flex-col gap-1.5">
            {emails.map((email) => (
              <EmailListItem
                key={email.id}
                email={email}
                isSelected={email.id === selectedEmailId}
                onSelect={() => handleSelect(email)}
              />
            ))}
          </ul>
        )}
      </div>
      <div className="flex-1 overflow-y-auto p-5">
        {selectedEmail ? <EmailDetail email={selectedEmail} /> : null}
      </div>
    </div>
  )
}

interface EmailListItemProps {
  email: GameEmail
  isSelected: boolean
  onSelect: () => void
}

function EmailListItem({ email, isSelected, onSelect }: EmailListItemProps) {
  return (
    <li>
      <button
        type="button"
        aria-current={isSelected}
        onClick={onSelect}
        className={`flex w-full flex-col items-start gap-1 rounded-lg border-l-2 px-3 py-2.5 text-left ${
          email.read ? 'border-l-transparent' : 'border-l-email'
        } ${isSelected ? 'bg-surface-raised' : 'hover:bg-white/5'}`}
      >
        <span
          className={`text-sm ${email.read ? 'text-ink-muted' : 'font-semibold text-ink'}`}
        >
          {email.subject}
        </span>
        <span className="font-mono text-[10.5px] text-ink-faint">
          {email.from}
        </span>
      </button>
    </li>
  )
}

interface EmailDetailProps {
  email: GameEmail
}

function EmailDetail({ email }: EmailDetailProps) {
  return (
    <div className="flex max-w-xl flex-col gap-4">
      <div>
        <h2 className="text-base font-semibold">{email.subject}</h2>
        <p className="mt-1 font-mono text-xs text-ink-faint">{email.from}</p>
      </div>
      <p className="text-sm leading-relaxed whitespace-pre-wrap text-ink-muted">
        {email.body}
      </p>
      <div className="flex gap-2">
        {email.action ? <EmailActionButton action={email.action} /> : null}
        {email.read ? (
          <Button
            variant="muted"
            size="sm"
            onClick={() => markEmailUnread(email.id)}
          >
            Mark unread
          </Button>
        ) : null}
      </div>
    </div>
  )
}

interface EmailActionButtonProps {
  action: NonNullable<GameEmail['action']>
}

function EmailActionButton({ action }: EmailActionButtonProps) {
  return (
    <Button
      variant="email"
      size="sm"
      onClick={() => navigateTo(action.destination)}
    >
      {action.label}
    </Button>
  )
}
