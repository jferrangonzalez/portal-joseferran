import { useEffect, useRef, useCallback } from 'react'
import type { Facet, Relation, Scores } from '../../types'
import { allFacetScores } from '../../lib/scoring'
import {
  type SimNode,
  type SimEdge,
  type SimConfig,
  DEFAULT_CONFIG,
  createNodes,
  tick,
  scoreToRadius,
} from '../../lib/simulation'
import { useResizeObserver } from '../../hooks/useResizeObserver'
import GraphNode from './GraphNode'
import GraphEdge from './GraphEdge'
import styles from './ForceGraph.module.css'

interface Props {
  facets: Facet[]
  relations: Relation[]
  scores: Scores
}

export default function ForceGraph({ facets, relations, scores }: Props) {
  const [containerRef, dimensions] = useResizeObserver<HTMLDivElement>()

  const nodesRef = useRef<SimNode[]>([])
  const edgesRef = useRef<SimEdge[]>([])
  const configRef = useRef<SimConfig>({ ...DEFAULT_CONFIG })
  const scoresRef = useRef<Scores>(scores)
  const nodeElementsRef = useRef<Record<string, HTMLDivElement | null>>({})
  const edgeElementsRef = useRef<Record<string, SVGLineElement | null>>({})
  const rafIdRef = useRef<number>(0)

  // Keep scoresRef in sync
  useEffect(() => {
    scoresRef.current = scores
  }, [scores])

  // Sync config dimensions on resize
  useEffect(() => {
    configRef.current = {
      ...configRef.current,
      width: dimensions.width,
      height: dimensions.height,
    }
  }, [dimensions])

  const animate = useCallback(() => {
    const avgs = allFacetScores(facets, scoresRef.current)

    // Update targetRadius for each node
    for (const node of nodesRef.current) {
      node.targetRadius = scoreToRadius(avgs[node.id] ?? 3)
    }

    // Run physics tick
    tick(nodesRef.current, edgesRef.current, avgs, configRef.current)

    // Update node DOM elements directly
    for (const node of nodesRef.current) {
      const el = nodeElementsRef.current[node.id]
      if (el) {
        el.style.transform = `translate(${node.x - node.radius}px, ${node.y - node.radius}px)`
        el.style.width = `${node.radius * 2}px`
        el.style.height = `${node.radius * 2}px`
      }
    }

    // Update SVG edge elements directly
    for (const edge of edgesRef.current) {
      const key = `${edge.source}-${edge.target}`
      const lineEl = edgeElementsRef.current[key]
      const srcNode = nodesRef.current.find((n) => n.id === edge.source)
      const tgtNode = nodesRef.current.find((n) => n.id === edge.target)
      if (lineEl && srcNode && tgtNode) {
        lineEl.setAttribute('x1', String(srcNode.x))
        lineEl.setAttribute('y1', String(srcNode.y))
        lineEl.setAttribute('x2', String(tgtNode.x))
        lineEl.setAttribute('y2', String(tgtNode.y))
      }
    }

    rafIdRef.current = requestAnimationFrame(animate)
  }, [facets])

  // Initialize simulation and start loop
  useEffect(() => {
    const config: SimConfig = {
      ...DEFAULT_CONFIG,
      width: dimensions.width,
      height: dimensions.height,
    }
    configRef.current = config

    nodesRef.current = createNodes(facets, config)

    edgesRef.current = relations.map((rel) => ({
      source: rel.from,
      target: rel.to,
      weight: rel.weight,
      sign: rel.sign,
    }))

    rafIdRef.current = requestAnimationFrame(animate)

    return () => {
      cancelAnimationFrame(rafIdRef.current)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [facets, relations, animate])

  return (
    <div ref={containerRef} className={styles.container}>
      <svg className={styles.svgOverlay}>
        {relations.map((rel) => {
          const key = `${rel.from}-${rel.to}`
          return (
            <GraphEdge
              key={key}
              ref={(el) => {
                edgeElementsRef.current[key] = el
              }}
              sourceId={rel.from}
              targetId={rel.to}
              weight={rel.weight}
              sign={rel.sign}
            />
          )
        })}
      </svg>
      {facets.map((facet) => (
        <GraphNode
          key={facet.id}
          id={facet.id}
          color={facet.color}
          label={facet.label}
          ref={(el) => {
            nodeElementsRef.current[facet.id] = el
          }}
        />
      ))}
    </div>
  )
}
