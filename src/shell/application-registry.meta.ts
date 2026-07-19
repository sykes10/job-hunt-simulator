import type { AppId } from '@/shell/desktop.types'

/**
 * Split from `application-registry.ts` so consumers that only need
 * `canClose` (e.g. the desktop store) don't statically pull in every app's
 * lazy-loaded component, which would create an import cycle for any app
 * that calls back into desktop/navigation code (e.g. via `navigateTo`).
 */
export const canCloseByAppId: Record<AppId, boolean> = {
  internet: true,
  email: true,
  profile: false,
  'sql-editor': true,
}
