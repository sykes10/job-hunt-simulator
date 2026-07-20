import type { SqlConcept } from '@/content/schemas/sql-challenge.schema'

export interface ConceptValidationResult {
  passed: true
}

/**
 * Structural validation of a challenge's `requiredConcepts` (e.g. "must use
 * a JOIN") is deferred (see design.md non-goals) — this always passes so
 * challenges can author `requiredConcepts` without gating submission on
 * unimplemented checks. Result correctness (`compareQueryResults`) is the
 * only gate for now.
 */
export function validateRequiredConcepts(
  _playerSql: string,
  _requiredConcepts?: SqlConcept[],
): ConceptValidationResult {
  return { passed: true }
}
