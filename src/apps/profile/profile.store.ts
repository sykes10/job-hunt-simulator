import { Store } from '@tanstack/store'
import type { ProfileFeatureState, ProfileSection } from './profile.types'

const initialProfileState: ProfileFeatureState = {
  activeSection: 'overview',
}

export const profileStore = new Store<ProfileFeatureState>(initialProfileState)

export function setActiveSection(section: ProfileSection): void {
  profileStore.setState((state) => ({ ...state, activeSection: section }))
}

export function resetProfileStore(): void {
  profileStore.setState(() => initialProfileState)
}
