import { describe, expect, it } from 'vitest'
import type { z } from 'zod'
import { sqlChallengeSchema } from './sql-challenge.schema'

function validChallenge(): z.input<typeof sqlChallengeSchema> {
  return {
    id: 'assign-test',
    title: 'Test Challenge',
    instructions: 'Write a query.',
    database: {
      schemaSql: 'CREATE TABLE t (id INTEGER);',
      seedSql: 'INSERT INTO t VALUES (1);',
    },
    validation: {
      expectedQuery: 'SELECT * FROM t',
      orderedResults: true,
    },
  }
}

describe('sqlChallengeSchema', () => {
  it('accepts a valid challenge', () => {
    expect(sqlChallengeSchema.safeParse(validChallenge()).success).toBe(true)
  })

  it('accepts a valid challenge with requiredConcepts', () => {
    const challenge = validChallenge()
    challenge.validation.requiredConcepts = ['join', 'aggregate']

    expect(sqlChallengeSchema.safeParse(challenge).success).toBe(true)
  })

  it('rejects a challenge missing database.schemaSql', () => {
    const { database, ...rest } = validChallenge()
    const { schemaSql: _schemaSql, ...databaseWithoutSchemaSql } = database
    const invalid = { ...rest, database: databaseWithoutSchemaSql }

    expect(sqlChallengeSchema.safeParse(invalid).success).toBe(false)
  })

  it('rejects a challenge with an unknown required concept', () => {
    const challenge = validChallenge()
    // biome-ignore lint/suspicious/noExplicitAny: deliberately invalid input for the negative test
    challenge.validation.requiredConcepts = ['not-a-real-concept' as any]

    expect(sqlChallengeSchema.safeParse(challenge).success).toBe(false)
  })

  it('accepts a challenge with no hints field', () => {
    expect(sqlChallengeSchema.safeParse(validChallenge()).success).toBe(true)
  })

  it('accepts a challenge with an array of hint strings', () => {
    const challenge = validChallenge()
    challenge.hints = ['Think about which tables you need.', 'Try a JOIN.']

    expect(sqlChallengeSchema.safeParse(challenge).success).toBe(true)
  })
})
