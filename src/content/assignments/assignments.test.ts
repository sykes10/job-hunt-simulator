import { describe, expect, it } from 'vitest'
import type { SqlConcept } from '@/content/schemas/sql-challenge.schema'
import { assignments } from './assignments'

/**
 * The full SQL syllabus: every SqlConcept maps to the challenge id where
 * it's taught. `requiredConcepts: undefined` marks the two legacy intern
 * concepts that share `assign-intern-1` and predate per-concept authoring
 * (see sql-syllabus spec's "legacy intern challenge" scenario).
 */
const syllabus: Record<
  SqlConcept,
  { id: string; requiredConcepts: SqlConcept[] | undefined }
> = {
  'select-basics': {
    id: 'assign-intern-select',
    requiredConcepts: ['select-basics'],
  },
  'where-filtering': { id: 'assign-intern-1', requiredConcepts: undefined },
  'order-by-limit': { id: 'assign-intern-1', requiredConcepts: undefined },
  distinct: { id: 'assign-intern-distinct', requiredConcepts: ['distinct'] },
  'pattern-filters': {
    id: 'assign-intern-pattern-filters',
    requiredConcepts: ['pattern-filters'],
  },
  'null-handling': {
    id: 'assign-intern-null-handling',
    requiredConcepts: ['null-handling'],
  },
  join: { id: 'assign-1', requiredConcepts: ['join', 'group-by', 'aggregate'] },
  'group-by': {
    id: 'assign-1',
    requiredConcepts: ['join', 'group-by', 'aggregate'],
  },
  aggregate: {
    id: 'assign-1',
    requiredConcepts: ['join', 'group-by', 'aggregate'],
  },
  'left-join': {
    id: 'assign-junior-left-join',
    requiredConcepts: ['left-join', 'aggregate', 'group-by'],
  },
  having: {
    id: 'assign-junior-having',
    requiredConcepts: ['having', 'group-by', 'aggregate', 'join'],
  },
  'case-simple': {
    id: 'assign-junior-case',
    requiredConcepts: ['case-simple'],
  },
  subquery: { id: 'assign-mid-1', requiredConcepts: ['subquery'] },
  'correlated-subquery': {
    id: 'assign-mid-correlated-subquery',
    requiredConcepts: ['correlated-subquery'],
  },
  exists: { id: 'assign-mid-exists', requiredConcepts: ['exists'] },
  'in-subquery': {
    id: 'assign-mid-in-subquery',
    requiredConcepts: ['in-subquery'],
  },
  union: { id: 'assign-mid-union', requiredConcepts: ['union'] },
  'set-operations': {
    id: 'assign-mid-set-ops',
    requiredConcepts: ['set-operations'],
  },
  'self-join': { id: 'assign-mid-self-join', requiredConcepts: ['self-join'] },
  'string-functions': {
    id: 'assign-mid-string-functions',
    requiredConcepts: ['string-functions'],
  },
  'date-functions': {
    id: 'assign-mid-date-functions',
    requiredConcepts: ['date-functions', 'group-by', 'aggregate'],
  },
  cte: { id: 'assign-senior-1', requiredConcepts: ['cte'] },
  'multi-cte': {
    id: 'assign-senior-multi-cte',
    requiredConcepts: ['multi-cte', 'cte'],
  },
  'recursive-cte': {
    id: 'assign-senior-recursive-cte',
    requiredConcepts: ['recursive-cte'],
  },
  'coalesce-nullif': {
    id: 'assign-senior-coalesce-nullif',
    requiredConcepts: ['coalesce-nullif'],
  },
  'derived-table': {
    id: 'assign-senior-derived-table',
    requiredConcepts: ['derived-table'],
  },
  'case-pivot': {
    id: 'assign-senior-pivot',
    requiredConcepts: ['case-pivot', 'group-by', 'aggregate'],
  },
  'window-function': {
    id: 'assign-staff-1',
    requiredConcepts: ['cte', 'window-function'],
  },
  'rank-dense-rank': {
    id: 'assign-staff-rank',
    requiredConcepts: ['rank-dense-rank', 'window-function'],
  },
  'lag-lead': {
    id: 'assign-staff-lag-lead',
    requiredConcepts: ['lag-lead', 'window-function'],
  },
  'running-total': {
    id: 'assign-staff-running-total',
    requiredConcepts: ['running-total', 'window-function'],
  },
}

describe('assignments dataset', () => {
  it('parses without throwing and includes assign-1', () => {
    expect(
      assignments.find((challenge) => challenge.id === 'assign-1'),
    ).toBeDefined()
  })

  it('ships exactly 28 authored challenges (one per syllabus topic)', () => {
    expect(assignments).toHaveLength(28)
  })

  it('has every syllabus concept resolving to an existing challenge', () => {
    for (const [concept, tier] of Object.entries(syllabus)) {
      const challenge = assignments.find((a) => a.id === tier.id)
      expect(
        challenge,
        `expected challenge ${tier.id} for ${concept}`,
      ).toBeDefined()
    }
  })

  it("has each challenge's requiredConcepts reflecting its mapped concept(s)", () => {
    for (const [concept, tier] of Object.entries(syllabus)) {
      const challenge = assignments.find((a) => a.id === tier.id)
      if (tier.requiredConcepts === undefined) {
        expect(challenge?.validation.requiredConcepts).toBeUndefined()
      } else {
        expect(
          challenge?.validation.requiredConcepts,
          `expected ${tier.id}'s requiredConcepts to include ${concept}`,
        ).toContain(concept)
      }
    }
  })
})
