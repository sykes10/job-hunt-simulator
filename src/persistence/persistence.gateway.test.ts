import { describe, expect, it, vi } from 'vitest'
import type { SaveStorageAdapter } from './local-storage.adapter'
import { createPersistenceGateway } from './persistence.gateway'
import { makeValidSave } from './save-game.fixture'

function createMemoryAdapter(
  overrides: Partial<SaveStorageAdapter> = {},
): SaveStorageAdapter {
  let stored: string | null = null
  return {
    read: () => stored,
    write: (payload) => {
      stored = payload
    },
    clear: () => {
      stored = null
    },
    ...overrides,
  }
}

describe('persistence gateway', () => {
  it('returns null when no save exists', () => {
    const gateway = createPersistenceGateway(createMemoryAdapter())

    expect(gateway.load()).toBeNull()
  })

  it('round-trips a saved snapshot', () => {
    const gateway = createPersistenceGateway(createMemoryAdapter())
    const { game, desktop, applications } = makeValidSave()

    gateway.save({ game, desktop, applications })
    const loaded = gateway.load()

    expect(loaded).not.toBeNull()
    expect(loaded?.game).toEqual(game)
    expect(loaded?.desktop).toEqual(desktop)
    expect(loaded?.applications).toEqual(applications)
  })

  it('returns null for corrupted (non-JSON) save data', () => {
    const adapter = createMemoryAdapter()
    adapter.write('not-json{')
    const gateway = createPersistenceGateway(adapter)

    expect(gateway.load()).toBeNull()
  })

  it('returns null for JSON that fails schema validation', () => {
    const adapter = createMemoryAdapter()
    adapter.write(JSON.stringify({ version: 999, junk: true }))
    const gateway = createPersistenceGateway(adapter)

    expect(gateway.load()).toBeNull()
  })

  it('does not throw when the adapter write fails', () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    const gateway = createPersistenceGateway(
      createMemoryAdapter({
        write: () => {
          throw new Error('quota exceeded')
        },
      }),
    )
    const { game, desktop, applications } = makeValidSave()

    expect(() => gateway.save({ game, desktop, applications })).not.toThrow()
    expect(consoleError).toHaveBeenCalled()
    consoleError.mockRestore()
  })

  it('clear removes the save so the next load is fresh', () => {
    const gateway = createPersistenceGateway(createMemoryAdapter())
    const { game, desktop, applications } = makeValidSave()
    gateway.save({ game, desktop, applications })

    gateway.clear()

    expect(gateway.load()).toBeNull()
  })
})
