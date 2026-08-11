import { z } from 'zod'

export const sqlConceptSchema = z.enum([
  // intern
  'select-basics',
  'where-filtering',
  'order-by-limit',
  'distinct',
  'pattern-filters',
  'null-handling',
  // junior
  'join',
  'group-by',
  'aggregate',
  'left-join',
  'having',
  'case-simple',
  // mid-level
  'subquery',
  'correlated-subquery',
  'exists',
  'in-subquery',
  'union',
  'set-operations',
  'self-join',
  'string-functions',
  'date-functions',
  // senior
  'cte',
  'multi-cte',
  'recursive-cte',
  'coalesce-nullif',
  'derived-table',
  'case-pivot',
  // staff
  'window-function',
  'rank-dense-rank',
  'lag-lead',
  'running-total',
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
