import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react'
import styles from './App.module.css'

const STORAGE_KEY = 'rio-del-duelo/v3'
const SEGMENTS = 12
const WIDTH = 1080
const HEIGHT = 500
const TOP_Y = 86
const BOTTOM_Y = 414

type LossTypeId = 'muerte' | 'ruptura' | 'trabajo' | 'salud' | 'migracion'

interface LossType {
  id: LossTypeId
  label: string
  accent: string
  waterA: string
  waterB: string
}

interface SegmentState {
  loss: number
  restoration: number
  pain: number
  triggers: number
  support: number
  functioning: number
}

interface SavedState {
  version: number
  lossType: LossTypeId
  activeSegment: number
  segments: SegmentState[]
}

interface FoamDot {
  x: number
  y: number
  r: number
  opacity: number
}

const LOSS_TYPES: LossType[] = [
  { id: 'muerte', label: 'Muerte', accent: '#a8b7ff', waterA: '#3958a2', waterB: '#243c72' },
  { id: 'ruptura', label: 'Ruptura', accent: '#ff92b1', waterA: '#9f4669', waterB: '#6a2f47' },
  { id: 'trabajo', label: 'Trabajo', accent: '#ffbe7e', waterA: '#9a6838', waterB: '#614123' },
  { id: 'salud', label: 'Salud', accent: '#84dfaa', waterA: '#367b61', waterB: '#224f3f' },
  { id: 'migracion', label: 'Migracion', accent: '#80ccff', waterA: '#34719a', waterB: '#224b67' },
]

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

function createDefaultSegments(): SegmentState[] {
  return Array.from({ length: SEGMENTS }).map((_, index) => {
    const wave = Math.sin((index / (SEGMENTS - 1)) * Math.PI * 2)
    const loss = Math.round(clamp(52 + wave * 14, 20, 86))
    const restoration = 100 - loss
    const pain = Math.round(clamp(58 + Math.cos(index * 0.9) * 17, 20, 95))
    const triggers = Math.round(clamp(50 + Math.sin(index * 1.3 + 0.7) * 24, 8, 95))
    const support = Math.round(clamp(55 + Math.cos(index * 0.7 + 1.3) * 20, 10, 95))
    const functioning = Math.round(clamp(52 + Math.sin(index * 0.8 + 2.1) * 18, 8, 95))
    return { loss, restoration, pain, triggers, support, functioning }
  })
}

function sanitizeSegments(raw: SegmentState[]): SegmentState[] {
  const base = createDefaultSegments()
  return Array.from({ length: SEGMENTS }).map((_, index) => {
    const current = raw[index] ?? base[index]
    const derivedLoss = current.loss ?? 100 - (current.restoration ?? base[index].restoration)
    const loss = clamp(Math.round(derivedLoss), 0, 100)
    return {
      loss,
      restoration: 100 - loss,
      pain: clamp(Math.round(current.pain ?? base[index].pain), 0, 100),
      triggers: clamp(Math.round(current.triggers ?? base[index].triggers), 0, 100),
      support: clamp(Math.round(current.support ?? base[index].support), 0, 100),
      functioning: clamp(Math.round(current.functioning ?? base[index].functioning), 0, 100),
    }
  })
}

function loadState(): SavedState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as SavedState
    if (parsed.version !== 3) return null
    if (!Array.isArray(parsed.segments)) return null
    return parsed
  } catch {
    return null
  }
}

function toPoint(index: number, segment: SegmentState): { x: number; y: number } {
  const x = (index / (SEGMENTS - 1)) * WIDTH
  const balance = clamp((segment.loss - segment.restoration) / 100, -1, 1)
  const t = 0.5 - balance * 0.36
  return { x, y: TOP_Y + t * (BOTTOM_Y - TOP_Y) }
}

function pathFromPoints(points: Array<{ x: number; y: number }>): string {
  if (points.length === 0) return ''
  let d = `M ${points[0].x} ${points[0].y}`
  for (let i = 1; i < points.length; i += 1) {
    const prev = points[i - 1]
    const curr = points[i]
    const cx = (prev.x + curr.x) / 2
    d += ` C ${cx} ${prev.y}, ${cx} ${curr.y}, ${curr.x} ${curr.y}`
  }
  return d
}

function closedPath(top: Array<{ x: number; y: number }>, bottom: Array<{ x: number; y: number }>): string {
  if (top.length === 0 || bottom.length === 0) return ''
  const topPath = pathFromPoints(top)
  const reversedBottom = [...bottom].reverse()
  const bottomPath = pathFromPoints(reversedBottom).replace(/^M [^ ]+ [^ ]+/, 'L')
  return `${topPath} ${bottomPath} Z`
}

function mean(values: number[]): number {
  if (values.length === 0) return 0
  return values.reduce((acc, value) => acc + value, 0) / values.length
}

function crossingsFromSegments(segments: SegmentState[]): number {
  if (segments.length < 2) return 0
  let crossings = 0
  for (let i = 1; i < segments.length; i += 1) {
    const prev = segments[i - 1].loss - segments[i - 1].restoration
    const curr = segments[i].loss - segments[i].restoration
    if ((prev < 0 && curr >= 0) || (prev > 0 && curr <= 0)) crossings += 1
  }
  return crossings
}

function formatDateStamp(): string {
  const now = new Date()
  const yyyy = now.getFullYear()
  const mm = String(now.getMonth() + 1).padStart(2, '0')
  const dd = String(now.getDate()).padStart(2, '0')
  const hh = String(now.getHours()).padStart(2, '0')
  const mi = String(now.getMinutes()).padStart(2, '0')
  return `${yyyy}-${mm}-${dd}_${hh}-${mi}`
}

export default function App() {
  const svgRef = useRef<SVGSVGElement | null>(null)
  const saved = useMemo(loadState, [])
  const [lossType, setLossType] = useState<LossTypeId>(saved?.lossType ?? 'muerte')
  const [activeSegment, setActiveSegment] = useState<number>(clamp(saved?.activeSegment ?? 0, 0, SEGMENTS - 1))
  const [segments, setSegments] = useState<SegmentState[]>(
    sanitizeSegments(saved?.segments ?? createDefaultSegments())
  )
  const [draggingIndex, setDraggingIndex] = useState<number | null>(null)
  const [exportNote, setExportNote] = useState<string>('')

  const theme = LOSS_TYPES.find((type) => type.id === lossType) ?? LOSS_TYPES[0]
  const active = segments[activeSegment]

  useEffect(() => {
    const payload: SavedState = {
      version: 3,
      lossType,
      activeSegment,
      segments,
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
  }, [lossType, activeSegment, segments])

  const centerPoints = useMemo(
    () => segments.map((segment, index) => toPoint(index, segment)),
    [segments]
  )
  const centerPath = useMemo(() => pathFromPoints(centerPoints), [centerPoints])

  const topEdgePoints = useMemo(
    () =>
      centerPoints.map((point, index) => {
        const segment = segments[index]
        const halfWidth = 30 + segment.pain * 0.55 + segment.triggers * 0.16
        const tideWave = Math.sin(index * 1.1 + segment.triggers * 0.05) * (3 + segment.triggers * 0.07)
        return { x: point.x, y: point.y - halfWidth - tideWave }
      }),
    [centerPoints, segments]
  )

  const bottomEdgePoints = useMemo(
    () =>
      centerPoints.map((point, index) => {
        const segment = segments[index]
        const halfWidth = 30 + segment.pain * 0.55 + segment.triggers * 0.16
        const tideWave = Math.cos(index * 1.1 + segment.triggers * 0.05) * (3 + segment.triggers * 0.07)
        return { x: point.x, y: point.y + halfWidth + tideWave }
      }),
    [centerPoints, segments]
  )

  const lowTop = useMemo(
    () =>
      centerPoints.map((point, index) => {
        const segment = segments[index]
        const halfWidth = 16 + segment.pain * 0.25
        return { x: point.x, y: point.y - halfWidth }
      }),
    [centerPoints, segments]
  )

  const lowBottom = useMemo(
    () =>
      centerPoints.map((point, index) => {
        const segment = segments[index]
        const halfWidth = 16 + segment.pain * 0.25
        return { x: point.x, y: point.y + halfWidth }
      }),
    [centerPoints, segments]
  )

  const turbulencePointsA = useMemo(
    () =>
      centerPoints.map((point, index) => {
        const segment = segments[index]
        const amp = 3 + segment.triggers * 0.1
        return {
          x: point.x,
          y: point.y + Math.sin(index * 1.35 + segment.triggers * 0.06) * amp,
        }
      }),
    [centerPoints, segments]
  )

  const turbulencePointsB = useMemo(
    () =>
      centerPoints.map((point, index) => {
        const segment = segments[index]
        const amp = 2 + segment.triggers * 0.08
        return {
          x: point.x,
          y: point.y + Math.cos(index * 1.15 + segment.triggers * 0.04) * amp,
        }
      }),
    [centerPoints, segments]
  )

  const topPath = useMemo(() => pathFromPoints(topEdgePoints), [topEdgePoints])
  const bottomPath = useMemo(() => pathFromPoints(bottomEdgePoints), [bottomEdgePoints])
  const estuaryPath = useMemo(() => closedPath(topEdgePoints, bottomEdgePoints), [topEdgePoints, bottomEdgePoints])
  const lowTidePath = useMemo(() => closedPath(lowTop, lowBottom), [lowTop, lowBottom])
  const turbulencePathA = useMemo(() => pathFromPoints(turbulencePointsA), [turbulencePointsA])
  const turbulencePathB = useMemo(() => pathFromPoints(turbulencePointsB), [turbulencePointsB])

  const foamDots = useMemo(() => {
    const dots: FoamDot[] = []
    centerPoints.forEach((point, index) => {
      const segment = segments[index]
      const count = Math.min(6, Math.round(segment.triggers / 20))
      const halfWidth = 22 + segment.pain * 0.35
      for (let i = 0; i < count; i += 1) {
        const shiftX = (i - (count - 1) / 2) * 11 + Math.sin(index * 1.2 + i) * 3
        const shiftY = -halfWidth * 0.5 + Math.cos(index * 1.1 + i) * 5
        dots.push({
          x: point.x + shiftX,
          y: point.y + shiftY,
          r: 1.2 + segment.triggers * 0.018 + (i % 2) * 0.6,
          opacity: 0.16 + segment.triggers / 190,
        })
      }
    })
    return dots
  }, [centerPoints, segments])

  const oscillations = useMemo(() => crossingsFromSegments(segments), [segments])
  const rigidity = useMemo(() => {
    const stuck = segments.filter((segment) => Math.abs(segment.loss - segment.restoration) >= 42).length
    return Math.round((stuck / segments.length) * 100)
  }, [segments])
  const triggerLoad = useMemo(() => Math.round(mean(segments.map((segment) => segment.triggers))), [segments])
  const supportAvg = useMemo(() => Math.round(mean(segments.map((segment) => segment.support))), [segments])
  const functioningAvg = useMemo(() => Math.round(mean(segments.map((segment) => segment.functioning))), [segments])
  const painAvg = useMemo(() => Math.round(mean(segments.map((segment) => segment.pain))), [segments])

  const recoveryIndex = useMemo(() => {
    const base = functioningAvg * 0.46 + supportAvg * 0.24 + (100 - triggerLoad) * 0.18 + (100 - rigidity) * 0.12
    return Math.round(clamp(base, 0, 100))
  }, [functioningAvg, supportAvg, triggerLoad, rigidity])

  const profile = useMemo(() => {
    if (rigidity > 72 && functioningAvg < 45 && painAvg > 65) {
      return 'Patron rigido con desgaste'
    }
    if (oscillations >= 4 && oscillations <= 8 && functioningAvg >= 50 && supportAvg >= 45) {
      return 'Oscilacion adaptativa'
    }
    if (triggerLoad >= 68 && supportAvg < 48) {
      return 'Sobrecarga por disparadores'
    }
    if (oscillations <= 2 && rigidity > 60) {
      return 'Bloqueo en una orilla'
    }
    return 'Transicion inestable'
  }, [rigidity, functioningAvg, painAvg, oscillations, supportAvg, triggerLoad])

  const alertFlag = useMemo(() => {
    return rigidity > 78 && painAvg > 72 && functioningAvg < 38 && supportAvg < 40
  }, [rigidity, painAvg, functioningAvg, supportAvg])

  const insight = useMemo(() => {
    if (profile === 'Patron rigido con desgaste') {
      return 'El estuario muestra permanencia prolongada en marea alta de perdida con baja recuperacion funcional.'
    }
    if (profile === 'Oscilacion adaptativa') {
      return 'Hay vaiven saludable entre perdida y reconstruccion. La alternancia aparece como regulacion, no como retroceso.'
    }
    if (profile === 'Sobrecarga por disparadores') {
      return 'La marea sube por picos de disparadores. Sin anclas externas, la barca pierde estabilidad con rapidez.'
    }
    if (profile === 'Bloqueo en una orilla') {
      return 'El recorrido permanece casi fijo en un polo. Falta movimiento de ida y vuelta para integrar el proceso.'
    }
    return 'Hay movimiento, pero con variaciones abruptas. Conviene estructurar el siguiente tramo con apoyo y acciones pequenas.'
  }, [profile])

  const microAction = useMemo(() => {
    if (triggerLoad > 68) {
      return 'Define un plan de marea alta: pausa de 90 segundos, respiracion guiada y contacto con persona ancla.'
    }
    if (supportAvg < 40) {
      return 'Agenda hoy un punto de apoyo concreto: nombre, hora y canal para el siguiente tramo de 48h.'
    }
    if (functioningAvg < 48) {
      return 'Protege una tarea basal diaria (higiene, comida, paseo breve) antes de cualquier otra exigencia.'
    }
    if (rigidity > 65) {
      return 'Ensaya 15 minutos en la orilla opuesta a tu patron dominante para recuperar flexibilidad.'
    }
    return 'Mantener ritmo: una accion de cuidado y una de reconstruccion en el proximo tramo.'
  }, [triggerLoad, supportAvg, functioningAvg, rigidity])

  const summaryText = useMemo(() => {
    const date = new Date().toLocaleString('es-ES')
    return [
      '# Estuario del Duelo - Resumen',
      '',
      `Fecha: ${date}`,
      `Tipo de perdida: ${theme.label}`,
      '',
      `Perfil: ${profile}`,
      `Oscilaciones: ${oscillations}`,
      `Rigidez: ${rigidity}%`,
      `Dolor medio: ${painAvg}%`,
      `Disparadores: ${triggerLoad}%`,
      `Apoyo medio: ${supportAvg}%`,
      `Funcionamiento medio: ${functioningAvg}%`,
      `Recuperacion global: ${recoveryIndex}%`,
      '',
      `Lectura: ${insight}`,
      `Accion sugerida: ${microAction}`,
      '',
      alertFlag
        ? 'Bandera de riesgo: hay combinacion de alta rigidez, alto dolor y deterioro funcional sostenido. Conviene evaluar apoyo profesional.'
        : 'Bandera de riesgo: no se detecta patron de riesgo extremo en esta foto.',
    ].join('\n')
  }, [
    theme.label,
    profile,
    oscillations,
    rigidity,
    painAvg,
    triggerLoad,
    supportAvg,
    functioningAvg,
    recoveryIndex,
    insight,
    microAction,
    alertFlag,
  ])

  function updateSegment<K extends keyof SegmentState>(index: number, key: K, value: number) {
    setSegments((prev) =>
      prev.map((segment, i) => {
        if (i !== index) return segment
        const rounded = clamp(Math.round(value), 0, 100)
        if (key === 'loss') {
          return { ...segment, loss: rounded, restoration: 100 - rounded }
        }
        if (key === 'restoration') {
          return { ...segment, restoration: rounded, loss: 100 - rounded }
        }
        return { ...segment, [key]: rounded }
      })
    )
  }

  function updateOrientationByPointer(event: PointerEvent<SVGCircleElement>, index: number) {
    const svg = event.currentTarget.ownerSVGElement
    if (!svg) return
    const rect = svg.getBoundingClientRect()
    const y = clamp(event.clientY - rect.top, TOP_Y, BOTTOM_Y)
    const t = (y - TOP_Y) / (BOTTOM_Y - TOP_Y)
    const balance = clamp((0.5 - t) * 2, -1, 1)
    const loss = Math.round(clamp(50 + balance * 50, 0, 100))
    const restoration = 100 - loss
    setSegments((prev) =>
      prev.map((segment, i) => (i === index ? { ...segment, loss, restoration } : segment))
    )
  }

  function resetAll() {
    localStorage.removeItem(STORAGE_KEY)
    setLossType('muerte')
    setActiveSegment(0)
    setSegments(createDefaultSegments())
    setExportNote('')
  }

  async function exportPng() {
    const svg = svgRef.current
    if (!svg) return

    try {
      const serializer = new XMLSerializer()
      const svgMarkup = serializer.serializeToString(svg)
      const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' })
      const url = URL.createObjectURL(blob)

      const image = new Image()
      image.onload = () => {
        const canvas = document.createElement('canvas')
        canvas.width = WIDTH * 2
        canvas.height = HEIGHT * 2
        const ctx = canvas.getContext('2d')
        if (!ctx) {
          URL.revokeObjectURL(url)
          return
        }
        ctx.fillStyle = '#0d1620'
        ctx.fillRect(0, 0, canvas.width, canvas.height)
        ctx.drawImage(image, 0, 0, canvas.width, canvas.height)
        canvas.toBlob((outBlob) => {
          if (!outBlob) return
          const outUrl = URL.createObjectURL(outBlob)
          const link = document.createElement('a')
          link.href = outUrl
          link.download = `estuario-duelo_${formatDateStamp()}.png`
          link.click()
          URL.revokeObjectURL(outUrl)
          setExportNote('Imagen exportada.')
          setTimeout(() => setExportNote(''), 2200)
        }, 'image/png')
        URL.revokeObjectURL(url)
      }
      image.onerror = () => {
        URL.revokeObjectURL(url)
        setExportNote('No se pudo exportar imagen.')
      }
      image.src = url
    } catch {
      setExportNote('No se pudo exportar imagen.')
    }
  }

  async function copySummary() {
    try {
      await navigator.clipboard.writeText(summaryText)
      setExportNote('Resumen copiado.')
      setTimeout(() => setExportNote(''), 2200)
    } catch {
      setExportNote('No se pudo copiar.')
    }
  }

  function downloadSummary() {
    const blob = new Blob([summaryText], { type: 'text/markdown;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `estuario-duelo_${formatDateStamp()}.md`
    link.click()
    URL.revokeObjectURL(url)
    setExportNote('Resumen descargado.')
    setTimeout(() => setExportNote(''), 2200)
  }

  const activePoint = centerPoints[activeSegment]
  const boatRock = `${1.4 + ((100 - active.support) / 100) * 7}deg`
  const boatPeriod = `${2 + ((100 - active.support) / 100) * 2.4}s`
  const tideSpeed = `${1.3 + (triggerLoad / 100) * 1.2}s`

  return (
    <div className={styles.shell} style={{ ['--accent' as string]: theme.accent }}>
      <header className={styles.header}>
        <p className={styles.kicker}>ESTUARIO DEL DUELO</p>
        <h1 className={styles.title}>Mareas de perdida y reconstruccion, en una misma corriente</h1>
        <p className={styles.subtitle}>
          Ajusta cada tramo temporal y observa como cambia el estuario: anchura (dolor), turbulencia (disparadores), estabilidad de barca
          (apoyo) y recuperacion funcional.
        </p>
      </header>

      <div className={styles.layout}>
        <aside className={styles.controls}>
          <section className={styles.panel}>
            <h2 className={styles.panelTitle}>Tipo de perdida</h2>
            <div className={styles.lossGrid}>
              {LOSS_TYPES.map((type) => (
                <button
                  key={type.id}
                  type="button"
                  className={lossType === type.id ? styles.lossActive : styles.lossButton}
                  style={{ ['--loss-accent' as string]: type.accent }}
                  onClick={() => setLossType(type.id)}
                >
                  {type.label}
                </button>
              ))}
            </div>
          </section>

          <section className={styles.panel}>
            <h2 className={styles.panelTitle}>Tramo activo</h2>
            <div className={styles.segmentGrid}>
              {Array.from({ length: SEGMENTS }).map((_, index) => (
                <button
                  key={`segment-${index}`}
                  type="button"
                  className={index === activeSegment ? styles.segmentActive : styles.segmentButton}
                  onClick={() => setActiveSegment(index)}
                >
                  T{index + 1}
                </button>
              ))}
            </div>
            <p className={styles.panelHint}>Puedes mover la barca en el estuario o usar estos sliders.</p>
            <div className={styles.sliderStack}>
              <label>
                <span>Orientacion a perdida: {active.loss}</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={active.loss}
                  onChange={(event) => updateSegment(activeSegment, 'loss', Number(event.target.value))}
                />
              </label>
              <label>
                <span>Orientacion a reconstruccion: {active.restoration}</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={active.restoration}
                  onChange={(event) => updateSegment(activeSegment, 'restoration', Number(event.target.value))}
                />
              </label>
              <label>
                <span>Intensidad de dolor: {active.pain}</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={active.pain}
                  onChange={(event) => updateSegment(activeSegment, 'pain', Number(event.target.value))}
                />
              </label>
              <label>
                <span>Carga de disparadores: {active.triggers}</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={active.triggers}
                  onChange={(event) => updateSegment(activeSegment, 'triggers', Number(event.target.value))}
                />
              </label>
              <label>
                <span>Apoyo percibido: {active.support}</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={active.support}
                  onChange={(event) => updateSegment(activeSegment, 'support', Number(event.target.value))}
                />
              </label>
              <label>
                <span>Funcionamiento diario: {active.functioning}</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={active.functioning}
                  onChange={(event) => updateSegment(activeSegment, 'functioning', Number(event.target.value))}
                />
              </label>
            </div>
          </section>

          <section className={styles.panel}>
            <h2 className={styles.panelTitle}>Accion sugerida</h2>
            <p className={styles.action}>{microAction}</p>
            <div className={styles.exportRow}>
              <button type="button" className={styles.secondaryButton} onClick={exportPng}>
                Exportar PNG
              </button>
              <button type="button" className={styles.secondaryButton} onClick={copySummary}>
                Copiar resumen
              </button>
              <button type="button" className={styles.secondaryButton} onClick={downloadSummary}>
                Descargar .md
              </button>
              <button type="button" className={styles.secondaryButton} onClick={resetAll}>
                Reiniciar
              </button>
            </div>
            {exportNote && <p className={styles.exportNote}>{exportNote}</p>}
          </section>
        </aside>

        <main className={styles.stage}>
          <section className={styles.estuaryCard}>
            <svg ref={svgRef} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className={styles.estuarySvg} preserveAspectRatio="none">
              <defs>
                <linearGradient id="estuaryGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor={theme.waterA} />
                  <stop offset="100%" stopColor={theme.waterB} />
                </linearGradient>
              </defs>

              <path d={estuaryPath} fill="url(#estuaryGradient)" className={styles.estuaryFill} />
              <path d={lowTidePath} className={styles.lowTideBand} />
              <path d={topPath} className={styles.edgePath} />
              <path d={bottomPath} className={styles.edgePath} />

              <line x1={0} y1={TOP_Y} x2={WIDTH} y2={TOP_Y} className={styles.guideLine} />
              <line x1={0} y1={BOTTOM_Y} x2={WIDTH} y2={BOTTOM_Y} className={styles.guideLine} />
              <line x1={0} y1={(TOP_Y + BOTTOM_Y) / 2} x2={WIDTH} y2={(TOP_Y + BOTTOM_Y) / 2} className={styles.centerLine} />

              <path d={centerPath} className={styles.currentFlow} style={{ ['--tide-speed' as string]: tideSpeed }} />
              <path d={turbulencePathA} className={styles.turbulenceA} />
              <path d={turbulencePathB} className={styles.turbulenceB} />

              {foamDots.map((dot, index) => (
                <circle
                  key={`foam-${index}`}
                  cx={dot.x}
                  cy={dot.y}
                  r={dot.r}
                  className={styles.foamDot}
                  style={{ opacity: dot.opacity }}
                />
              ))}

              {centerPoints.map((point, index) => (
                <g key={`marker-${index}`}>
                  <circle cx={point.x} cy={point.y} r={index === draggingIndex ? 12 : 9} className={styles.markerBack} />
                  <circle
                    cx={point.x}
                    cy={point.y}
                    r={index === draggingIndex ? 7 : 6}
                    className={index === activeSegment ? styles.markerActive : styles.marker}
                    onPointerDown={(event) => {
                      setActiveSegment(index)
                      setDraggingIndex(index)
                      event.currentTarget.setPointerCapture(event.pointerId)
                    }}
                    onPointerMove={(event) => {
                      if (draggingIndex !== index) return
                      updateOrientationByPointer(event, index)
                    }}
                    onPointerUp={(event) => {
                      if (draggingIndex === index) {
                        updateOrientationByPointer(event, index)
                      }
                      setDraggingIndex(null)
                      if (event.currentTarget.hasPointerCapture(event.pointerId)) {
                        event.currentTarget.releasePointerCapture(event.pointerId)
                      }
                    }}
                  />
                  <circle
                    cx={point.x}
                    cy={52}
                    r={3 + (segments[index].support / 100) * 5}
                    className={styles.supportBeacon}
                    style={{ opacity: 0.2 + segments[index].support / 130 }}
                  />
                </g>
              ))}

              <g
                className={styles.boatGroup}
                style={{
                  transform: `translate(${activePoint.x}px, ${activePoint.y}px)`,
                  ['--rock' as string]: boatRock,
                  ['--period' as string]: boatPeriod,
                }}
              >
                <ellipse cx={0} cy={0} rx={19} ry={8} className={styles.boatShadow} />
                <path d="M -22 0 L 22 0 L 14 13 L -14 13 Z" className={styles.boatHull} />
                <path d="M -2 -2 L -2 -23 L 2 -23 L 2 -2 Z" className={styles.boatMast} />
                <path d="M 2 -21 L 2 -5 L 19 -14 Z" className={styles.boatSail} />
              </g>
            </svg>

            <div className={styles.labels}>
              <span className={styles.topLabel}>Marea alta de perdida</span>
              <span className={styles.middleLabel}>Zona de oscilacion</span>
              <span className={styles.bottomLabel}>Marea de reconstruccion</span>
            </div>
            <div className={styles.timeline}>
              {Array.from({ length: SEGMENTS }).map((_, index) => (
                <button
                  key={`tl-${index}`}
                  type="button"
                  className={index === activeSegment ? styles.timeActive : styles.timeButton}
                  onClick={() => setActiveSegment(index)}
                >
                  T{index + 1}
                </button>
              ))}
            </div>
          </section>

          <section className={styles.readingCard}>
            <article className={styles.metricItem}>
              <span>Perfil</span>
              <strong className={styles.profileValue}>{profile}</strong>
            </article>
            <article className={styles.metricItem}>
              <span>Oscilaciones</span>
              <strong>{oscillations}</strong>
            </article>
            <article className={styles.metricItem}>
              <span>Rigidez</span>
              <strong>{rigidity}%</strong>
            </article>
            <article className={styles.metricItem}>
              <span>Disparadores</span>
              <strong>{triggerLoad}%</strong>
            </article>
            <article className={styles.metricItem}>
              <span>Apoyo medio</span>
              <strong>{supportAvg}%</strong>
            </article>
            <article className={styles.metricItem}>
              <span>Funcionamiento medio</span>
              <strong>{functioningAvg}%</strong>
            </article>
            <article className={styles.metricItem}>
              <span>Dolor medio</span>
              <strong>{painAvg}%</strong>
            </article>
            <article className={styles.metricItem}>
              <span>Recuperacion global</span>
              <strong>{recoveryIndex}%</strong>
            </article>
          </section>

          <section className={styles.insightCard}>
            <h2 className={styles.insightTitle}>Lectura del proceso</h2>
            <p className={styles.insightText}>{insight}</p>
            <p className={styles.insightSub}>
              Dolor medio actual: <strong>{painAvg}%</strong>. Si la marea sube, no es fracaso: es informacion para ajustar apoyo y ritmo.
            </p>
            {alertFlag && (
              <p className={styles.alertFlag}>
                Bandera de riesgo alta: hay rigidez intensa, dolor elevado y deterioro funcional sostenido. Conviene evaluar apoyo profesional.
              </p>
            )}
          </section>
        </main>
      </div>
    </div>
  )
}
