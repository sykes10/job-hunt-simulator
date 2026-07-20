import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type {
  SqlWorkerRequest,
  SqlWorkerResponse,
} from '@/sql/worker/worker-messages'

class FakeWorker {
  onmessage: ((event: MessageEvent<SqlWorkerResponse>) => void) | null = null
  postMessage = vi.fn((request: SqlWorkerRequest) => {
    FakeWorker.lastRequest = request
  })
  terminate = vi.fn()
  static lastRequest: SqlWorkerRequest | undefined

  respond(response: SqlWorkerResponse): void {
    this.onmessage?.({ data: response } as MessageEvent<SqlWorkerResponse>)
  }
}

let currentWorker: FakeWorker

describe('DuckDbWorkerClient', () => {
  beforeEach(() => {
    currentWorker = new FakeWorker()
    vi.stubGlobal(
      'Worker',
      vi.fn(function WorkerStub() {
        return currentWorker
      }),
    )
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('sends a typed request and resolves with the matching response by id', async () => {
    const { DuckDbWorkerClient } = await import('./duckdb-worker-client')
    const client = new DuckDbWorkerClient()

    const promise = client.execute('SELECT 1')
    const sent = FakeWorker.lastRequest
    expect(sent?.type).toBe('EXECUTE_QUERY')

    const result = { columns: [], rows: [], executionTimeMs: 1 }
    currentWorker.respond({ id: sent?.id ?? 0, ok: true, result })

    await expect(promise).resolves.toEqual(result)
  })

  it('rejects the matching promise on an error response', async () => {
    const { DuckDbWorkerClient } = await import('./duckdb-worker-client')
    const client = new DuckDbWorkerClient()

    const promise = client.execute('SELECT invalid')
    const sent = FakeWorker.lastRequest

    currentWorker.respond({
      id: sent?.id ?? 0,
      ok: false,
      error: 'syntax error',
    })

    await expect(promise).rejects.toThrow('syntax error')
  })

  it('uses distinct, increasing ids for successive requests', async () => {
    const { DuckDbWorkerClient } = await import('./duckdb-worker-client')
    const client = new DuckDbWorkerClient()

    void client.reset()
    const firstId = FakeWorker.lastRequest?.id
    void client.reset()
    const secondId = FakeWorker.lastRequest?.id

    expect(secondId).toBeGreaterThan(firstId ?? 0)
  })

  it('dispose sends DISPOSE and terminates the worker once it resolves', async () => {
    const { DuckDbWorkerClient } = await import('./duckdb-worker-client')
    const client = new DuckDbWorkerClient()

    const disposePromise = client.dispose()
    const sent = FakeWorker.lastRequest
    expect(sent?.type).toBe('DISPOSE')
    expect(currentWorker.terminate).not.toHaveBeenCalled()

    currentWorker.respond({ id: sent?.id ?? 0, ok: true, result: undefined })
    await disposePromise

    expect(currentWorker.terminate).toHaveBeenCalledTimes(1)
  })
})
