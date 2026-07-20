import type { QueryResult } from '@/sql/engine/sql-engine'

export interface InitialiseRequest {
  id: number
  type: 'INITIALISE'
}

export interface LoadChallengeRequest {
  id: number
  type: 'LOAD_CHALLENGE'
  schemaSql: string
  seedSql: string
}

export interface ExecuteQueryRequest {
  id: number
  type: 'EXECUTE_QUERY'
  query: string
}

export interface ResetRequest {
  id: number
  type: 'RESET'
}

export interface DisposeRequest {
  id: number
  type: 'DISPOSE'
}

export type SqlWorkerRequest =
  | InitialiseRequest
  | LoadChallengeRequest
  | ExecuteQueryRequest
  | ResetRequest
  | DisposeRequest

export interface SqlWorkerResultByType {
  INITIALISE: undefined
  LOAD_CHALLENGE: undefined
  EXECUTE_QUERY: QueryResult
  RESET: undefined
  DISPOSE: undefined
}

export interface SqlWorkerSuccessResponse<
  T extends SqlWorkerRequest['type'] = SqlWorkerRequest['type'],
> {
  id: number
  ok: true
  result: SqlWorkerResultByType[T]
}

export interface SqlWorkerErrorResponse {
  id: number
  ok: false
  error: string
}

export type SqlWorkerResponse =
  | SqlWorkerSuccessResponse
  | SqlWorkerErrorResponse
