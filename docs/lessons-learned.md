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

(none yet)
