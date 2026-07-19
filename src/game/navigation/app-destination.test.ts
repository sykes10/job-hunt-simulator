import { describe, expect, it } from 'vitest'
import { appDestinationSchema } from './app-destination'

describe('appDestinationSchema', () => {
  it.each([
    { appId: 'internet', view: 'documentation', resourceId: 'doc-3' },
    { appId: 'email', emailId: 'email-7' },
    { appId: 'profile', section: 'cv' },
    { appId: 'sql-editor', assignmentId: 'assign-1' },
  ])('accepts a valid $appId destination', (destination) => {
    expect(appDestinationSchema.safeParse(destination).success).toBe(true)
  })

  it('rejects an unknown appId', () => {
    expect(appDestinationSchema.safeParse({ appId: 'terminal' }).success).toBe(
      false,
    )
  })

  it('rejects a structurally-invalid variant', () => {
    expect(
      appDestinationSchema.safeParse({ appId: 'internet', view: 'terminal' })
        .success,
    ).toBe(false)
    expect(
      appDestinationSchema.safeParse({ appId: 'sql-editor', assignmentId: 42 })
        .success,
    ).toBe(false)
  })
})
