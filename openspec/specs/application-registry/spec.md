# application-registry

## Purpose

Defines the typed registry of desktop applications that the shell (desktop icons, application host, taskbar) uses as the single, exclusive source of application metadata and components. TBD: expand with per-application permissions or feature flags in a future change.

## Requirements

### Requirement: Applications are declared through a typed registry
The system SHALL define an `AppId` union type (`'internet' | 'email' | 'profile' | 'sql-editor'`) and a `DesktopAppDefinition` interface (`id`, `title`, `icon`, `component`, `canClose`, `showOnDesktop`, `showOnTaskbar`), and SHALL expose an `applicationRegistry` mapping every `AppId` to its definition.

#### Scenario: Registry contains all four applications
- **WHEN** the registry module is loaded
- **THEN** it contains exactly one definition each for `internet`, `email`, `profile`, and `sql-editor`

### Requirement: Registry is the only path to application components
The system SHALL require shell components (desktop icons, application host, taskbar) to resolve application metadata and components exclusively through the registry, never by importing an application module directly.

#### Scenario: Adding a new registry entry requires no shell changes
- **WHEN** a new entry is added to `applicationRegistry` with a valid `DesktopAppDefinition`
- **THEN** the desktop icons, application host and taskbar render it correctly without any modification to their source code

### Requirement: Application components load lazily
The system SHALL register each application's `component` as a lazily-loaded component so that an application's code is not fetched until it is first activated.

#### Scenario: Unopened application is not loaded
- **WHEN** the game boots and no application has been opened yet
- **THEN** none of the four application bundles have been fetched

### Requirement: Registry entries control desktop and taskbar visibility
The system SHALL only render a desktop icon for a `DesktopAppDefinition` when `showOnDesktop` is true, and SHALL only render a taskbar entry when `showOnTaskbar` is true.

#### Scenario: Non-desktop application is registered
- **WHEN** a `DesktopAppDefinition` has `showOnDesktop: false`
- **THEN** no desktop icon is rendered for it, but it can still be opened programmatically and shown on the taskbar
