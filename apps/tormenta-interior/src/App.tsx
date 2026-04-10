import { useEffect, useMemo, useState } from 'react'
import styles from './App.module.css'

function clamp(value: number, min = 0, max = 100): number {
  return Math.min(max, Math.max(min, Math.round(value)))
}

function meterTone(value: number, reverse = false): string {
  if (reverse) {
    if (value >= 68) return styles.good
    if (value >= 40) return styles.mid
    return styles.hot
  }
  if (value >= 68) return styles.hot
  if (value >= 40) return styles.mid
  return styles.good
}

interface SliderFieldProps {
  label: string
  value: number
  low: string
  high: string
  onChange: (value: number) => void
}

function SliderField({ label, value, low, high, onChange }: SliderFieldProps) {
  return (
    <label className={styles.sliderField}>
      <div className={styles.sliderHead}>
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
      <input
        type="range"
        min={0}
        max={100}
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
      />
      <div className={styles.sliderLabels}>
        <span>{low}</span>
        <span>{high}</span>
      </div>
    </label>
  )
}

export default function App() {
  const [thoughtStorm, setThoughtStorm] = useState(68)
  const [bodyAlarm, setBodyAlarm] = useState(62)
  const [emotionWind, setEmotionWind] = useState(64)
  const [avoidance, setAvoidance] = useState(55)
  const [breathRegulation, setBreathRegulation] = useState(34)
  const [grounding, setGrounding] = useState(31)
  const [zoomedOut, setZoomedOut] = useState(false)
  const [stormLabel, setStormLabel] = useState('Nudo en el pecho, mente acelerada y necesidad de escapar.')
  const [elapsed, setElapsed] = useState(0)

  useEffect(() => {
    let frame = 0
    const start = performance.now()
    const loop = (now: number) => {
      setElapsed(now - start)
      frame = window.requestAnimationFrame(loop)
    }
    frame = window.requestAnimationFrame(loop)
    return () => window.cancelAnimationFrame(frame)
  }, [])

  const effectiveBreath = clamp(breathRegulation + (zoomedOut ? 10 : 0))
  const effectiveGrounding = clamp(grounding + (zoomedOut ? 13 : 0))
  const effectiveAvoidance = clamp(avoidance - (zoomedOut ? 12 : 0))

  const stormLoad = clamp(
    thoughtStorm * 0.26 +
      bodyAlarm * 0.24 +
      emotionWind * 0.22 +
      effectiveAvoidance * 0.18 -
      effectiveBreath * 0.12 -
      effectiveGrounding * 0.12,
  )

  const regulation = clamp(
    effectiveBreath * 0.42 +
      effectiveGrounding * 0.36 +
      (100 - effectiveAvoidance) * 0.12 +
      (zoomedOut ? 10 : 0),
  )

  const skySpace = clamp(
    regulation * 0.45 +
      (100 - stormLoad) * 0.33 +
      (100 - thoughtStorm) * 0.11 +
      (zoomedOut ? 15 : 0),
  )

  const actionReadiness = clamp(
    regulation * 0.46 +
      skySpace * 0.32 +
      (100 - emotionWind) * 0.12 +
      (100 - effectiveAvoidance) * 0.1,
  )

  const profile =
    stormLoad >= 72 ? 'Tormenta intensa' : stormLoad >= 48 ? 'Tormenta activa' : 'Lluvia manejable'

  const profileCopy =
    stormLoad >= 72
      ? 'Ahora mismo la tormenta ocupa casi todo. Prioridad: estabilizar cuerpo y aire, no resolver toda la vida.'
      : stormLoad >= 48
        ? 'Hay carga emocional alta, pero ya hay margen para regular y tomar microacciones.'
        : 'La tormenta sigue presente, pero no domina. Puedes sostenerla con mas perspectiva.'

  const cloudDensity = 28 + stormLoad * 0.36
  const rainStrength = 30 + stormLoad * 0.7
  const windShift = Math.sin(elapsed * 0.0015) * (6 + emotionWind * 0.06)
  const cloudScale = zoomedOut ? 0.62 : 1

  const lightningOpacity = clamp(stormLoad * 0.9 + bodyAlarm * 0.3) / 100
  const lightningDrift = Math.sin(elapsed * 0.0042) * 18

  const raindrops = useMemo(
    () =>
      Array.from({ length: 90 }, (_, index) => {
        const lane = (index * 13) % 100
        const speed = 0.7 + ((index * 17) % 10) * 0.12 + rainStrength * 0.0035
        const y = ((elapsed * speed * 0.08 + index * 14) % 150) - 25
        const length = 6 + (index % 5) + rainStrength * 0.03
        return { lane, y, length }
      }),
    [elapsed, rainStrength],
  )

  function applyBreath() {
    setBreathRegulation((value) => clamp(value + 16))
    setBodyAlarm((value) => clamp(value - 12))
    setEmotionWind((value) => clamp(value - 8))
  }

  function applyGrounding() {
    setGrounding((value) => clamp(value + 15))
    setThoughtStorm((value) => clamp(value - 10))
    setAvoidance((value) => clamp(value - 9))
  }

  function applyAvoidanceDrop() {
    setAvoidance((value) => clamp(value - 14))
    setThoughtStorm((value) => clamp(value - 6))
    setEmotionWind((value) => clamp(value - 6))
  }

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <p className={styles.kicker}>LABORATORIO DE REGULACION EMOCIONAL</p>
        <h1 className={styles.title}>La Tormenta Interior</h1>
        <p className={styles.subtitle}>
          Mapea tu tormenta en tiempo real. Cuando cambias respiracion, anclaje y perspectiva, cambia
          el cielo.
        </p>
      </header>

      <section className={styles.layout}>
        <aside className={styles.panel}>
          <h2 className={styles.panelTitle}>Variables de tormenta</h2>
          <label className={styles.field}>
            Etiqueta de la tormenta
            <textarea
              className={styles.textarea}
              rows={3}
              value={stormLabel}
              onChange={(event) => setStormLabel(event.target.value)}
            />
          </label>

          <SliderField
            label="Pensamientos intrusivos"
            value={thoughtStorm}
            low="claros"
            high="en cascada"
            onChange={setThoughtStorm}
          />
          <SliderField
            label="Alarma corporal"
            value={bodyAlarm}
            low="estable"
            high="hiperactivada"
            onChange={setBodyAlarm}
          />
          <SliderField
            label="Viento emocional"
            value={emotionWind}
            low="calmo"
            high="desbordado"
            onChange={setEmotionWind}
          />
          <SliderField
            label="Evitacion"
            value={avoidance}
            low="presente"
            high="escapar ya"
            onChange={setAvoidance}
          />
          <SliderField
            label="Respiracion reguladora"
            value={breathRegulation}
            low="cortada"
            high="profunda"
            onChange={setBreathRegulation}
          />
          <SliderField
            label="Anclaje al presente"
            value={grounding}
            low="disperso"
            high="aqui-ahora"
            onChange={setGrounding}
          />

          <div className={styles.quickRow}>
            <button type="button" className={styles.quickButton} onClick={applyBreath}>
              Respirar 60s
            </button>
            <button type="button" className={styles.quickButton} onClick={applyGrounding}>
              Anclar 5-4-3-2-1
            </button>
            <button type="button" className={styles.quickButton} onClick={applyAvoidanceDrop}>
              Soltar evitacion
            </button>
          </div>
        </aside>

        <section className={styles.scenePanel}>
          <div className={styles.sceneHead}>
            <div className={styles.badges}>
              <span className={styles.badge}>Perfil: {profile}</span>
              <span className={styles.badge}>Carga: {stormLoad}</span>
            </div>
            <button type="button" className={styles.zoomButton} onClick={() => setZoomedOut((v) => !v)}>
              {zoomedOut ? 'Volver a la nube' : 'Mirar cielo completo'}
            </button>
          </div>

          <div className={`${styles.skyFrame} ${zoomedOut ? styles.zoomed : ''}`}>
            <svg className={styles.skySvg} viewBox="0 0 900 560" role="img" aria-label="Escena de tormenta">
              <defs>
                <radialGradient id="skyGlow" cx="50%" cy="46%" r="60%">
                  <stop offset="0%" stopColor="rgba(85, 132, 219, 0.25)" />
                  <stop offset="100%" stopColor="rgba(11, 21, 40, 0)" />
                </radialGradient>
              </defs>

              <rect x={0} y={0} width={900} height={560} fill="url(#skyGlow)" />

              <g transform={`translate(450 280) scale(${cloudScale}) translate(-450 -280)`}>
                <ellipse
                  cx={430 + windShift}
                  cy={250}
                  rx={cloudDensity + 90}
                  ry={cloudDensity * 0.65}
                  fill="rgba(117, 144, 198, 0.36)"
                />
                <ellipse
                  cx={520 + windShift * 0.7}
                  cy={230}
                  rx={cloudDensity + 70}
                  ry={cloudDensity * 0.62}
                  fill="rgba(95, 120, 176, 0.42)"
                />
                <ellipse
                  cx={375 + windShift * 0.6}
                  cy={222}
                  rx={cloudDensity + 62}
                  ry={cloudDensity * 0.55}
                  fill="rgba(73, 95, 146, 0.44)"
                />
              </g>

              {raindrops.map((drop, index) => (
                <line
                  key={`drop-${index}`}
                  x1={drop.lane * 9}
                  y1={drop.y * 3}
                  x2={drop.lane * 9 + 3}
                  y2={drop.y * 3 + drop.length}
                  stroke={`rgba(141, 210, 255, ${0.18 + rainStrength / 500})`}
                  strokeWidth={1.5}
                />
              ))}

              <path
                d={`M 470 206 L ${495 + lightningDrift} 274 L ${468 + lightningDrift * 0.7} 274 L ${
                  526 + lightningDrift
                } 370 L ${500 + lightningDrift * 0.6} 302 L ${526 + lightningDrift} 302`}
                fill="none"
                stroke={`rgba(255, 247, 181, ${lightningOpacity})`}
                strokeWidth={3}
                strokeLinecap="round"
                strokeLinejoin="round"
              />

              {zoomedOut && (
                <>
                  <circle
                    cx={450}
                    cy={280}
                    r={220}
                    fill="none"
                    stroke="rgba(166, 239, 217, 0.55)"
                    strokeDasharray="8 14"
                    strokeWidth={2}
                  />
                  <text x={642} y={112} className={styles.skyText}>
                    Hay tormenta, y tambien cielo.
                  </text>
                </>
              )}
            </svg>
          </div>

          <p className={styles.caption}>
            {zoomedOut
              ? 'Al ampliar perspectiva, la tormenta sigue, pero deja de ser todo el paisaje.'
              : stormLabel}
          </p>
        </section>

        <aside className={styles.panel}>
          <h2 className={styles.panelTitle}>Lectura en vivo</h2>
          <div className={styles.metric}>
            <div className={styles.metricTop}>
              <span>Carga de tormenta</span>
              <strong>{stormLoad}</strong>
            </div>
            <div className={styles.track}>
              <div className={`${styles.fill} ${meterTone(stormLoad)}`} style={{ width: `${stormLoad}%` }} />
            </div>
          </div>

          <div className={styles.metric}>
            <div className={styles.metricTop}>
              <span>Capacidad de regulacion</span>
              <strong>{regulation}</strong>
            </div>
            <div className={styles.track}>
              <div
                className={`${styles.fill} ${meterTone(regulation, true)}`}
                style={{ width: `${regulation}%` }}
              />
            </div>
          </div>

          <div className={styles.metric}>
            <div className={styles.metricTop}>
              <span>Espacio de cielo</span>
              <strong>{skySpace}</strong>
            </div>
            <div className={styles.track}>
              <div className={`${styles.fill} ${meterTone(skySpace, true)}`} style={{ width: `${skySpace}%` }} />
            </div>
          </div>

          <div className={styles.metric}>
            <div className={styles.metricTop}>
              <span>Listo para accion</span>
              <strong>{actionReadiness}</strong>
            </div>
            <div className={styles.track}>
              <div
                className={`${styles.fill} ${meterTone(actionReadiness, true)}`}
                style={{ width: `${actionReadiness}%` }}
              />
            </div>
          </div>

          <article className={styles.insightCard}>
            <h3>{profile}</h3>
            <p>{profileCopy}</p>
          </article>
        </aside>
      </section>
    </main>
  )
}
