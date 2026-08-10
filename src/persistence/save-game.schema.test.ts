import { describe, expect, it } from 'vitest'
import { makeValidSave } from './save-game.fixture'
import { SAVE_GAME_VERSION, savedGameSchema } from './save-game.schema'

describe('savedGameSchema', () => {
  it('accepts a valid save', () => {
    const result = savedGameSchema.safeParse(makeValidSave())

    expect(result.success).toBe(true)
  })

  it('rejects a save with a missing slice', () => {
    const { desktop: _desktop, ...withoutDesktop } = makeValidSave()

    expect(savedGameSchema.safeParse(withoutDesktop).success).toBe(false)
  })

  it('rejects an unknown save version', () => {
    const save = { ...makeValidSave(), version: SAVE_GAME_VERSION + 1 }

    expect(savedGameSchema.safeParse(save).success).toBe(false)
  })

  it('rejects an invalid app id in desktop state', () => {
    const save = makeValidSave()
    const corrupted = {
      ...save,
      desktop: { ...save.desktop, openedAppIds: ['email', 'terminal'] },
    }

    expect(savedGameSchema.safeParse(corrupted).success).toBe(false)
  })

  it('accepts a save whose email has a valid navigation action', () => {
    const save = makeValidSave()

    expect(save.game.emails[0]?.action).toBeDefined()
    expect(savedGameSchema.safeParse(save).success).toBe(true)
  })

  it('accepts a save with a valid applications.sqlEditor slice', () => {
    const save = makeValidSave()

    expect(save.applications.sqlEditor.draftsByChallengeId['assign-1']).toEqual(
      expect.any(String),
    )
    expect(savedGameSchema.safeParse(save).success).toBe(true)
  })

  it('rejects a save whose sqlEditor draft is not a string', () => {
    const save = makeValidSave()
    const corrupted = {
      ...save,
      applications: {
        sqlEditor: {
          ...save.applications.sqlEditor,
          draftsByChallengeId: { 'assign-1': 42 },
        },
      },
    }

    expect(savedGameSchema.safeParse(corrupted).success).toBe(false)
  })

  it('rejects a save whose sqlEditor attempt count is not a number', () => {
    const save = makeValidSave()
    const corrupted = {
      ...save,
      applications: {
        sqlEditor: {
          ...save.applications.sqlEditor,
          attemptsByChallengeId: { 'assign-1': 'one' },
        },
      },
    }

    expect(savedGameSchema.safeParse(corrupted).success).toBe(false)
  })

  it('accepts a save whose sqlEditor slice omits hintsRevealedByChallengeId (pre-existing saves)', () => {
    const save = makeValidSave()
    const {
      hintsRevealedByChallengeId: _hintsRevealedByChallengeId,
      ...sqlEditorWithoutHints
    } = save.applications.sqlEditor
    const withoutHints = {
      ...save,
      applications: { sqlEditor: sqlEditorWithoutHints },
    }

    expect(savedGameSchema.safeParse(withoutHints).success).toBe(true)
  })

  it('rejects a save whose hintsRevealedByChallengeId value is not a number', () => {
    const save = makeValidSave()
    const corrupted = {
      ...save,
      applications: {
        sqlEditor: {
          ...save.applications.sqlEditor,
          hintsRevealedByChallengeId: { 'assign-1': 'two' },
        },
      },
    }

    expect(savedGameSchema.safeParse(corrupted).success).toBe(false)
  })

  it('rejects a save whose email action has a malformed destination', () => {
    const save = makeValidSave()
    const corrupted = {
      ...save,
      game: {
        ...save.game,
        emails: [
          {
            ...save.game.emails[0],
            action: {
              label: 'Open assignment',
              destination: { appId: 'terminal' },
            },
          },
        ],
      },
    }

    expect(savedGameSchema.safeParse(corrupted).success).toBe(false)
  })
})
