const STORAGE_KEY = 'job-hunt-simulator/save-game'

export interface SaveStorageAdapter {
  read(): string | null
  write(payload: string): void
  clear(): void
}

export const localStorageAdapter: SaveStorageAdapter = {
  read() {
    return window.localStorage.getItem(STORAGE_KEY)
  },
  write(payload) {
    window.localStorage.setItem(STORAGE_KEY, payload)
  },
  clear() {
    window.localStorage.removeItem(STORAGE_KEY)
  },
}
