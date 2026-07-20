import type {
  SqlWorkerRequest,
  SqlWorkerResponse,
  SqlWorkerResultByType,
} from '@/sql/worker/worker-messages'

interface PendingRequest {
  resolve: (value: unknown) => void
  reject: (error: Error) => void
}

/**
 * Main-thread handle to the dedicated DuckDB worker (ADR-013): spawns the
 * worker, correlates typed requests with their responses by id, and never
 * exposes DuckDB-Wasm types to callers.
 */
export class DuckDbWorkerClient {
  private worker: Worker
  private nextRequestId = 1
  private readonly pending = new Map<number, PendingRequest>()

  constructor() {
    this.worker = new Worker(
      new URL('../worker/duckdb.worker.ts', import.meta.url),
      {
        type: 'module',
      },
    )
    this.worker.onmessage = (event: MessageEvent<SqlWorkerResponse>) => {
      this.handleResponse(event.data)
    }
  }

  private handleResponse(response: SqlWorkerResponse): void {
    const pending = this.pending.get(response.id)
    if (!pending) return
    this.pending.delete(response.id)
    if (response.ok) {
      pending.resolve(response.result)
    } else {
      pending.reject(new Error(response.error))
    }
  }

  private send<T extends SqlWorkerRequest['type']>(
    request: Extract<SqlWorkerRequest, { type: T }>,
  ): Promise<SqlWorkerResultByType[T]> {
    return new Promise((resolve, reject) => {
      this.pending.set(request.id, {
        resolve: resolve as (value: unknown) => void,
        reject,
      })
      this.worker.postMessage(request)
    })
  }

  private nextId(): number {
    const id = this.nextRequestId
    this.nextRequestId += 1
    return id
  }

  initialise(): Promise<void> {
    return this.send({ id: this.nextId(), type: 'INITIALISE' })
  }

  loadChallenge(input: { schemaSql: string; seedSql: string }): Promise<void> {
    return this.send({ id: this.nextId(), type: 'LOAD_CHALLENGE', ...input })
  }

  execute(query: string): Promise<SqlWorkerResultByType['EXECUTE_QUERY']> {
    return this.send({ id: this.nextId(), type: 'EXECUTE_QUERY', query })
  }

  reset(): Promise<void> {
    return this.send({ id: this.nextId(), type: 'RESET' })
  }

  async dispose(): Promise<void> {
    await this.send({ id: this.nextId(), type: 'DISPOSE' })
    this.worker.terminate()
  }
}
