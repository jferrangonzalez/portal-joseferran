import type { Facet, Relation, Scores } from '../../types'
import ForceGraph from './ForceGraph'
import styles from './GraphPanel.module.css'

interface Props {
  facets: Facet[]
  relations: Relation[]
  scores: Scores
}

export default function GraphPanel({ facets, relations, scores }: Props) {
  return (
    <div className={styles.container}>
      <span className={styles.title}>Mapa de facetas</span>
      <div className={styles.graphWrapper}>
        <ForceGraph facets={facets} relations={relations} scores={scores} />
      </div>
    </div>
  )
}
