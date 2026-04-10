import type { Parameter } from '../../types'
import styles from './ParameterSlider.module.css'

interface Props {
  param: Parameter
  value: number
  facetColor: string
  onChange: (value: number) => void
}

export default function ParameterSlider({ param, value, facetColor, onChange }: Props) {
  const percentage = ((value - 1) / 4) * 100

  return (
    <div
      className={styles.container}
      style={{ '--facet-color': facetColor } as React.CSSProperties}
    >
      <div className={styles.labelRow}>
        <span className={styles.label}>{param.label}</span>
        <span className={styles.badge}>{value}</span>
      </div>

      <div className={styles.sliderWrapper}>
        <div
          className={styles.trackFill}
          style={{ width: `${percentage}%` }}
        />
        <input
          type="range"
          min={1}
          max={5}
          step={1}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className={styles.range}
        />
      </div>

      <div className={styles.ticks}>
        {[1, 2, 3, 4, 5].map((tick) => (
          <span
            key={tick}
            className={`${styles.tick} ${tick === value ? styles.tickActive : ''}`}
          >
            {tick}
          </span>
        ))}
      </div>
    </div>
  )
}
