import { z } from 'zod'

export const sqlConceptSchema = z.enum([
  'join',
  'group-by',
  'aggregate',
  'subquery',
  'cte',
  'window-function',
])

export type SqlConcept = z.infer<typeof sqlConceptSchema>

export const sqlChallengeSchema = z.object({
  id: z.string(),
  title: z.string(),
  instructions: z.string(),
  hints: z.array(z.string()).optional(),
  database: z.object({
    schemaSql: z.string(),
    seedSql: z.string(),
  }),
  validation: z.object({
    expectedQuery: z.string(),
    orderedResults: z.boolean(),
    requiredConcepts: z.array(sqlConceptSchema).optional(),
  }),
})

export type SqlChallenge = z.infer<typeof sqlChallengeSchema>
