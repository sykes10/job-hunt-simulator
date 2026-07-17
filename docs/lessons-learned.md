# Lessons Learned

Log of mistakes made during development and the rule that came out of each, so they don't repeat. Not a changelog — only entries that changed how we work.

## When to add an entry

- A bug shipped that a different practice would've caught.
- An approach got reverted/reworked after turning out wrong (wrong abstraction, wrong library fit, violated an ADR).
- A review comment repeated more than once — signals a missing standard, not a one-off nit.

Don't log routine bugs with an obvious one-line fix and no generalizable rule.

## Entry format

```md
### YYYY-MM-DD — short title

**What happened:** concrete symptom, one or two sentences.
**Root cause:** why it happened, not just what broke.
**Rule going forward:** the standing rule. If it belongs in coding-standards.md/tech-stack.md, add it there and link it here instead of duplicating.
```

## Entries

### 2026-07-17 — Deprecated `useStore` used from @tanstack/react-store

**What happened:** The first shell components were written against `useStore`, which @tanstack/react-store 0.11 marks deprecated (it's an alias of `useSelector`); the editor flagged every call site immediately after they landed.
**Root cause:** API knowledge predated the installed version — the hook was renamed upstream, and nothing in the toolchain enforced the current name, so the deprecated alias compiled fine.
**Rule going forward:** Use `useSelector`; the deprecated alias is blocked by a Biome `noRestrictedImports` rule in `biome.json` so it can't be reintroduced. Rule recorded in [coding-standards.md](coding-standards.md) (State ownership). More generally: when adopting a fast-moving pre-1.0 library, skim the installed package's exports/types before writing call sites instead of trusting remembered API names.
