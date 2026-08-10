# Design

Visual style guide for the simulated desktop and its applications.

## Visual identity

**Modern vibrant.** A dark, contemporary desktop with real visual identity — not a retro OS pastiche, not a neutral wireframe. Each of the four apps carries one identifying accent hue that shows up consistently everywhere that app appears in the shell (desktop icon, title-bar stripe, taskbar pill, notification border), so color functions as navigation rather than decoration. Status (offer/pending/rejected) uses a separate semantic palette that never overlaps an app's identity hue.

## Color palette

Defined as Tailwind v4 theme tokens in `src/shared/styles/index.css` (`@theme`), generating standard utilities (`bg-profile`, `text-ink-muted`, `border-danger/30`, etc.) — no separate token system.

**Ground / surfaces** (cool violet-charcoal, not pure slate/black):

| Token | Hex | Use |
|---|---|---|
| `ground` | `#100e1a` | Desktop wallpaper base |
| `surface` | `#1b1929` | App frame body |
| `surface-raised` | `#242038` | Cards, list rows, hover surfaces |
| `surface-sunken` | `#15131f` | Taskbar, recessed editor background |
| `border` | `#34304a` | Frame/taskbar borders |
| `border-soft` | `#2a2740` | Internal dividers, card borders |

**Ink** (text):

| Token | Hex | Use |
|---|---|---|
| `ink` | `#ece9f7` | Primary text |
| `ink-muted` | `#9691ad` | Secondary text, body copy |
| `ink-faint` | `#6b6884` | Captions, labels, metadata |

**App accents** — one per app, used for that app's icon chip, title-bar stripe, active tab/taskbar state, and its own primary-action buttons:

| App | Token | Hex | Rationale |
|---|---|---|---|
| Internet | `internet` | `#2dd4c9` | Cyan/teal — web, network |
| Email | `email` | `#ef7a52` | Coral — mail, warmth |
| Profile | `profile` | `#b285ec` | Violet — personal identity |
| SQL Studio | `sql` | `#5b8def` | Indigo-blue — structured data |

**Semantic** (status, never reused as an app accent):

| Token | Hex | Use |
|---|---|---|
| `success` | `#34d399` | Offer, correct submission |
| `warning` | `#f5b83c` | Interview, incorrect-but-retryable |
| `danger` | `#f5556b` | Rejected, query error, destructive actions |

## Typography

- **Chrome & headings**: Manrope (`--font-sans`), self-hosted via `@fontsource/manrope` (weights 400/500/600/700/800) — no CDN dependency. Weight 600–800 for headings/titlebars, 500 for emphasis.
- **Data & code**: JetBrains Mono (`--font-mono`), self-hosted via `@fontsource/jetbrains-mono` (weights 400/500/600) — used for anything data-shaped: career-level pill, stat values, ids, email addresses, SQL schema/results. Thematically apt for a SQL-focused game, not decorative.
- Monaco's own theme (`job-hunt-sql`, defined in `QueryEditor.tsx`) is tuned to the same surface/ink tokens rather than left on stock `vs-dark`.

## Spacing/layout scale

Tailwind's default scale, no extensions. App content padding is `p-5`; card/list-item padding is `px-3.5 py-2.5`ish; component gaps follow `gap-1.5`–`gap-5` depending on nesting depth — no bespoke scale.

## Iconography

lucide-react, as already adopted (see [Coding Standards](coding-standards.md)). Desktop icons and title-bar glyphs render inside a rounded accent-tinted chip (`bg-<accent>/15`, `text-<accent>`, `border-<accent>/30`) rather than bare on the background.

## Motion

Minimal and CSS-only for this pass: a single `toast-in` keyframe (`src/shared/styles/index.css`) for notification entrance, respecting `prefers-reduced-motion`. Motion (Framer Motion) remains the documented choice in [Tech Stack](tech-stack.md) for richer shell transitions (app open/minimize/close) but isn't installed yet — that's a separate, larger change, not bundled into this visual pass.

## Dark/light mode

Dark only. The desktop is depicted as a fixed dark environment by design (not a document adapting to viewer preference) — light mode is out of scope for the MVP.

## Component states

- Buttons (`shared/components/Button.tsx`): `muted` variant (neutral, most actions) plus one variant per app accent (`internet`/`email`/`profile`/`sql`) for that app's primary actions — `hover:brightness-110` on accent variants, `hover:bg-white/15` on muted.
- Tabs/taskbar pills: inactive = `text-ink-muted` + transparent, hover = subtle `bg-white/5`, active = `bg-<accent>/15` + `text-<accent>` (tabs) or a ring + dot (taskbar).
- List rows: hover = `bg-white/5`, selected = `bg-surface-raised`.
- Focus: relies on native browser focus rings for now (no custom `:focus-visible` treatment yet) — a gap worth closing in a follow-up accessibility pass.

## Constraints from architecture

- Single active application, no draggable/resizable windows (ADR-002, ADR-007) — chrome design assumes a fixed-viewport app frame, not free-floating windows.
- Tailwind CSS + shadcn/ui + Motion are the implementation layer (see [Tech Stack](tech-stack.md)) — design tokens defined here map directly to the Tailwind `@theme` config, not a separate design-token system.
