import { Store } from '@tanstack/store'
import type { InternetFeatureState, InternetView } from './internet.types'

const initialInternetState: InternetFeatureState = {
  activeView: 'job-search',
  selectedResourceId: null,
}

export const internetStore = new Store<InternetFeatureState>(
  initialInternetState,
)

export function setActiveView(view: InternetView): void {
  internetStore.setState((state) => ({ ...state, activeView: view }))
}

export function selectResource(resourceId: string | null): void {
  internetStore.setState((state) => ({
    ...state,
    selectedResourceId: resourceId,
  }))
}

export function resetInternetStore(): void {
  internetStore.setState(() => initialInternetState)
}
