# sql-engine

## Purpose

Provides a `SqlEngine` abstraction that hides DuckDB-Wasm behind an interface, running database initialisation and query execution inside a dedicated Web Worker so the SQL Editor and Challenge Runner never touch DuckDB directly or block the main thread. TBD: expand with additional engine implementations or capabilities as needed by future changes.

## Requirements

### Requirement: SqlEngine interface hides the SQL implementation from the rest of the app
The system SHALL define a `SqlEngine` interface (`initialise()`, `loadChallenge({ schemaSql, seedSql })`, `execute(query)`, `reset()`, `dispose()`) and a `QueryResult` shape (`columns: { name, type }[]`, `rows: unknown[][]`, `executionTimeMs`). No code outside `src/sql/engine/` and `src/sql/worker/` SHALL import DuckDB-Wasm directly.

#### Scenario: Feature code depends on the interface, not DuckDB
- **WHEN** the SQL Editor or Challenge Runner executes a query
- **THEN** it calls a `SqlEngine` method and never references a DuckDB-specific type or import

### Requirement: DuckDbSqlEngine executes SQL inside a Web Worker
The system SHALL provide `DuckDbSqlEngine`, an implementation of `SqlEngine` that runs DuckDB-Wasm inside a dedicated Web Worker, communicating via a typed request/response message protocol, so database initialisation and query execution never run on the main thread.

#### Scenario: Query execution does not block the main thread
- **WHEN** `execute(query)` is called
- **THEN** the query runs inside the worker and the returned promise resolves with a `QueryResult` once the worker responds

#### Scenario: Engine initialisation happens off the main thread
- **WHEN** `initialise()` is called
- **THEN** DuckDB-Wasm's setup runs inside the worker, not in the calling module

### Requirement: Challenge database lifecycle is reset, schema, seed, restore
The system SHALL implement `loadChallenge({ schemaSql, seedSql })` to reset the engine's database, execute `schemaSql` to create the challenge schema, then execute `seedSql` to seed deterministic data, so re-loading a challenge always starts from the same authored initial state.

#### Scenario: Loading a challenge recreates its database
- **WHEN** `loadChallenge` is called with a challenge's `schemaSql` and `seedSql`
- **THEN** the resulting database contains exactly the tables and rows those statements produce, regardless of any prior query history

#### Scenario: Restarting a challenge returns to its initial state
- **WHEN** `reset()` is called followed by `loadChallenge` with the same challenge
- **THEN** any data mutations made by prior player queries are gone and the database matches a fresh load

### Requirement: Engine lifecycle can be disposed
The system SHALL implement `dispose()` to terminate the worker and release DuckDB resources, so navigating away from the SQL Editor does not leak a running worker.

#### Scenario: Disposing releases the worker
- **WHEN** `dispose()` is called
- **THEN** the underlying worker is terminated and further calls to `execute` are not expected to succeed
