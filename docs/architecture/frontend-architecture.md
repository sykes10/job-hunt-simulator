# SQL Career Game — Frontend Architecture

**Status:** Initial architecture  
**Scope:** Simulated desktop and frontend platform boundaries  
**Architecture notation:** C4 Model  
**Implementation target:** React, TypeScript and Vite

---

## 1. Purpose

The game presents itself as a simulated computer desktop. The desktop hosts four applications:

- Internet
- Email
- Profile / CV
- SQL Editor

The simulation is intentionally constrained. It should feel like a computer without reproducing a real operating system.

The player can:

- Open an application from a desktop icon.
- Switch between opened applications through a taskbar.
- Minimise or close an application.
- See unread email badges and desktop notifications.
- Switch between two or three predefined Internet tabs.
- Follow actions between applications, such as opening a SQL assignment from an email.
- Keep application state while switching between applications.

The player cannot:

- Move or resize windows.
- Display multiple applications simultaneously.
- Create arbitrary browser tabs.
- Browse external websites.
- Install applications.
- Access a real filesystem.
- Open multiple instances of the same application.

---

## 2. Architectural Principles

### 2.1 The desktop is a navigation shell

The desktop shell presents and switches applications. It does not own job-search rules, email content, SQL execution, career progression or profile generation.

### 2.2 Only one application is visible

Applications may remain open in the background, but only one application is visible at a time. This removes the need for window positioning, focus management, z-index coordination, resizing and overlapping windows.

### 2.3 Applications are registered

The desktop resolves applications through a registry rather than hard-coding feature imports throughout the shell.

```ts
export type AppId =
  | 'internet'
  | 'email'
  | 'profile'
  | 'sql-editor'

export interface DesktopAppDefinition {
  id: AppId
  title: string
  icon: React.ComponentType
  component: React.LazyExoticComponent<React.ComponentType>
  canClose: boolean
  showOnDesktop: boolean
  showOnTaskbar: boolean
}
```

### 2.4 Desktop state and game state remain separate

Desktop state describes the simulated computer interface. Game state describes player progression and narrative state.

```ts
interface DesktopState {
  activeAppId: AppId | null
  openedAppIds: AppId[]
  notifications: DesktopNotification[]
}

interface GameState {
  careerLevel: CareerLevel
  activeAssignmentId: string | null
  completedAssignmentIds: string[]
  applications: JobApplication[]
  emails: GameEmail[]
}
```

### 2.5 Infrastructure is accessed through adapters

React components do not access DuckDB, Web Workers, browser persistence or authored content directly. Each external capability is hidden behind a typed application boundary.

---

# 3. C4 Level 1 — System Context

## 3.1 System

**SQL Career Game**

A browser-based learning game in which the player searches for jobs, receives take-home assignments, solves SQL challenges and progresses through a simulated software career.

```mermaid
flowchart LR
    Player["Player"]
    Game["SQL Career Game<br/>Browser-based simulated computer"]
    Persistence["Browser Persistence<br/>Save-game and UI state"]
    Content["Authored Game Content<br/>Jobs, emails, tasks and documentation"]

    Player -->|"Uses desktop and completes challenges"| Game
    Game -->|"Reads and writes save data"| Persistence
    Game -->|"Loads authored game content"| Content
```

## 3.2 Player

The player uses the simulated computer, applies for jobs, reads emails, manages their profile and completes SQL assignments.

## 3.3 Browser Persistence

Stores serialisable state such as:

- Career progress
- Open and active applications
- Read and unread emails
- Active Internet tab
- In-progress SQL drafts
- Completed assignments

The MVP may use `localStorage`. The persistence interface must allow migration to IndexedDB later.

## 3.4 Authored Game Content

Contains:

- Job listings
- Company information
- Emails
- SQL assignments
- SQL documentation
- Progression rules

The MVP packages this content with the frontend as TypeScript or JSON modules.

---

# 4. C4 Level 2 — Container Diagram

```mermaid
flowchart LR
    Player["Player"]

    subgraph GameSystem["SQL Career Game"]
        WebClient["Game Web Client<br/>React, TypeScript, Vite"]
        SqlWorker["SQL Execution Worker<br/>DuckDB-Wasm"]
        SaveStore["Local Save Store<br/>localStorage or IndexedDB"]
        ContentStore["Static Content Package<br/>TypeScript or JSON"]
    end

    Player -->|"Interacts using a browser"| WebClient
    WebClient -->|"Runs SQL through typed messages"| SqlWorker
    WebClient -->|"Loads jobs, emails, tasks and docs"| ContentStore
    WebClient -->|"Persists and restores state"| SaveStore
```

## 4.1 Game Web Client

**Technology**

- React 19
- TypeScript
- Vite
- TanStack Store
- Monaco Editor
- Zod
- Vitest
- React Testing Library
- Playwright

**Responsibilities**

- Render the simulated desktop.
- Manage application lifecycle and navigation.
- Render the four applications.
- Coordinate cross-application actions.
- Manage game progression.
- Persist player and application state.
- Communicate with the SQL worker.

React is selected because the project will use Monaco Editor and also provides strategic portfolio value. The architecture does not rely on framework-specific operating-system libraries.

## 4.2 SQL Execution Worker

**Technology**

- DuckDB-Wasm
- Browser Web Worker

**Responsibilities**

- Initialise the SQL engine outside the main UI thread.
- Create the challenge schema.
- Seed challenge data.
- Execute player and reference queries.
- Return serialisable query results and errors.
- Reset the database between assignments.

The worker must not own gameplay progression or challenge validation policy.

## 4.3 Static Content Package

**Technology**

- TypeScript modules or JSON
- Zod schemas for development-time and startup validation

**Responsibilities**

- Define jobs, emails, assignments and documentation.
- Define expected queries and validation configuration.
- Define progression prerequisites.

## 4.4 Local Save Store

**Technology**

- `localStorage` initially
- IndexedDB behind the same adapter if required later

**Responsibilities**

- Store serialisable game and application state.
- Restore interrupted sessions.
- Support save-schema migrations.
- Support resetting player progress.

The DuckDB database itself is not persisted in the MVP.

---

# 5. C4 Level 3 — Game Web Client Components

```mermaid
flowchart TB
    Bootstrap["Application Bootstrap"]

    subgraph Shell["Desktop Shell"]
        Desktop["Desktop Surface"]
        Icons["Desktop Icons"]
        AppHost["Application Host"]
        Frame["Application Frame"]
        Taskbar["Taskbar"]
        Notifications["Notification Centre"]
        Registry["Application Registry"]
        DesktopStore["Desktop Store"]
    end

    subgraph Features["Desktop Applications"]
        Internet["Internet Application"]
        Email["Email Application"]
        Profile["Profile / CV Application"]
        SqlEditor["SQL Editor Application"]
    end

    subgraph GameCore["Game Core"]
        GameStore["Game Store"]
        Navigation["Application Navigation Service"]
        Events["Game Event Coordinator"]
        ContentGateway["Content Gateway"]
        SaveGateway["Persistence Gateway"]
    end

    subgraph SqlPlatform["SQL Platform"]
        SqlEngine["SQL Engine Adapter"]
        ChallengeRunner["Challenge Runner"]
        ResultValidator["Result Validator"]
        WorkerClient["DuckDB Worker Client"]
    end

    Bootstrap --> Desktop
    Bootstrap --> GameStore
    Bootstrap --> SqlEngine

    Desktop --> Icons
    Desktop --> AppHost
    Desktop --> Taskbar
    Desktop --> Notifications

    Icons --> DesktopStore
    Taskbar --> DesktopStore
    Notifications --> DesktopStore
    DesktopStore --> Registry
    AppHost --> Registry
    AppHost --> Frame

    Registry --> Internet
    Registry --> Email
    Registry --> Profile
    Registry --> SqlEditor

    Internet --> GameStore
    Email --> GameStore
    Profile --> GameStore
    SqlEditor --> GameStore

    Internet --> Navigation
    Email --> Navigation
    Profile --> Navigation
    SqlEditor --> Navigation

    SqlEditor --> ChallengeRunner
    ChallengeRunner --> SqlEngine
    ChallengeRunner --> ResultValidator
    SqlEngine --> WorkerClient

    Events --> GameStore
    Events --> DesktopStore
    Events --> Navigation

    GameStore --> ContentGateway
    GameStore --> SaveGateway
```

---

# 6. Desktop Shell Components

## 6.1 Desktop Surface

The root presentation component for the computer simulation.

**Responsibilities**

- Render the desktop background.
- Render desktop icons.
- Render the active application.
- Render the taskbar.
- Render notifications.
- Define the bounded desktop viewport.

```tsx
export function DesktopSurface() {
  return (
    <main className="desktop-surface">
      <DesktopBackground />
      <DesktopIcons />
      <ApplicationHost />
      <NotificationCentre />
      <DesktopTaskbar />
    </main>
  )
}
```

## 6.2 Desktop Icons

Initial icons:

- Internet
- Email
- Profile
- SQL Editor

The icons read launchable applications from the registry and call the desktop store. They do not import application implementations.

## 6.3 Application Registry

```ts
export const applicationRegistry: Record<AppId, DesktopAppDefinition> = {
  internet: {
    id: 'internet',
    title: 'Internet',
    icon: BrowserIcon,
    component: lazy(() => import('@/apps/internet/InternetApp')),
    canClose: true,
    showOnDesktop: true,
    showOnTaskbar: true,
  },
  email: {
    id: 'email',
    title: 'Email',
    icon: MailIcon,
    component: lazy(() => import('@/apps/email/EmailApp')),
    canClose: true,
    showOnDesktop: true,
    showOnTaskbar: true,
  },
  profile: {
    id: 'profile',
    title: 'Profile',
    icon: UserIcon,
    component: lazy(() => import('@/apps/profile/ProfileApp')),
    canClose: true,
    showOnDesktop: true,
    showOnTaskbar: true,
  },
  'sql-editor': {
    id: 'sql-editor',
    title: 'SQL Studio',
    icon: DatabaseIcon,
    component: lazy(() => import('@/apps/sql-editor/SqlEditorApp')),
    canClose: true,
    showOnDesktop: true,
    showOnTaskbar: true,
  },
}
```

## 6.4 Application Host

The host renders one active application. Application state is held in TanStack Store feature stores, so unmounting an inactive application does not discard meaningful state.

```tsx
export function ApplicationHost() {
  const activeAppId = useDesktopStore(state => state.activeAppId)

  if (!activeAppId) return null

  const application = applicationRegistry[activeAppId]
  const Application = application.component

  return (
    <ApplicationFrame application={application}>
      <Suspense fallback={<ApplicationLoadingState />}>
        <Application />
      </Suspense>
    </ApplicationFrame>
  )
}
```

Keeping every application permanently mounted is unnecessary. Persistent state belongs in stores rather than relying on hidden component trees.

## 6.5 Application Frame

Provides shared simulated-OS chrome:

```text
┌───────────────────────────────────────────────┐
│ Internet                                _   × │
├───────────────────────────────────────────────┤
│                                               │
│              Application content              │
│                                               │
└───────────────────────────────────────────────┘
```

It owns title, icon, minimise and close controls, but contains no feature-specific logic.

## 6.6 Taskbar

Displays opened applications, highlights the active application and allows switching or minimising.

```ts
function selectTaskbarApp(appId: AppId) {
  const state = useDesktopStore.getState()

  if (state.activeAppId === appId) {
    state.minimizeActiveApp()
    return
  }

  state.activateApp(appId)
}
```

## 6.7 Notification Centre

Displays game-triggered notifications. Notification actions contain typed navigation destinations rather than callbacks.

```ts
interface DesktopNotification {
  id: string
  title: string
  message: string
  action?: {
    label: string
    destination: AppDestination
  }
}
```

---

# 7. Desktop Store

A TanStack Store instance owns simulated desktop state.

```ts
export interface DesktopState {
  activeAppId: AppId | null
  openedAppIds: AppId[]
  notifications: DesktopNotification[]

  openApp(appId: AppId): void
  activateApp(appId: AppId): void
  minimizeActiveApp(): void
  closeApp(appId: AppId): void
  pushNotification(notification: DesktopNotification): void
  dismissNotification(notificationId: string): void
}
```

Closing an application removes it from the taskbar but does not automatically delete feature state.

---

# 8. Application Navigation Service

Applications navigate through typed destinations instead of importing other applications or manipulating unrelated stores directly.

```ts
export type AppDestination =
  | {
      appId: 'internet'
      view?: 'jobs' | 'documentation' | 'company'
      resourceId?: string
    }
  | {
      appId: 'email'
      emailId?: string
    }
  | {
      appId: 'profile'
      section?: 'overview' | 'cv' | 'skills'
    }
  | {
      appId: 'sql-editor'
      assignmentId?: string
    }
```

```ts
export function navigateTo(destination: AppDestination) {
  applyDestinationState(destination)
  useDesktopStore.getState().openApp(destination.appId)
}
```

---

# 9. Application Boundaries

## 9.1 Internet

A simulated browser with two or three fixed tabs:

- Job Search
- SQL Documentation
- Optional Company Page

The player can switch tabs but cannot create, close or reorder them.

```ts
interface InternetState {
  activeTab: 'job-search' | 'documentation' | 'company'
  selectedJobId: string | null
  selectedDocumentationPageId: string | null
}
```

## 9.2 Email

Owns inbox presentation, email selection, read state and narrative actions. Desktop notifications remain a shell responsibility.

## 9.3 Profile / CV

Presents the player's professional identity, career level, skills, experience and CV. It reads progression state but does not calculate progression.

## 9.4 SQL Editor

Owns the assignment interface, Monaco Editor integration, schema browser, query execution controls, result table and submission feedback.

It does not import DuckDB directly. All execution goes through the SQL Engine interface.

---

# 10. SQL Platform Architecture

## 10.1 SQL Engine interface

```ts
export interface SqlEngine {
  initialise(): Promise<void>

  loadChallenge(input: {
    schemaSql: string
    seedSql: string
  }): Promise<void>

  execute(query: string): Promise<QueryResult>
  reset(): Promise<void>
  dispose(): Promise<void>
}

export interface QueryResult {
  columns: Array<{
    name: string
    type: string
  }>
  rows: unknown[][]
  executionTimeMs: number
}
```

The initial implementation is `DuckDbSqlEngine`. The rest of the frontend depends only on `SqlEngine`, allowing PGlite or another engine to be introduced later.

## 10.2 DuckDB worker boundary

```mermaid
sequenceDiagram
    participant UI as SQL Editor
    participant Runner as Challenge Runner
    participant Engine as SQL Engine Adapter
    participant Worker as Web Worker
    participant DuckDB as DuckDB-Wasm

    UI->>Runner: Run query
    Runner->>Engine: execute(sql)
    Engine->>Worker: postMessage(EXECUTE_QUERY)
    Worker->>DuckDB: Execute SQL
    DuckDB-->>Worker: Result or error
    Worker-->>Engine: Serializable response
    Engine-->>Runner: QueryResult
    Runner-->>UI: Display result
```

DuckDB runs in a worker so database initialisation and query execution do not block Monaco or the desktop interface.

## 10.3 Challenge database lifecycle

The challenge database is ephemeral.

When an assignment is loaded:

1. Reset the engine.
2. Create the challenge schema.
3. Seed deterministic data.
4. Restore only the player's SQL draft.

When an assignment is restarted, the database returns to its authored initial state.

Persist:

- SQL drafts
- Attempts
- Hints used
- Completion status
- Active assignment

Do not persist:

- The DuckDB database
- Query result tables
- Temporary player mutations

## 10.4 Challenge model

```ts
export interface SqlChallenge {
  id: string
  title: string
  instructions: string

  database: {
    schemaSql: string
    seedSql: string
  }

  validation: {
    expectedQuery: string
    orderedResults: boolean
    requiredConcepts?: SqlConcept[]
  }
}
```

## 10.5 Submission validation

Correctness is determined by query results, not by matching SQL strings.

```ts
async function validateSubmission(
  playerSql: string,
  challenge: SqlChallenge,
): Promise<ValidationResult> {
  const playerResult = await sqlEngine.execute(playerSql)
  const expectedResult = await sqlEngine.execute(
    challenge.validation.expectedQuery,
  )

  const resultMatch = compareQueryResults(
    playerResult,
    expectedResult,
    { ordered: challenge.validation.orderedResults },
  )

  const conceptMatch = validateRequiredConcepts(
    playerSql,
    challenge.validation.requiredConcepts,
  )

  return combineValidation(resultMatch, conceptMatch)
}
```

Multiple SQL queries can correctly solve the same challenge. Optional structural rules only verify that the lesson's intended concept was used.

## 10.6 Supported SQL dialect

The game teaches a constrained, portable SQL subset:

- `SELECT`
- `FROM`
- `WHERE`
- `DISTINCT`
- `ORDER BY`
- `LIMIT`
- `JOIN`
- `GROUP BY`
- `HAVING`
- Aggregate functions
- `CASE`
- Subqueries
- Common table expressions
- Window functions
- Data modification statements in later levels

DuckDB-specific friendly SQL extensions should not appear in core lessons unless explicitly labelled as engine-specific.

## 10.7 Engine choice

DuckDB-Wasm is selected for the MVP because the assignments are primarily analytical data tasks involving filtering, joins, aggregation, CTEs and window functions.

PGlite remains the preferred future alternative if authentic PostgreSQL behaviour becomes a primary learning objective.

SQLite-Wasm is not selected because its permissive typing and dialect behaviour are less suitable for teaching portable SQL.

---

# 11. Game Event Coordinator

The coordinator translates gameplay events into feature state and desktop effects.

Examples:

- A job application generates a confirmation email.
- An assignment email activates a SQL task.
- Submission generates a rejection, interview or offer.
- Career progression updates the Profile application.
- New email creates a desktop notification.

Feature components should not directly manipulate unrelated feature stores.

---

# 12. Runtime Interactions

## 12.1 Opening an application

```mermaid
sequenceDiagram
    actor Player
    participant Icon as Desktop Icon
    participant Desktop as Desktop Store
    participant Registry as Application Registry
    participant Host as Application Host
    participant App as Feature Application

    Player->>Icon: Select Email
    Icon->>Desktop: openApp("email")
    Desktop->>Desktop: Add to opened applications
    Desktop->>Desktop: Set active application
    Host->>Registry: Resolve "email"
    Registry-->>Host: Email definition
    Host->>App: Mount Email
    App-->>Player: Display inbox
```

## 12.2 Opening an assignment from Email

```mermaid
sequenceDiagram
    actor Player
    participant Email as Email Application
    participant Nav as Navigation Service
    participant GameStore as Game Store
    participant Desktop as Desktop Store
    participant SqlApp as SQL Editor

    Player->>Email: Select Open assignment
    Email->>Nav: navigateTo(SQL Editor, assignmentId)
    Nav->>GameStore: setActiveAssignment(assignmentId)
    Nav->>Desktop: openApp("sql-editor")
    Desktop->>SqlApp: Activate application
    SqlApp-->>Player: Display assignment
```

## 12.3 Loading a challenge

```mermaid
sequenceDiagram
    participant SqlApp as SQL Editor
    participant Runner as Challenge Runner
    participant Content as Content Gateway
    participant Engine as SQL Engine
    participant Worker as DuckDB Worker

    SqlApp->>Runner: loadChallenge(assignmentId)
    Runner->>Content: getChallenge(assignmentId)
    Content-->>Runner: Challenge definition
    Runner->>Engine: reset()
    Engine->>Worker: Reset database
    Runner->>Engine: loadChallenge(schemaSql, seedSql)
    Engine->>Worker: Create and seed database
    Worker-->>Runner: Ready
    Runner-->>SqlApp: Challenge loaded
```

---

# 13. State Ownership

| State | Owner |
|---|---|
| Active desktop application | Desktop Store |
| Opened applications | Desktop Store |
| Desktop notifications | Desktop Store |
| Active Internet tab | Internet Store |
| Selected job | Internet Store |
| Selected email | Email Store |
| Email read status | Game or Email Store |
| Profile presentation state | Profile Store |
| Monaco editor draft | SQL Editor Store |
| Query execution state | Challenge Runner |
| SQL engine lifecycle | SQL Engine Adapter |
| Current assignment | Game Store |
| Career progression | Game Store |
| Completed challenges | Game Store |
| Persisted save game | Persistence Gateway |

---

# 14. Persistence Strategy

```ts
interface SavedGame {
  version: number
  savedAt: string
  game: PersistedGameState
  desktop: PersistedDesktopState
  applications: PersistedApplicationState
}
```

Persist:

- Career progression
- Job applications
- Emails and read state
- SQL drafts and attempts
- Completed assignments
- Active Internet tab
- Opened and active applications

Do not persist:

- DuckDB runtime state
- Query result objects
- Worker state
- Notification animations
- Loading, hover or temporary menu state
- React component references

---

# 15. Suggested Source Structure

```text
src/
├── app/
│   ├── App.tsx
│   ├── bootstrap.ts
│   └── providers/
│
├── shell/
│   ├── components/
│   │   ├── DesktopSurface.tsx
│   │   ├── DesktopBackground.tsx
│   │   ├── DesktopIcons.tsx
│   │   ├── ApplicationHost.tsx
│   │   ├── ApplicationFrame.tsx
│   │   ├── DesktopTaskbar.tsx
│   │   └── NotificationCentre.tsx
│   ├── stores/
│   │   └── desktop.store.ts
│   ├── application-registry.ts
│   └── desktop.types.ts
│
├── apps/
│   ├── internet/
│   │   ├── InternetApp.tsx
│   │   ├── internet.store.ts
│   │   └── internet.types.ts
│   ├── email/
│   │   ├── EmailApp.tsx
│   │   ├── email.store.ts
│   │   └── email.types.ts
│   ├── profile/
│   │   ├── ProfileApp.tsx
│   │   ├── profile.store.ts
│   │   └── profile.types.ts
│   └── sql-editor/
│       ├── SqlEditorApp.tsx
│       ├── sql-editor.store.ts
│       ├── sql-editor.types.ts
│       └── components/
│
├── game/
│   ├── stores/
│   │   └── game.store.ts
│   ├── events/
│   │   ├── game-events.ts
│   │   └── game-event-coordinator.ts
│   ├── navigation/
│   │   ├── app-destination.ts
│   │   └── application-navigation.ts
│   └── types/
│
├── sql/
│   ├── engine/
│   │   ├── sql-engine.ts
│   │   ├── duckdb-sql-engine.ts
│   │   └── duckdb-worker-client.ts
│   ├── worker/
│   │   ├── duckdb.worker.ts
│   │   └── worker-messages.ts
│   ├── challenges/
│   │   ├── challenge-runner.ts
│   │   ├── result-validator.ts
│   │   └── concept-validator.ts
│   └── types/
│
├── content/
│   ├── jobs/
│   ├── emails/
│   ├── assignments/
│   ├── documentation/
│   └── schemas/
│
├── persistence/
│   ├── persistence.gateway.ts
│   ├── local-storage.adapter.ts
│   └── save-game.schema.ts
│
└── shared/
    ├── components/
    ├── icons/
    ├── styles/
    ├── types/
    └── utilities/
```

---

# 16. Architecture Decision Records

## ADR-001 — Use a simulated desktop shell

The interface resembles an operating system but does not implement general operating-system behaviour.

## ADR-002 — Allow one active application

Only one application is visible at a time. Open applications remain accessible from the taskbar.

## ADR-003 — Use fixed application registration

The desktop contains four predefined applications. Applications cannot be installed or dynamically discovered.

## ADR-004 — Treat browser tabs as internal views

Internet tabs belong to the Internet application and are not separate desktop applications.

## ADR-005 — Separate desktop state from game state

The desktop controls presentation and navigation. The game store controls progression and narrative state.

## ADR-006 — Coordinate applications through typed navigation

Applications communicate through destinations and game commands rather than importing each other.

## ADR-007 — Avoid an OS or window-manager library

React components, TanStack Store and CSS are sufficient because the game does not require draggable, resizable or overlapping windows.

## ADR-008 — Store application state outside transient component trees

Meaningful state belongs in TanStack Store stores. Applications may be unmounted when inactive without losing progress.

## ADR-009 — Package authored game content locally

Jobs, emails, documentation and assignments are bundled with the frontend initially.

## ADR-010 — Use React, TypeScript and Vite

React is selected for Monaco integration, ecosystem fit and portfolio value. Vite is selected because the game is a client-side application and does not require SSR or server components.

## ADR-011 — Use Monaco Editor for SQL authoring

Monaco provides the code-editor experience for SQL assignments. Its integration remains confined to the SQL Editor application.

## ADR-012 — Use DuckDB-Wasm as the MVP SQL engine

DuckDB-Wasm supports the analytical SQL features required by the learning path and runs fully in the browser.

## ADR-013 — Execute DuckDB in a Web Worker

SQL execution and engine initialisation occur outside the main thread to protect editor and desktop responsiveness.

## ADR-014 — Hide the database behind a SqlEngine interface

Feature code does not depend directly on DuckDB. PGlite or another implementation may be introduced later.

## ADR-015 — Recreate challenge databases deterministically

Each assignment loads a fresh schema and seed dataset. Runtime database state is not persisted.

## ADR-016 — Validate results rather than query strings

The player query is compared with the reference result. Optional concept rules may enforce the intended lesson without requiring one exact query.

## ADR-017 — Teach a portable SQL subset

Core lessons avoid DuckDB-specific syntax. PGlite may replace or supplement DuckDB if PostgreSQL fidelity becomes essential.

---

# 17. Deferred Architecture Work

Separate C4 component designs will later cover:

1. Internet and fixed-tab navigation
2. Email inbox and narrative actions
3. Profile and CV progression
4. SQL Editor, Monaco integration and result presentation
5. SQL challenge modelling and validation
6. Game progression and event orchestration

C4 Level 4 code diagrams are intentionally deferred until each system is designed in detail.
