import { useState } from 'react'
import type { Facet, Scores } from '../../types'
import FacetAccordion from './FacetAccordion'
import styles from './AssessmentPanel.module.css'

interface Props {
  facets: Facet[]
  scores: Scores
  onScoreChange: (facetId: string, paramId: string, value: number) => void
}

export default function AssessmentPanel({ facets, scores, onScoreChange }: Props) {
  const [openFacetId, setOpenFacetId] = useState<string | null>(
    facets.length > 0 ? facets[0].id : null
  )

  function handleToggle(facetId: string) {
    setOpenFacetId((prev) => (prev === facetId ? null : facetId))
  }

  return (
    <div className={styles.container}>
      <div className={styles.titleArea}>
        <h1 className={styles.title}>Test Multifacetas</h1>
        <p className={styles.subtitle}>Evaluación vital</p>
      </div>

      <div className={styles.accordionList}>
        {facets.map((facet) => (
          <FacetAccordion
            key={facet.id}
            facet={facet}
            scores={scores[facet.id] ?? {}}
            onScoreChange={(paramId, value) => onScoreChange(facet.id, paramId, value)}
            isOpen={openFacetId === facet.id}
            onToggle={() => handleToggle(facet.id)}
          />
        ))}
      </div>
    </div>
  )
}
