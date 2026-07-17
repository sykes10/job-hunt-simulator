import { Store } from '@tanstack/store'
import type { EmailFeatureState } from './email.types'

const initialEmailState: EmailFeatureState = {
  selectedEmailId: null,
}

export const emailStore = new Store<EmailFeatureState>(initialEmailState)

export function selectEmail(emailId: string | null): void {
  emailStore.setState((state) => ({ ...state, selectedEmailId: emailId }))
}

export function resetEmailStore(): void {
  emailStore.setState(() => initialEmailState)
}
