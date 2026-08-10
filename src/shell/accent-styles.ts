import type { AppAccent } from '@/shell/desktop.types'

interface AccentClasses {
  chipBg: string
  chipText: string
  chipBorder: string
  stripe: string
  dot: string
  pillActiveBg: string
  pillActiveRing: string
  toastBorder: string
  toastButton: string
}

export const accentClasses: Record<AppAccent, AccentClasses> = {
  internet: {
    chipBg: 'bg-internet/15',
    chipText: 'text-internet',
    chipBorder: 'border-internet/30',
    stripe: 'bg-internet',
    dot: 'bg-internet',
    pillActiveBg: 'bg-internet/15',
    pillActiveRing: 'ring-internet/40',
    toastBorder: 'border-l-internet',
    toastButton: 'bg-internet text-ground',
  },
  email: {
    chipBg: 'bg-email/15',
    chipText: 'text-email',
    chipBorder: 'border-email/30',
    stripe: 'bg-email',
    dot: 'bg-email',
    pillActiveBg: 'bg-email/15',
    pillActiveRing: 'ring-email/40',
    toastBorder: 'border-l-email',
    toastButton: 'bg-email text-ground',
  },
  profile: {
    chipBg: 'bg-profile/15',
    chipText: 'text-profile',
    chipBorder: 'border-profile/30',
    stripe: 'bg-profile',
    dot: 'bg-profile',
    pillActiveBg: 'bg-profile/15',
    pillActiveRing: 'ring-profile/40',
    toastBorder: 'border-l-profile',
    toastButton: 'bg-profile text-ground',
  },
  sql: {
    chipBg: 'bg-sql/15',
    chipText: 'text-sql',
    chipBorder: 'border-sql/30',
    stripe: 'bg-sql',
    dot: 'bg-sql',
    pillActiveBg: 'bg-sql/15',
    pillActiveRing: 'ring-sql/40',
    toastBorder: 'border-l-sql',
    toastButton: 'bg-sql text-ground',
  },
}
