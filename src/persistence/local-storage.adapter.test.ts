import { beforeEach, describe, expect, it } from 'vitest'
import { localStorageAdapter } from './local-storage.adapter'

describe('localStorageAdapter', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('returns null when nothing is stored', () => {
    expect(localStorageAdapter.read()).toBeNull()
  })

  it('round-trips a written payload', () => {
    localStorageAdapter.write('{"hello":"world"}')

    expect(localStorageAdapter.read()).toBe('{"hello":"world"}')
  })

  it('clear removes the stored payload', () => {
    localStorageAdapter.write('payload')

    localStorageAdapter.clear()

    expect(localStorageAdapter.read()).toBeNull()
  })
})
