# desktop-state

## Purpose

Defines the TanStack Store-backed store that owns simulated-computer presentation state (which applications are opened/active, and notifications), kept separate from game-progression state. TBD: expand with window z-order/multi-window support in a future change.

## Requirements

### Requirement: Desktop store owns presentation state, separate from game state
The system SHALL provide a TanStack Store-backed store implementing `DesktopState` (`activeAppId`, `openedAppIds`, `notifications`) that holds only simulated-computer presentation state, with no game-progression or narrative fields.

#### Scenario: Desktop store contains no game fields
- **WHEN** the desktop store state is inspected
- **THEN** it exposes only `activeAppId`, `openedAppIds`, `notifications` and their associated actions, and no career, assignment or email fields

### Requirement: Opening an application updates opened and active state
The store SHALL expose `openApp(appId)`, which adds the application to `openedAppIds` if not already present and sets it as `activeAppId`.

#### Scenario: Opening a new application
- **WHEN** `openApp('email')` is called and `email` is not yet opened
- **THEN** `openedAppIds` includes `'email'` and `activeAppId` equals `'email'`

#### Scenario: Opening an already-opened application
- **WHEN** `openApp('email')` is called and `email` is already in `openedAppIds`
- **THEN** `openedAppIds` is unchanged and `activeAppId` becomes `'email'`

### Requirement: Activating and minimizing control the active application
The store SHALL expose `activateApp(appId)`, which sets `activeAppId` to an already-opened application, and `minimizeActiveApp()`, which sets `activeAppId` to null without removing the application from `openedAppIds`.

#### Scenario: Minimizing the active application
- **WHEN** `minimizeActiveApp()` is called while `activeAppId` is `'internet'`
- **THEN** `activeAppId` becomes null and `'internet'` remains in `openedAppIds`

### Requirement: Closing an application removes it from opened and active state
The store SHALL expose `closeApp(appId)`, which removes the application from `openedAppIds` and, if it was the active application, sets `activeAppId` to null. `closeApp` SHALL have no effect when the application's registry definition has `canClose: false`, so non-closable applications are protected against programmatic closes as well as chrome-level ones.

#### Scenario: Closing the active application
- **WHEN** `closeApp('email')` is called while `email` is the active application
- **THEN** `email` is removed from `openedAppIds` and `activeAppId` becomes null

#### Scenario: Closing an inactive application
- **WHEN** `closeApp('email')` is called while `email` is opened but not active
- **THEN** `email` is removed from `openedAppIds` and `activeAppId` is unchanged

#### Scenario: Closing a non-closable application is ignored
- **WHEN** `closeApp(appId)` is called for an opened application whose registry definition has `canClose: false`
- **THEN** `openedAppIds` and `activeAppId` are unchanged

### Requirement: Notifications are pushed and dismissed through the store
The store SHALL expose `pushNotification(notification)`, which appends a `DesktopNotification` to `notifications`, and `dismissNotification(notificationId)`, which removes the matching notification.

#### Scenario: Pushing a notification
- **WHEN** `pushNotification` is called with a new notification
- **THEN** `notifications` includes that notification

#### Scenario: Dismissing a notification
- **WHEN** `dismissNotification(id)` is called for an existing notification id
- **THEN** `notifications` no longer includes a notification with that id
