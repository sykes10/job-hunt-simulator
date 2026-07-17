## 1. Project Scaffold

- [ ] 1.1 Initialise Vite + React + TypeScript project, add `package.json`, `tsconfig.json`, `vite.config.ts`
- [ ] 1.2 Add dependencies: React 19, Zustand, Zod; dev dependencies: Vitest, React Testing Library, Playwright
- [ ] 1.3 Create source directory skeleton: `app/`, `shell/{components,stores}`, `apps/{internet,email,profile,sql-editor}`, `game/{stores,events,navigation,types}`, `persistence/`, `shared/{components,icons,styles,types,utilities}`
- [ ] 1.4 Configure `App.tsx` and `bootstrap.ts` entry point

## 2. Application Registry

- [ ] 2.1 Define `AppId` type and `DesktopAppDefinition` interface in `shell/desktop.types.ts`
- [ ] 2.2 Create stub components for `InternetApp`, `EmailApp`, `ProfileApp`, `SqlEditorApp` (render title only, read from their own stub store)
- [ ] 2.3 Implement `applicationRegistry` in `shell/application-registry.ts` with lazy-loaded imports for all four applications

## 3. Desktop Store

- [ ] 3.1 Implement `DesktopState` Zustand store in `shell/stores/desktop.store.ts` (`activeAppId`, `openedAppIds`, `notifications`)
- [ ] 3.2 Implement `openApp`, `activateApp`, `minimizeActiveApp`, `closeApp` actions
- [ ] 3.3 Implement `pushNotification`, `dismissNotification` actions
- [ ] 3.4 Unit test all desktop store actions and state transitions

## 4. Desktop Shell Components

- [ ] 4.1 Implement `DesktopSurface` (formerly `DesktopShell`) rendering background, icons, host, taskbar, notifications
- [ ] 4.2 Implement `DesktopIcons`, reading `showOnDesktop` entries from the registry and calling `openApp`
- [ ] 4.3 Implement `ApplicationHost`, resolving the active app from the registry and rendering it inside `ApplicationFrame` with a `Suspense` loading fallback
- [ ] 4.4 Implement `ApplicationFrame` with title, icon, minimize and close controls (close only when `canClose`)
- [ ] 4.5 Implement `DesktopTaskbar`, listing opened apps, highlighting the active one, wiring select-to-activate/minimize behavior
- [ ] 4.6 Implement `NotificationCentre`, rendering notifications and routing notification actions through `navigateTo`
- [ ] 4.7 Component tests (RTL) for each shell component: icons open apps, host mounts correct component, frame shows correct chrome, taskbar switch/minimize, notification action navigation

## 5. Game Store

- [ ] 5.1 Implement `GameState` Zustand store in `game/stores/game.store.ts` (`careerLevel`, `activeAssignmentId`, `completedAssignmentIds`, `applications`, `emails`)
- [ ] 5.2 Implement actions to set active assignment and mark an assignment completed (dedup on repeat)
- [ ] 5.3 Unit test game store actions

## 6. Application Navigation Service

- [ ] 6.1 Define `AppDestination` discriminated union in `game/navigation/app-destination.ts`
- [ ] 6.2 Implement `navigateTo(destination)` in `game/navigation/application-navigation.ts`, applying destination state to the target feature store then calling `desktopStore.openApp`
- [ ] 6.3 Unit test `navigateTo` for each destination variant

## 7. Persistence Gateway

- [ ] 7.1 Define `SavedGame` Zod schema in `persistence/save-game.schema.ts` (`version`, `savedAt`, `game`, `desktop`, `applications`)
- [ ] 7.2 Implement `localStorage` adapter in `persistence/local-storage.adapter.ts`
- [ ] 7.3 Implement `persistence.gateway.ts` exposing load/save/clear, validating loaded data against the Zod schema and returning empty state on validation failure
- [ ] 7.4 Wire bootstrap to load saved state before first render and initialise desktop/game stores from it
- [ ] 7.5 Wire desktop store and game store changes to persist through the gateway (debounced or on-change, per relevant fields only — exclude notifications and other transient state)
- [ ] 7.6 Unit test schema validation (valid save, corrupted save, missing fields) and adapter load/save/clear

## 8. Test Tooling and Smoke Test

- [ ] 8.1 Configure Vitest + React Testing Library
- [ ] 8.2 Configure Playwright
- [ ] 8.3 Write one Playwright smoke test: open an application from its desktop icon, switch to a second application via the taskbar, minimize the active application, close an application
- [ ] 8.4 Run full test suite and confirm all unit, component and E2E tests pass
