export interface Parameter {
  id: string
  label: string        // user-friendly phrase
  weight: number
}

export interface Facet {
  id: string
  label: string        // accordion title
  color: string
  weight: number
  parameters: Parameter[]
}

export interface Relation {
  from: string
  to: string
  sign: 'positive' | 'negative'
  weight: number
}

export type Scores = Record<string, Record<string, number>>  // facetId → paramId → 1-5
