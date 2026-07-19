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
      <div className="w-64 shrink-0 border-r border-slate-700 p-2">
        <h1 className="px-2 py-1 text-lg font-semibold">Email</h1>
        {emails.length === 0 ? (
          <p className="px-2 py-4 text-sm text-slate-400">
            Your inbox is empty.
          </p>
        ) : (
          <ul aria-label="Inbox" className="flex flex-col gap-1">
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
      <div className="flex-1 p-4">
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
        className={`flex w-full flex-col items-start gap-0.5 rounded-md p-2 text-left hover:bg-white/10 ${
          isSelected ? 'bg-white/10' : ''
        }`}
      >
        <span
          className={`text-sm ${email.read ? 'text-slate-300' : 'font-semibold'}`}
        >
          {email.subject}
        </span>
        <span className="text-xs text-slate-400">{email.from}</span>
      </button>
    </li>
  )
}

interface EmailDetailProps {
  email: GameEmail
}

function EmailDetail({ email }: EmailDetailProps) {
  return (
    <div className="flex flex-col gap-3">
      <div>
        <h2 className="text-base font-semibold">{email.subject}</h2>
        <p className="text-xs text-slate-400">{email.from}</p>
      </div>
      <p className="text-sm whitespace-pre-wrap text-slate-200">{email.body}</p>
      <div className="flex gap-2">
        {email.read ? (
          <Button size="sm" onClick={() => markEmailUnread(email.id)}>
            Mark unread
          </Button>
        ) : null}
        {email.action ? <EmailActionButton action={email.action} /> : null}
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
      variant="accent"
      size="sm"
      onClick={() => navigateTo(action.destination)}
    >
      {action.label}
    </Button>
  )
}
