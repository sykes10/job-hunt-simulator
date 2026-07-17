# desktop-shell

## Purpose

Defines the visual and interactive shell that hosts simulated-computer applications: the desktop surface, icons, application host/frame, taskbar and notification centre. TBD: expand with window resizing/dragging in a future change.

## Requirements

### Requirement: Desktop surface renders shell chrome
The system SHALL render a root `DesktopSurface` component that hosts the desktop background, desktop icons, the active application, the taskbar, and the notification centre within a bounded viewport.

#### Scenario: Initial render
- **WHEN** the game boots with no application open
- **THEN** the desktop background, desktop icons and taskbar render, and no application content is displayed

### Requirement: Only one application is visible at a time
The system SHALL display at most one application's content at any moment, regardless of how many applications are open in the background.

#### Scenario: Switching applications hides the previous one
- **WHEN** the player opens Email while Internet is active
- **THEN** Internet's content is no longer visible and Email's content is displayed
- **AND** Internet remains listed as an opened application in the taskbar

### Requirement: Desktop icons launch registered applications
The system SHALL render a desktop icon for every application definition where `showOnDesktop` is true, and selecting an icon SHALL open that application without the icon component importing the application's implementation directly.

#### Scenario: Opening an application from its icon
- **WHEN** the player selects the Email desktop icon
- **THEN** Email is added to the opened applications and becomes the active application

### Requirement: Application host mounts the active application through the registry
The system SHALL resolve the active application's component from the application registry and render it inside an `ApplicationFrame`, showing a loading state while the component is being loaded.

#### Scenario: No active application
- **WHEN** `activeAppId` is null
- **THEN** the application host renders nothing

#### Scenario: Active application resolves and mounts
- **WHEN** `activeAppId` is set to a registered application id
- **THEN** the host renders that application's lazy-loaded component inside the application frame, showing a loading fallback until the component resolves

### Requirement: Application frame provides shared chrome without feature logic
The system SHALL render a shared frame around every application showing its title, icon, minimize control and close control (when `canClose` is true), without embedding any feature-specific logic.

#### Scenario: Frame reflects application metadata
- **WHEN** the SQL Editor application is active
- **THEN** the frame displays the title "SQL Studio" and its icon, plus minimize and close controls

### Requirement: Taskbar reflects opened applications and supports switching
The system SHALL list every opened application in the taskbar, highlight the active application, activate an inactive application on selection, and minimize the active application on re-selection.

#### Scenario: Selecting the active application in the taskbar minimizes it
- **WHEN** the player selects the taskbar entry for the currently active application
- **THEN** the active application is minimized and no application is displayed

#### Scenario: Selecting an inactive application in the taskbar activates it
- **WHEN** the player selects a taskbar entry for an opened but inactive application
- **THEN** that application becomes the active application

### Requirement: Notification centre displays desktop notifications with typed actions
The system SHALL display pushed notifications and, when a notification has an action, navigate to the action's typed destination on selection rather than invoking an arbitrary callback.

#### Scenario: Selecting a notification action navigates
- **WHEN** the player selects a notification action pointing to the SQL Editor with an assignment id
- **THEN** the system navigates to the SQL Editor application with that assignment id and opens it

### Requirement: Closing an application preserves its feature state
The system SHALL remove a closed application from the opened-applications list and from the taskbar without deleting that application's feature-level state.

#### Scenario: Reopening a closed application shows prior state
- **WHEN** the player closes an application whose feature store holds state (e.g. the Email stub with a `selectedEmailId` set), then reopens it
- **THEN** the application is displayed and its feature store state (the previously selected email id) is unchanged
