import { useEffect, useMemo, useState } from 'react'
import styles from './App.module.css'

type Effects = Partial<Record<'loopIntensity' | 'brooding' | 'fusion' | 'distance' | 'emotion' | 'action', number>>

interface Intervention {
  id: string
  label: string
  helper: string
  effects: Effects
}

const INTERVENTIONS: Intervention[] = [
  {
    id: 'nombrar',
    label: 'Nombrar 5 cosas reales',
    helper: 'Pasar del "por que" al "que hay aqui y ahora".',
    effects: { brooding: -10, fusion: -8, distance: 9, action: 6 },
  },
  {
    id: 'cuerpo',
    label: 'Mover el cuerpo 90s',
    helper: 'Corta inercia mental y baja activacion.',
    effects: { loopIntensity: -8, emotion: -10, action: 12, distance: 5 },
  },
  {
    id: 'plan',
    label: 'Definir paso de 2 min',
    helper: 'Sacar el foco del loop y meterlo en accion.',
    effects: { fusion: -10, action: 14, distance: 7, brooding: -5 },
  },
]

const FALLBACK_WORDS = ['y', 'si', 'fallo', 'otra', 'vez', 'esto', 'nunca', 'termina']

function clamp(value: number, min = 0, max = 100): number {
  return Math.min(max, Math.max(min, Math.round(value)))
}

function splitThought(thought: string): string[] {
  const tokens = thought
    .trim()
    .toLowerCase()
    .replace(/[^a-zA-Z0-9áéíóúñü\s]/g, ' ')
    .split(/\s+/)
    .filter(Boolean)
  return tokens.length >= 4 ? tokens.slice(0, 16) : FALLBACK_WORDS
}

function buildLabyrinthPath(loops: number, noise: number, phase: number, density = 370): string {
  const cx = 360
  const cy = 360
  const maxT = Math.PI * 2 * loops
  const points: Array<[number, number]> = []

  for (let index = 0; index <= density; index += 1) {
    const t = (index / density) * maxT
    const baseRadius = 38 + t * 12.4
    const wobble =
      Math.sin(t * 3.1 + phase) * noise +
      Math.sin(t * 1.8 - phase * 0.7) * noise * 0.45
    const radius = baseRadius + wobble
    const x = cx + radius * Math.cos(t)
    const y = cy + radius * Math.sin(t)
    points.push([x, y])
  }

  return points
    .map(([x, y], index) => `${index === 0 ? 'M' : 'L'}${x.toFixed(2)},${y.toFixed(2)}`)
    .join(' ')
}

function meterTone(value: number, reverse = false): string {
  if (reverse) {
    if (value >= 67) return styles.meterGood
    if (value >= 40) return styles.meterNeutral
    return styles.meterHot
  }
  if (value >= 67) return styles.meterHot
  if (value >= 40) return styles.meterNeutral
  return styles.meterGood
}

function suggestionFor(loopGrip: number, spaceFree: number, exitDrive: number): string {
  if (loopGrip >= 72) {
    return 'Tu primer objetivo no es resolver todo: corta el ciclo con una accion corporal breve.'
  }
  if (spaceFree >= 62 && exitDrive >= 56) {
    return 'Momento util para elegir una accion concreta y dejar de negociar con el pensamiento.'
  }
  return 'Prueba mirar desde arriba y cambiar una sola pregunta: "que puedo hacer en 2 minutos?".'
}

interface SliderFieldProps {
  label: string
  value: number
  lowLabel: string
  highLabel: string
  onChange: (value: number) => void
}

function SliderField({ label, value, lowLabel, highLabel, onChange }: SliderFieldProps) {
  return (
    <label className={styles.sliderField}>
      <div className={styles.sliderHeader}>
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
      <input
        className={styles.slider}
        type="range"
        min={0}
        max={100}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
      <div className={styles.sliderLabels}>
        <span>{lowLabel}</span>
        <span>{highLabel}</span>
      </div>
    </label>
  )
}

export default function App() {
  const [thought, setThought] = useState('Y si vuelve a pasar y otra vez no puedo con esto')
  const [loopIntensity, setLoopIntensity] = useState(72)
  const [brooding, setBrooding] = useState(69)
  const [fusion, setFusion] = useState(67)
  const [distance, setDistance] = useState(30)
  const [emotion, setEmotion] = useState(64)
  const [action, setAction] = useState(24)
  const [zoomedOut, setZoomedOut] = useState(false)
  const [microAction, setMicroAction] = useState('')
  const [selectedInterventionId, setSelectedInterventionId] = useState<string | null>(null)
  const [elapsed, setElapsed] = useState(0)

  useEffect(() => {
    let frame = 0
    const startedAt = performance.now()

    const draw = (now: number) => {
      setElapsed(now - startedAt)
      frame = window.requestAnimationFrame(draw)
    }

    frame = window.requestAnimationFrame(draw)
    return () => window.cancelAnimationFrame(frame)
  }, [])

  const words = useMemo(() => splitThought(thought), [thought])

  const effectiveDistance = clamp(distance + (zoomedOut ? 26 : 0))
  const effectiveFusion = clamp(fusion - (zoomedOut ? 24 : 0))
  const effectiveBrooding = clamp(brooding - (zoomedOut ? 18 : 0))
  const effectiveAction = clamp(action + (microAction.trim().length >= 8 ? 8 : 0))

  const loopGrip = clamp(
    loopIntensity * 0.33 +
      effectiveBrooding * 0.24 +
      effectiveFusion * 0.2 +
      emotion * 0.15 -
      effectiveDistance * 0.11 -
      effectiveAction * 0.09,
  )

  const observerDistance = clamp(
    effectiveDistance * 0.55 + (100 - effectiveFusion) * 0.25 + (100 - effectiveBrooding) * 0.2,
  )

  const spaceFree = clamp(
    observerDistance * 0.48 +
      effectiveAction * 0.26 +
      (100 - loopIntensity) * 0.14 +
      (zoomedOut ? 12 : 0),
  )

  const exitDrive = clamp(
    effectiveAction * 0.4 +
      observerDistance * 0.28 +
      (100 - effectiveFusion) * 0.18 +
      (100 - emotion) * 0.14,
  )

  const profileLabel =
    loopGrip >= 70
      ? 'Loop absorbente'
      : loopGrip >= 48
        ? 'Loop activo con margen'
        : 'Pensamiento en observacion'

  const profileText =
    loopGrip >= 70
      ? 'La mente esta en modo resolver-sin-fin. La prioridad es desenganchar, no convencer al pensamiento.'
      : loopGrip >= 48
        ? 'Hay ruido mental, pero ya existe espacio para microacciones que cambian el rumbo.'
        : 'El pensamiento sigue presente, pero no dirige toda la pantalla interna.'

  const phase = elapsed * 0.001
  const pathMain = useMemo(
    () => buildLabyrinthPath(4.8, 13 + effectiveBrooding * 0.16, phase),
    [effectiveBrooding, phase],
  )
  const pathOuter = useMemo(
    () => buildLabyrinthPath(5.5, 11 + loopIntensity * 0.12, phase + 1.1),
    [loopIntensity, phase],
  )

  const probeAngle = elapsed * (0.00024 + loopIntensity / 560000)
  const probeRadius = 158 + Math.sin(probeAngle * 3.5) * (20 + loopIntensity * 0.08)
  const probeX = 360 + probeRadius * Math.cos(probeAngle)
  const probeY = 360 + (probeRadius - 22) * Math.sin(probeAngle * 1.04)

  const trail = Array.from({ length: 8 }, (_, index) => {
    const back = (index + 1) * 0.52
    const angle = probeAngle - back
    const radius = 158 + Math.sin(angle * 3.5) * (20 + loopIntensity * 0.08)
    return {
      x: 360 + radius * Math.cos(angle),
      y: 360 + (radius - 22) * Math.sin(angle * 1.04),
      opacity: 0.35 - index * 0.04,
      size: 7 - index * 0.65,
    }
  })

  function applyIntervention(intervention: Intervention) {
    setSelectedInterventionId(intervention.id)
    setLoopIntensity((value) => clamp(value + (intervention.effects.loopIntensity ?? 0)))
    setBrooding((value) => clamp(value + (intervention.effects.brooding ?? 0)))
    setFusion((value) => clamp(value + (intervention.effects.fusion ?? 0)))
    setDistance((value) => clamp(value + (intervention.effects.distance ?? 0)))
    setEmotion((value) => clamp(value + (intervention.effects.emotion ?? 0)))
    setAction((value) => clamp(value + (intervention.effects.action ?? 0)))
  }

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <p className={styles.kicker}>LABORATORIO DE BUCLES MENTALES</p>
        <h1 className={styles.title}>El Laberinto Ruminante</h1>
        <p className={styles.subtitle}>
          Escribe el pensamiento que gira sin parar, mueve variables en vivo y cambia de perspectiva
          para salir del circuito.
        </p>
      </header>

      <section className={styles.layout}>
        <aside className={styles.controlPanel}>
          <h2 className={styles.panelTitle}>Entrada del bucle</h2>
          <label className={styles.fieldLabel}>
            Pensamiento que se repite
            <textarea
              className={styles.thoughtInput}
              value={thought}
              onChange={(event) => setThought(event.target.value)}
              placeholder="Ejemplo: y si no soy suficiente para esto"
              rows={3}
            />
          </label>

          <div className={styles.sliderStack}>
            <SliderField
              label="Intensidad del loop"
              value={loopIntensity}
              lowLabel="suave"
              highLabel="absorbente"
              onChange={setLoopIntensity}
            />
            <SliderField
              label="Brooding (rumiar)"
              value={brooding}
              lowLabel="concreto"
              highLabel="abstracto"
              onChange={setBrooding}
            />
            <SliderField
              label="Fusion con el pensamiento"
              value={fusion}
              lowLabel="es solo una idea"
              highLabel="se siente verdad total"
              onChange={setFusion}
            />
            <SliderField
              label="Distancia observadora"
              value={distance}
              lowLabel="dentro del pasillo"
              highLabel="mirando desde fuera"
              onChange={setDistance}
            />
            <SliderField
              label="Carga emocional"
              value={emotion}
              lowLabel="estable"
              highLabel="reactiva"
              onChange={setEmotion}
            />
            <SliderField
              label="Accion valiosa"
              value={action}
              lowLabel="parado"
              highLabel="en movimiento"
              onChange={setAction}
            />
          </div>

          <div className={styles.interventions}>
            <h3 className={styles.miniTitle}>Activar microintervencion</h3>
            <div className={styles.chipRow}>
              {INTERVENTIONS.map((intervention) => (
                <button
                  key={intervention.id}
                  type="button"
                  className={`${styles.chip} ${
                    selectedInterventionId === intervention.id ? styles.chipActive : ''
                  }`}
                  onClick={() => applyIntervention(intervention)}
                >
                  {intervention.label}
                </button>
              ))}
            </div>
            <p className={styles.helperText}>
              {selectedInterventionId
                ? INTERVENTIONS.find((entry) => entry.id === selectedInterventionId)?.helper
                : 'Selecciona una para modificar el estado del laberinto en tiempo real.'}
            </p>
          </div>

          <label className={styles.fieldLabel}>
            Paso concreto de 2 minutos
            <input
              className={styles.microInput}
              type="text"
              value={microAction}
              onChange={(event) => setMicroAction(event.target.value)}
              placeholder="Ejemplo: enviar un mensaje corto"
            />
          </label>
        </aside>

        <section className={styles.visualPanel} aria-label="Visual principal del laberinto">
          <div className={styles.visualTop}>
            <div className={styles.badges}>
              <span className={styles.badge}>Estado: {profileLabel}</span>
              <span className={styles.badge}>Palabras activas: {words.length}</span>
            </div>
            <button
              type="button"
              className={styles.zoomButton}
              onClick={() => setZoomedOut((value) => !value)}
            >
              {zoomedOut ? 'Volver al pasillo' : 'Mirar desde arriba'}
            </button>
          </div>

          <div className={`${styles.canvasFrame} ${zoomedOut ? styles.zoomedOut : ''}`}>
            <svg className={styles.svg} viewBox="0 0 720 720" role="img" aria-label="Laberinto animado">
              <defs>
                <radialGradient id="bgGlow" cx="50%" cy="50%" r="62%">
                  <stop offset="0%" stopColor="rgba(35, 156, 255, 0.22)" />
                  <stop offset="55%" stopColor="rgba(32, 51, 112, 0.12)" />
                  <stop offset="100%" stopColor="rgba(7, 10, 25, 0)" />
                </radialGradient>
                <linearGradient id="mazeStroke" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#93dbff" />
                  <stop offset="65%" stopColor="#62c2ff" />
                  <stop offset="100%" stopColor="#3f89f5" />
                </linearGradient>
              </defs>

              <rect x={0} y={0} width={720} height={720} fill="url(#bgGlow)" />

              <g transform={`translate(360 360) scale(${zoomedOut ? 0.57 : 1}) translate(-360 -360)`}>
                <path d={pathOuter} stroke="rgba(87, 157, 255, 0.38)" strokeWidth={2} fill="none" />
                <path d={pathMain} stroke="url(#mazeStroke)" strokeWidth={3.2} fill="none" />
                <circle cx={360} cy={360} r={42} fill="rgba(144, 205, 255, 0.08)" />

                {trail.map((dot, index) => (
                  <circle
                    key={`trail-${index}`}
                    cx={dot.x}
                    cy={dot.y}
                    r={dot.size}
                    fill={`rgba(153, 216, 255, ${dot.opacity})`}
                  />
                ))}
                <circle cx={probeX} cy={probeY} r={10} fill="#d9f5ff" />
              </g>

              {zoomedOut && (
                <>
                  <circle
                    cx={360}
                    cy={360}
                    r={300}
                    fill="none"
                    stroke="rgba(154, 230, 210, 0.42)"
                    strokeDasharray="9 14"
                    strokeWidth={2}
                  />
                  <path
                    d="M 512 205 C 598 190, 648 128, 680 72"
                    fill="none"
                    stroke="rgba(178, 249, 206, 0.75)"
                    strokeWidth={3}
                    strokeLinecap="round"
                  />
                </>
              )}

              {words.map((word, index) => {
                const speed = zoomedOut ? 0.00008 : 0.00013
                const angle = elapsed * speed * (1 + (index % 4) * 0.17) + index * 0.78
                const radius = 214 + (index % 5) * 28 + effectiveBrooding * 0.1
                const x = 360 + radius * Math.cos(angle)
                const y = 360 + radius * Math.sin(angle * 1.06)
                return (
                  <text
                    key={`${word}-${index}`}
                    x={x}
                    y={y}
                    className={styles.orbitWord}
                    style={{ opacity: 0.35 + fusion / 300 }}
                  >
                    {word}
                  </text>
                )
              })}
            </svg>
          </div>

          <p className={styles.caption}>
            {zoomedOut
              ? 'Desde arriba, el loop sigue ahi, pero deja de ocupar toda tu pantalla.'
              : 'Dentro del pasillo, todo parece urgente y circular.'}
          </p>
        </section>

        <aside className={styles.insightPanel}>
          <h2 className={styles.panelTitle}>Lectura instantanea</h2>
          <div className={styles.metricList}>
            <div className={styles.metricRow}>
              <div className={styles.metricHeader}>
                <span>Atrapamiento</span>
                <strong>{loopGrip}</strong>
              </div>
              <div className={styles.meterTrack}>
                <div
                  className={`${styles.meterFill} ${meterTone(loopGrip)}`}
                  style={{ width: `${loopGrip}%` }}
                />
              </div>
            </div>
            <div className={styles.metricRow}>
              <div className={styles.metricHeader}>
                <span>Distancia observadora</span>
                <strong>{observerDistance}</strong>
              </div>
              <div className={styles.meterTrack}>
                <div
                  className={`${styles.meterFill} ${meterTone(observerDistance, true)}`}
                  style={{ width: `${observerDistance}%` }}
                />
              </div>
            </div>
            <div className={styles.metricRow}>
              <div className={styles.metricHeader}>
                <span>Espacio libre</span>
                <strong>{spaceFree}</strong>
              </div>
              <div className={styles.meterTrack}>
                <div
                  className={`${styles.meterFill} ${meterTone(spaceFree, true)}`}
                  style={{ width: `${spaceFree}%` }}
                />
              </div>
            </div>
            <div className={styles.metricRow}>
              <div className={styles.metricHeader}>
                <span>Impulso de salida</span>
                <strong>{exitDrive}</strong>
              </div>
              <div className={styles.meterTrack}>
                <div
                  className={`${styles.meterFill} ${meterTone(exitDrive, true)}`}
                  style={{ width: `${exitDrive}%` }}
                />
              </div>
            </div>
          </div>

          <article className={styles.profileCard}>
            <h3>{profileLabel}</h3>
            <p>{profileText}</p>
          </article>

          <article className={styles.suggestionCard}>
            <h3>Siguiente microdecision</h3>
            <p>{suggestionFor(loopGrip, spaceFree, exitDrive)}</p>
          </article>
        </aside>
      </section>
    </main>
  )
}
