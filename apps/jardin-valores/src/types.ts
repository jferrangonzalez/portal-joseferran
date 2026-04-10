export interface ValueSeed {
  id: string
  label: string
  cluster: string
  color: string
}

export interface Tension {
  left: string
  right: string
  prompt: string
}

export interface Round extends Tension {
  id: string
}

export interface PersistedState {
  version: number
  selectedIds: string[]
  rounds: Round[]
  pruningAnswers: number[]
  watering: Record<string, number>
  actionPlans: Record<string, string>
}
