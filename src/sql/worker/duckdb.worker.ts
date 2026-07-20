import * as duckdb from '@duckdb/duckdb-wasm'
import duckdbWorkerEh from '@duckdb/duckdb-wasm/dist/duckdb-browser-eh.worker.js?url'
import duckdbWorkerMvp from '@duckdb/duckdb-wasm/dist/duckdb-browser-mvp.worker.js?url'
import duckdbWasmEh from '@duckdb/duckdb-wasm/dist/duckdb-eh.wasm?url'
import duckdbWasmMvp from '@duckdb/duckdb-wasm/dist/duckdb-mvp.wasm?url'
import { DuckDbRuntime } from '@/sql/engine/duckdb-runtime'
import type { SqlWorkerRequest, SqlWorkerResponse } from './worker-messages'

/**
 * Runs inside a dedicated Web Worker (ADR-013), spawned by
 * `duckdb-worker-client.ts`. Owns the `AsyncDuckDB` instance, which itself
 * proxies actual query execution to DuckDB-Wasm's own internal worker —
 * SQL execution never touches the main thread either way.
 */
// Vite's `?url` imports resolve to root-relative paths; DuckDB-Wasm's own
// internal worker fetches these against a blob: base, where a root-relative
// path fails to resolve. Absolute URLs (resolved here, against this
// worker's own script URL) survive that.
function toAbsoluteUrl(path: string): string {
  return new URL(path, import.meta.url).href
}

const bundles: duckdb.DuckDBBundles = {
  mvp: {
    mainModule: toAbsoluteUrl(duckdbWasmMvp),
    mainWorker: toAbsoluteUrl(duckdbWorkerMvp),
  },
  eh: {
    mainModule: toAbsoluteUrl(duckdbWasmEh),
    mainWorker: toAbsoluteUrl(duckdbWorkerEh),
  },
}

let runtimePromise: Promise<DuckDbRuntime> | null = null

async function createRuntime(): Promise<DuckDbRuntime> {
  const bundle = await duckdb.selectBundle(bundles)
  if (!bundle.mainWorker)
    throw new Error('No DuckDB-Wasm worker bundle selected')
  const innerWorker = await duckdb.createWorker(bundle.mainWorker)
  const db = new duckdb.AsyncDuckDB(new duckdb.VoidLogger(), innerWorker)
  await db.instantiate(bundle.mainModule, bundle.pthreadWorker)
  const runtime = new DuckDbRuntime(db)
  await runtime.connect()
  return runtime
}

function ensureRuntime(): Promise<DuckDbRuntime> {
  runtimePromise ??= createRuntime()
  return runtimePromise
}

async function handle(request: SqlWorkerRequest): Promise<unknown> {
  switch (request.type) {
    case 'INITIALISE':
      await ensureRuntime()
      return undefined
    case 'LOAD_CHALLENGE': {
      const runtime = await ensureRuntime()
      await runtime.loadChallenge({
        schemaSql: request.schemaSql,
        seedSql: request.seedSql,
      })
      return undefined
    }
    case 'EXECUTE_QUERY': {
      const runtime = await ensureRuntime()
      return await runtime.execute(request.query)
    }
    case 'RESET': {
      const runtime = await ensureRuntime()
      await runtime.reset()
      return undefined
    }
    case 'DISPOSE': {
      if (runtimePromise) {
        const runtime = await runtimePromise
        await runtime.dispose()
        runtimePromise = null
      }
      return undefined
    }
  }
}

const workerScope = self as unknown as Worker

workerScope.onmessage = (event: MessageEvent<SqlWorkerRequest>) => {
  const request = event.data
  handle(request)
    .then((result) => {
      const response: SqlWorkerResponse = {
        id: request.id,
        ok: true,
        result,
      } as SqlWorkerResponse
      workerScope.postMessage(response)
    })
    .catch((error: unknown) => {
      const response: SqlWorkerResponse = {
        id: request.id,
        ok: false,
        error: error instanceof Error ? error.message : String(error),
      }
      workerScope.postMessage(response)
    })
}
