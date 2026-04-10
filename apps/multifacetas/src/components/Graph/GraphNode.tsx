import { forwardRef } from 'react'
import styles from './GraphNode.module.css'

interface Props {
  id: string
  color: string
  label: string
}

const GraphNode = forwardRef<HTMLDivElement, Props>(({ color, label }, ref) => {
  return (
    <div
      ref={ref}
      className={styles.node}
      style={{
        backgroundColor: `${color}CC`,
        border: `2px solid ${color}`,
        boxShadow: `0 0 20px ${color}40`,
      }}
    >
      <span className={styles.label}>{label}</span>
    </div>
  )
})

GraphNode.displayName = 'GraphNode'

export default GraphNode
