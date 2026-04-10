import { useEffect, useState } from 'react'
import styles from './App.module.css'

type EmotionPreset = {
  id: string
  label: string
  activation: number
  note: string
}

const EMOTIONS: EmotionPreset[] = [
  { id: 'panico', label: 'Panico', activation: 88, note: 'Hiperactivacion alta.' },
  { id: 'rabia', label: 'Rabia', activation: 78, note: 'Energia intensa y foco estrecho.' },
  { id: 'ansiedad', label: 'Ansiedad', activation: 72, note: 'Sistema de alarma sostenido.' },
  { id: 'tristeza', label: 'Tristeza', activation: 41, note: 'Borde bajo de la ventana.' },
  { id: 'numb', label: 'Entumecimiento', activation: 21, note: 'Hipoactivacion y desconexion.' },
]

function clamp(value: number, min = 0, max = 100): number {
  return Math.min(max, Math.max(min, Math.round(value)))
}

function tone(value: number, reverse = false): string {
  if (reverse) {
    if (value >= 68) return styles.good
    if (value >= 40) return styles.mid
    return styles.hot
  }
  if (value >= 68) return styles.hot
  if (value >= 40) return styles.mid
  return styles.good
}

function zoneFor(value: number): 'hyper' | 'window' | 'hypo' {
  if (value > 66) return 'hyper'
  if (value < 38) return 'hypo'
  return 'window'
}

interface DialProps {
  label: string
  value: number
  low: string
  high: string
  onChange: (next: number) => void
}

function Dial({ label, value, low, high, onChange }: DialProps) {
  return (
    <label className={styles.dial}>
      <div className={styles.dialHead}>
        <span>{label}</span>
        <strong>{value}</strong>
      </div>
      <input type="range" min={0} max={100} value={value} onChange={(event) => onChange(Number(event.target.value))} />
      <div className={styles.dialLabels}>
        <span>{low}</span>
        <span>{high}</span>
      </div>
    </label>
  )
}

export default function App() {
  const [selectedEmotion, setSelectedEmotion] = useState('ansiedad')
  const [activation, setActivation] = useState(72)
  const [breathing, setBreathing] = useState(28)
  const [movement, setMovement] = useState(26)
  const [connection, setConnection] = useState(22)
  const [labeling, setLabeling] = useState(26)
  const [acceptance, setAcceptance] = useState(24)
  const [actionCommitment, setActionCommitment] = useState('')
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

  const zone = zoneFor(activation)

  const downForce = breathing * 0.36 + labeling * 0.22 + acceptance * 0.26
  const upForce = movement * 0.34 + connection * 0.24 + acceptance * 0.14

  const adjustedActivation = clamp(
    activation +
      (zone === 'hyper' ? -downForce * 0.44 : 0) +
      (zone === 'hypo' ? upForce * 0.48 : 0) +
      (zone === 'window' ? (movement - breathing) * 0.08 : 0),
  )

  const adjustedZone = zoneFor(adjustedActivation)

  const regulationPower = clamp(
    breathing * 0.28 + movement * 0.24 + connection * 0.16 + labeling * 0.16 + acceptance * 0.16,
  )
  const windowFit = clamp(100 - Math.abs(adjustedActivation - 52) * 2)
  const stability = clamp(windowFit * 0.62 + regulationPower * 0.38)
  const dysregulation = clamp(100 - stability)
  const readiness = clamp(stability * 0.56 + (actionCommitment.trim().length >= 8 ? 14 : 0))

  const orbY = 15 + (adjustedActivation / 100) * 70
  const jitter = (dysregulation / 100) * 6
  const wobbleX = Math.sin(elapsed * 0.004) * jitter
  const wobbleY = Math.cos(elapsed * 0.003) * jitter * 0.8

  const statusText =
    adjustedZone === 'window'
      ? 'Zona de ventana: puedes sentir y pensar a la vez.'
      : adjustedZone === 'hyper'
        ? 'Aun en hiperactivacion: prioriza exhalacion larga y reducir urgencia.'
      : 'Aun en hipoactivacion: activa cuerpo y conexion para volver a presencia.'

  function chooseEmotion(emotionId: string) {
    setSelectedEmotion(emotionId)
    const preset = EMOTIONS.find((item) => item.id === emotionId)
    if (preset) setActivation(preset.activation)
  }

  function quickRegulate() {
    if (zone === 'hyper') {
      setBreathing((v) => clamp(v + 18))
      setLabeling((v) => clamp(v + 14))
      setAcceptance((v) => clamp(v + 12))
    } else if (zone === 'hypo') {
      setMovement((v) => clamp(v + 18))
      setConnection((v) => clamp(v + 16))
      setAcceptance((v) => clamp(v + 10))
    } else {
      setBreathing((v) => clamp(v + 8))
      setMovement((v) => clamp(v + 8))
      setLabeling((v) => clamp(v + 8))
    }
  }

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <p className={styles.kicker}>LABORATORIO DE VENTANA DE TOLERANCIA</p>
        <h1 className={styles.title}>Reloj de Arena Emocional</h1>
        <p className={styles.subtitle}>
          Mueve tu estado entre hiper e hipoactivacion hacia la ventana donde puedes sentir y pensar
          al mismo tiempo.
        </p>
      </header>

      <section className={styles.layout}>
        <aside className={styles.panel}>
          <h2 className={styles.panelTitle}>Estado inicial</h2>
          <div className={styles.emotionGrid}>
            {EMOTIONS.map((emotion) => (
              <button
                key={emotion.id}
                type="button"
                className={`${styles.emotionChip} ${selectedEmotion === emotion.id ? styles.emotionActive : ''}`}
                onClick={() => chooseEmotion(emotion.id)}
              >
                {emotion.label}
              </button>
            ))}
          </div>
          <p className={styles.note}>{EMOTIONS.find((item) => item.id === selectedEmotion)?.note}</p>

          <label className={styles.sliderField}>
            Activacion actual: <strong>{activation}</strong>
            <input type="range" min={0} max={100} value={activation} onChange={(event) => setActivation(Number(event.target.value))} />
          </label>

          <button type="button" className={styles.quickButton} onClick={quickRegulate}>
            Aplicar regulacion rapida
          </button>

          <Dial label="Respiracion" value={breathing} low="corta" high="larga" onChange={setBreathing} />
          <Dial label="Movimiento" value={movement} low="quieto" high="activo" onChange={setMovement} />
          <Dial label="Conexion social" value={connection} low="aislado" high="acompanado" onChange={setConnection} />
          <Dial label="Nombrar emocion" value={labeling} low="difusa" high="clara" onChange={setLabeling} />
          <Dial label="Aceptar emocion" value={acceptance} low="lucha" high="apertura" onChange={setAcceptance} />
        </aside>

        <section className={styles.scenePanel}>
          <div className={styles.sceneHead}>
            <span className={styles.badge}>Zona actual: {zone === 'hyper' ? 'Hiper' : zone === 'hypo' ? 'Hipo' : 'Ventana'}</span>
            <span className={styles.badge}>Zona ajustada: {adjustedZone === 'hyper' ? 'Hiper' : adjustedZone === 'hypo' ? 'Hipo' : 'Ventana'}</span>
          </div>

          <div className={styles.hourglass}>
            <div className={styles.topZone}>HIPERACTIVACION</div>
            <div className={styles.windowZone}>VENTANA</div>
            <div className={styles.bottomZone}>HIPOACTIVACION</div>
            <div className={styles.neck} />
            <div className={styles.sandTop} style={{ opacity: 0.24 + activation / 210 }} />
            <div className={styles.sandBottom} style={{ opacity: 0.24 + (100 - activation) / 200 }} />
            <div
              className={styles.orb}
              style={{
                top: `${orbY}%`,
                transform: `translate(calc(-50% + ${wobbleX}px), calc(-50% + ${wobbleY}px))`,
              }}
            />
          </div>

          <p className={styles.statusText}>{statusText}</p>
        </section>

        <aside className={styles.panel}>
          <h2 className={styles.panelTitle}>Lectura en vivo</h2>

          <div className={styles.metric}>
            <div className={styles.metricTop}>
              <span>Ajuste a ventana</span>
              <strong>{windowFit}</strong>
            </div>
            <div className={styles.track}>
              <div className={`${styles.fill} ${tone(windowFit, true)}`} style={{ width: `${windowFit}%` }} />
            </div>
          </div>

          <div className={styles.metric}>
            <div className={styles.metricTop}>
              <span>Potencia reguladora</span>
              <strong>{regulationPower}</strong>
            </div>
            <div className={styles.track}>
              <div className={`${styles.fill} ${tone(regulationPower, true)}`} style={{ width: `${regulationPower}%` }} />
            </div>
          </div>

          <div className={styles.metric}>
            <div className={styles.metricTop}>
              <span>Desregulacion</span>
              <strong>{dysregulation}</strong>
            </div>
            <div className={styles.track}>
              <div className={`${styles.fill} ${tone(dysregulation)}`} style={{ width: `${dysregulation}%` }} />
            </div>
          </div>

          <div className={styles.metric}>
            <div className={styles.metricTop}>
              <span>Preparacion de accion</span>
              <strong>{readiness}</strong>
            </div>
            <div className={styles.track}>
              <div className={`${styles.fill} ${tone(readiness, true)}`} style={{ width: `${readiness}%` }} />
            </div>
          </div>

          <label className={styles.field}>
            Microaccion de regulacion
            <input
              className={styles.input}
              value={actionCommitment}
              onChange={(event) => setActionCommitment(event.target.value)}
              placeholder="Ejemplo: caminar 8 minutos y llamar a alguien"
            />
          </label>
        </aside>
      </section>
    </main>
  )
}
