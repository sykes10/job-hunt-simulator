import { assignments } from '@/content/assignments/assignments'
import type { SqlChallenge } from '@/content/schemas/sql-challenge.schema'
import type { QueryResult, SqlEngine } from '@/sql/engine/sql-engine'
import { validateRequiredConcepts } from './concept-validator'
import { compareQueryResults } from './result-validator'

export function findChallenge(challengeId: string): SqlChallenge | undefined {
  return assignments.find((challenge) => challenge.id === challengeId)
}

/** Resets the engine and (re)creates the challenge's schema and seed data (architecture 10.3). */
export async function loadChallenge(
  engine: SqlEngine,
  challenge: SqlChallenge,
): Promise<void> {
  await engine.loadChallenge({
    schemaSql: challenge.database.schemaSql,
    seedSql: challenge.database.seedSql,
  })
}

export interface SubmissionResult {
  correct: boolean
  playerResult: QueryResult
}

/**
 * Validates a submission by comparing results, not query text (architecture
 * 10.5), and always returns the player's own result set — this is a
 * learning tool, not a pass/fail gate, so an incorrect submission still
 * shows the player what their query actually returned.
 */
export async function validateSubmission(
  engine: SqlEngine,
  playerSql: string,
  challenge: SqlChallenge,
): Promise<SubmissionResult> {
  const [playerResult, expectedResult] = await Promise.all([
    engine.execute(playerSql),
    engine.execute(challenge.validation.expectedQuery),
  ])

  const resultsMatch = compareQueryResults(playerResult, expectedResult, {
    ordered: challenge.validation.orderedResults,
  })
  const conceptCheck = validateRequiredConcepts(
    playerSql,
    challenge.validation.requiredConcepts,
  )

  return { correct: resultsMatch && conceptCheck.passed, playerResult }
}
