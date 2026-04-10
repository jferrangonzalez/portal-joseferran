import type { Facet } from '../../types'
import ParameterSlider from './ParameterSlider'
import styles from './FacetAccordion.module.css'

interface Props {
  facet: Facet
  scores: Record<string, number>
  onScoreChange: (paramId: string, value: number) => void
  isOpen: boolean
  onToggle: () => void
}

function computeAverage(facet: Facet, scores: Record<string, number>): number {
  const totalWeight = facet.parameters.reduce((sum, p) => sum + p.weight, 0)
  if (totalWeight === 0) return 0

  const weightedSum = facet.parameters.reduce((sum, p) => {
    const score = scores[p.id] ?? 3
    return sum + score * p.weight
  }, 0)

  return weightedSum / totalWeight
}

export default function FacetAccordion({
  facet,
  scores,
  onScoreChange,
  isOpen,
  onToggle,
}: Props) {
  const avg = computeAverage(facet, scores)

  return (
    <div className={styles.accordion}>
      <button
        className={styles.header}
        onClick={onToggle}
        aria-expanded={isOpen}
        style={{ '--facet-color': facet.color } as React.CSSProperties}
      >
        <span className={styles.dot} style={{ background: facet.color }} />
        <span className={styles.facetLabel}>{facet.label}</span>
        <span className={styles.avgBadge} style={{ background: facet.color }}>
          {avg.toFixed(1)}
        </span>
        <span className={`${styles.chevron} ${isOpen ? styles.chevronOpen : ''}`}>
          ▶
        </span>
      </button>

      <div
        className={`${styles.content} ${isOpen ? styles.contentOpen : ''}`}
        aria-hidden={!isOpen}
      >
        <div className={styles.inner}>
          {facet.parameters.map((param) => (
            <ParameterSlider
              key={param.id}
              param={param}
              value={scores[param.id] ?? 3}
              facetColor={facet.color}
              onChange={(val) => onScoreChange(param.id, val)}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
