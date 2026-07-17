export type InternetView = 'job-search' | 'documentation' | 'company'

export interface InternetFeatureState {
  activeView: InternetView
  selectedResourceId: string | null
}
