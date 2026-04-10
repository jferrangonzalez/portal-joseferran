import type { Round, Tension, ValueSeed } from '../types'

export function createRounds(selectedIds: string[], tensions: Tension[], count = 6): Round[] {
  const selected = new Set(selectedIds)
  const base = tensions
    .filter((t) => selected.has(t.left) && selected.has(t.right))
    .map((t, i) => ({ ...t, id: `tension-${i}` }))

  if (base.length >= count) {
    return base.slice(0, count)
  }

  const filler: Round[] = []
  const pairs = allUniquePairs(selectedIds)
  let index = 0
  for (const [left, right] of pairs) {
    if (base.some((r) => samePair(r.left, r.right, left, right))) continue
    filler.push({
      id: `auto-${index}`,
      left,
      right,
      prompt: `Entre ${left} y ${right}, donde necesitas invertir mas esta semana?`,
    })
    index += 1
    if (base.length + filler.length >= count) break
  }

  return [...base, ...filler].slice(0, count)
}

function allUniquePairs(ids: string[]): Array<[string, string]> {
  const pairs: Array<[string, string]> = []
  for (let i = 0; i < ids.length; i += 1) {
    for (let j = i + 1; j < ids.length; j += 1) {
      pairs.push([ids[i], ids[j]])
    }
  }
  return pairs
}

function samePair(aLeft: string, aRight: string, bLeft: string, bRight: string): boolean {
  return (aLeft === bLeft && aRight === bRight) || (aLeft === bRight && aRight === bLeft)
}

export function calculatePriorities(
  selectedIds: string[],
  rounds: Round[],
  answers: number[]
): Record<string, number> {
  const sums: Record<string, number> = {}
  const seen: Record<string, number> = {}

  for (const id of selectedIds) {
    sums[id] = 0
    seen[id] = 0
  }

  rounds.forEach((round, i) => {
    const leftPoints = answers[i] ?? 2
    const rightPoints = 5 - leftPoints
    sums[round.left] = (sums[round.left] ?? 0) + leftPoints
    sums[round.right] = (sums[round.right] ?? 0) + rightPoints
    seen[round.left] = (seen[round.left] ?? 0) + 1
    seen[round.right] = (seen[round.right] ?? 0) + 1
  })

  const result: Record<string, number> = {}
  for (const id of selectedIds) {
    const appearances = Math.max(1, seen[id])
    result[id] = Math.round((sums[id] / (appearances * 5)) * 100)
  }

  return result
}

export function initWatering(selectedIds: string[], priorities: Record<string, number>): Record<string, number> {
  const budget = 20
  const totalPriority = selectedIds.reduce((acc, id) => acc + (priorities[id] ?? 0), 0)
  const result: Record<string, number> = {}

  if (totalPriority === 0) {
    const base = Math.floor(budget / selectedIds.length)
    let remainder = budget - base * selectedIds.length
    selectedIds.forEach((id, index) => {
      result[id] = base + (index < remainder ? 1 : 0)
      remainder = Math.max(0, remainder)
    })
    return result
  }

  let assigned = 0
  selectedIds.forEach((id) => {
    const raw = Math.floor(((priorities[id] ?? 0) / totalPriority) * budget)
    result[id] = raw
    assigned += raw
  })

  let remain = budget - assigned
  const sorted = [...selectedIds].sort((a, b) => (priorities[b] ?? 0) - (priorities[a] ?? 0))
  let cursor = 0
  while (remain > 0) {
    const id = sorted[cursor % sorted.length]
    result[id] += 1
    remain -= 1
    cursor += 1
  }

  return result
}

export function getTopValues(selectedIds: string[], priorities: Record<string, number>, top = 3): string[] {
  return [...selectedIds]
    .sort((a, b) => (priorities[b] ?? 0) - (priorities[a] ?? 0))
    .slice(0, Math.min(top, selectedIds.length))
}

export function calcCoherence(priority: number, waterDrops: number, budget = 20): number {
  const investment = (waterDrops / budget) * 100
  return Math.max(0, 1 - Math.abs(priority - investment) / 100)
}

export function byId<T extends { id: string }>(items: T[]): Record<string, T> {
  const map: Record<string, T> = {}
  for (const item of items) {
    map[item.id] = item
  }
  return map
}

export function labelOf(id: string, seedsById: Record<string, ValueSeed>): string {
  return seedsById[id]?.label ?? id
}
