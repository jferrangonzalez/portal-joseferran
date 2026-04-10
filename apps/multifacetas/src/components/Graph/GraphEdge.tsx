import { forwardRef } from 'react'

interface Props {
  sourceId: string
  targetId: string
  weight: number
  sign: 'positive' | 'negative'
}

function getEdgeOpacity(weight: number, sign: 'positive' | 'negative'): number {
  // Clamp weight 0–1
  const w = Math.min(1, Math.max(0, weight))
  if (sign === 'positive') {
    // 0.15 to 0.5
    return 0.15 + w * (0.5 - 0.15)
  } else {
    // 0.2 to 0.5
    return 0.2 + w * (0.5 - 0.2)
  }
}

const GraphEdge = forwardRef<SVGLineElement, Props>(({ weight, sign }, ref) => {
  const color = sign === 'positive' ? '#FFFFFF' : '#EF4444'
  const opacity = getEdgeOpacity(weight, sign)
  const strokeWidth = 1 + weight * 2

  return (
    <line
      ref={ref}
      x1={0}
      y1={0}
      x2={0}
      y2={0}
      stroke={color}
      strokeOpacity={opacity}
      strokeWidth={strokeWidth}
    />
  )
})

GraphEdge.displayName = 'GraphEdge'

export default GraphEdge
