export interface SimNode {
  id: string
  x: number
  y: number
  vx: number
  vy: number
  radius: number
  targetRadius: number
  color: string
}

export interface SimEdge {
  source: string
  target: string
  weight: number
  sign: 'positive' | 'negative'
}

export interface SimConfig {
  width: number
  height: number
  damping: number       // 0.85 — velocity decay
  repulsion: number     // 4000 — node-node push
  attraction: number    // 0.015 — edge spring constant
  centerGravity: number // 0.08 — pull toward center
  radiusLerp: number    // 0.08 — smooth radius transitions
}

export const DEFAULT_CONFIG: SimConfig = {
  width: 800,
  height: 600,
  damping: 0.92,
  repulsion: 8000,
  attraction: 0.06,
  centerGravity: 0.03,
  radiusLerp: 0.05,
}

export function scoreToRadius(score: number): number {
  // Exponential curve: score 1 → 15px, score 5 → 120px
  // Using power curve (t²) so low scores feel small and high scores feel BIG
  const t = (score - 1) / (5 - 1)
  return 15 + (t * t) * (120 - 15)
}

export function createNodes(
  facets: Array<{ id: string; color: string }>,
  config: SimConfig
): SimNode[] {
  const { width, height } = config
  const centerX = width / 2
  const centerY = height / 2
  const circleRadius = Math.min(width, height) * 0.3
  const count = facets.length

  return facets.map((facet, i) => {
    const angle = (2 * Math.PI * i) / count - Math.PI / 2
    return {
      id: facet.id,
      x: centerX + Math.cos(angle) * circleRadius,
      y: centerY + Math.sin(angle) * circleRadius,
      vx: 0,
      vy: 0,
      radius: 45,
      targetRadius: 45,
      color: facet.color,
    }
  })
}

export function tick(
  nodes: SimNode[],
  edges: SimEdge[],
  averages: Record<string, number>,
  config: SimConfig
): void {
  const { width, height, damping, repulsion, attraction, centerGravity, radiusLerp } = config
  const centerX = width / 2
  const centerY = height / 2

  // Update target radii from scores
  for (const node of nodes) {
    const score = averages[node.id] ?? 3
    node.targetRadius = scoreToRadius(score)
  }

  // Accumulate forces per node
  const forces = new Array<{ fx: number; fy: number }>(nodes.length)
  for (let i = 0; i < nodes.length; i++) {
    forces[i] = { fx: 0, fy: 0 }
  }

  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i]
    const f = forces[i]

    // 1. Center gravity
    f.fx += (centerX - node.x) * centerGravity
    f.fy += (centerY - node.y) * centerGravity

    // 2. Node repulsion — all pairs O(n²), fine for 8 nodes
    for (let j = 0; j < nodes.length; j++) {
      if (i === j) continue
      const other = nodes[j]
      const dx = node.x - other.x
      const dy = node.y - other.y
      const distSq = dx * dx + dy * dy || 1
      const dist = Math.sqrt(distSq)
      const force = repulsion / distSq

      f.fx += (dx / dist) * force
      f.fy += (dy / dist) * force

      // Overlap correction
      const minDist = node.radius + other.radius + 20
      if (dist < minDist && dist > 0) {
        const overlap = (minDist - dist) / 2
        f.fx += (dx / dist) * overlap * 0.5
        f.fy += (dy / dist) * overlap * 0.5
      }
    }
  }

  // 3. Edge attraction — build index map for lookup
  const nodeIndex = new Map<string, number>()
  for (let i = 0; i < nodes.length; i++) {
    nodeIndex.set(nodes[i].id, i)
  }

  for (const edge of edges) {
    const si = nodeIndex.get(edge.source)
    const ti = nodeIndex.get(edge.target)
    if (si === undefined || ti === undefined) continue

    const source = nodes[si]
    const target = nodes[ti]
    const dx = target.x - source.x
    const dy = target.y - source.y
    const dist = Math.sqrt(dx * dx + dy * dy) || 1

    const avgSource = averages[edge.source] ?? 3
    const avgTarget = averages[edge.target] ?? 3
    const scoreMult = ((avgSource + avgTarget) / 2) / 5
    const signMult = edge.sign === 'positive' ? 1 : -0.6
    const spring = attraction * edge.weight * scoreMult * signMult * dist

    forces[si].fx += (dx / dist) * spring
    forces[si].fy += (dy / dist) * spring
    forces[ti].fx -= (dx / dist) * spring
    forces[ti].fy -= (dy / dist) * spring
  }

  // 4. Integrate velocities and positions
  for (let i = 0; i < nodes.length; i++) {
    const node = nodes[i]
    const { fx, fy } = forces[i]

    node.vx = (node.vx + fx) * damping
    node.vy = (node.vy + fy) * damping
    node.x += node.vx
    node.y += node.vy

    // 5. Soft boundary bounce
    const margin = node.radius + 10

    if (node.x < margin) {
      node.x = margin
      node.vx *= -0.3
    } else if (node.x > width - margin) {
      node.x = width - margin
      node.vx *= -0.3
    }

    if (node.y < margin) {
      node.y = margin
      node.vy *= -0.3
    } else if (node.y > height - margin) {
      node.y = height - margin
      node.vy *= -0.3
    }

    // 6. Radius lerp
    node.radius += (node.targetRadius - node.radius) * radiusLerp
  }
}
