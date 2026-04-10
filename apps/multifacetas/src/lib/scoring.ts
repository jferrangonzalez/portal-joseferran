import type { Facet, Scores } from '../types'

/**
 * Weighted average of a single facet's parameter scores.
 * Returns a value in the 1–5 range.
 */
export function facetScore(facet: Facet, paramScores: Record<string, number>): number {
  let totalWeight = 0
  let weightedSum = 0

  for (const param of facet.parameters) {
    const score = paramScores[param.id] ?? 3
    weightedSum += score * param.weight
    totalWeight += param.weight
  }

  return totalWeight === 0 ? 3 : weightedSum / totalWeight
}

/**
 * All facet scores as Record<facetId, number> (1–5 scale).
 */
export function allFacetScores(facets: Facet[], scores: Scores): Record<string, number> {
  const result: Record<string, number> = {}

  for (const facet of facets) {
    const paramScores = scores[facet.id] ?? {}
    result[facet.id] = facetScore(facet, paramScores)
  }

  return result
}

/**
 * Normalize a 1–5 score to 0–1 range.
 */
export function normalize(score: number): number {
  return (score - 1) / 4
}
