# Design

Visual style guide for the simulated desktop and its applications. Placeholder — fill in once the desktop shell (`desktop-shell-foundation`) has a working scaffold to design against.

## To define

- **Visual identity**: retro-OS vs modern-flat vs neutral — what era/tone the simulated desktop evokes.
- **Color palette**: desktop background, taskbar, app frame chrome, per-app accent colors, status colors (unread, error, success).
- **Typography**: font family/scale for desktop chrome vs in-app content vs Monaco editor.
- **Spacing/layout scale**: consistent with Tailwind's default scale unless there's a reason to extend it.
- **Iconography**: desktop icon style (source/library), taskbar icon treatment.
- **Motion**: standard easing/duration tokens for shell transitions (open/minimize/close, notification enter/exit) — feeds `shared/` Motion variants referenced in [Coding Standards](coding-standards.md).
- **Dark/light mode**: in scope for MVP or deferred.
- **Component states**: hover/active/focus/disabled treatment for shared shadcn/ui-based primitives.

## Constraints from architecture

- Single active application, no draggable/resizable windows (ADR-002, ADR-007) — chrome design should assume a fixed-viewport app frame, not free-floating windows.
- Tailwind CSS + shadcn/ui + Motion are the implementation layer (see [Tech Stack](tech-stack.md)) — design tokens defined here should map directly to Tailwind theme config, not a separate design-token system.
