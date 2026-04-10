import { useEffect, useMemo, useRef, useState } from 'react'
import styles from './App.module.css'

const NEGATIVE_WORDS = [
  'nunca',
  'siempre',
  'egoista',
  'culpa',
  'fatal',
  'desastre',
  'inutil',
  'pasas',
  'ignoras',
  'da igual',
]

const NEED_OPTIONS = ['respeto', 'claridad', 'calma', 'cooperacion', 'autonomia', 'cercania']

type BridgeKind = 'observation' | 'feeling' | 'need' | 'request' | 'shared'
type CrossingState = 'idle' | 'crossing' | 'success' | 'fall'

interface BridgeBlock {
  id: string
  label: string
  kind: BridgeKind
  strength: number
}

function clamp(value: number, min = 0, max = 100): number {
  return Math.min(max, Math.max(min, Math.round(value)))
}

function splitJudgments(text: string): string[] {
  const chunks = text
    .split(/[.!?;,]/)
    .map((fragment) => fragment.trim())
    .filter(Boolean)

  if (chunks.length > 0) {
    return chunks.slice(0, 6)
  }

  const words = text.split(/\s+/).filter(Boolean)
  const grouped: string[] = []
  for (let index = 0; index < words.length; index += 4) {
    grouped.push(words.slice(index, index + 4).join(' '))
  }
  return grouped.slice(0, 6)
}

function judgmentWeight(fragment: string): number {
  const lower = fragment.toLowerCase()
  const explicitHits = NEGATIVE_WORDS.reduce(
    (acc, word) => acc + (lower.includes(word) ? 1 : 0),
    0,
  )
  const exclamationBoost = (fragment.match(/!/g) ?? []).length * 0.5
  return clamp(explicitHits * 22 + exclamationBoost * 10 + Math.min(fragment.length * 0.3, 20))
}

function requestSpecificity(requestText: string): number {
  const words = requestText.trim().split(/\s+/).filter(Boolean)
  if (words.length < 4) return 10
  const hasActionVerb = /(podrias|podemos|acordar|hacer|hablar|avisar|enviar|reservar|quiero|te pido)/i.test(
    requestText,
  )
  const hasTimeAnchor = /(hoy|manana|esta semana|antes de|a las|cuando)/i.test(requestText)
  const lengthScore = words.length >= 5 && words.length <= 18 ? 35 : 18
  return clamp((hasActionVerb ? 35 : 12) + (hasTimeAnchor ? 30 : 12) + lengthScore)
}

function fieldTone(value: number, reverse = false): string {
  if (reverse) {
    if (value >= 70) return styles.good
    if (value >= 40) return styles.medium
    return styles.risky
  }
  if (value >= 70) return styles.risky
  if (value >= 40) return styles.medium
  return styles.good
}

export default function App() {
  const [rawMessage, setRawMessage] = useState(
    'Nunca me escuchas, siempre estas con el movil y te da igual lo que digo.',
  )
  const [observation, setObservation] = useState('')
  const [feeling, setFeeling] = useState('')
  const [need, setNeed] = useState('')
  const [request, setRequest] = useState('')
  const [listening, setListening] = useState(46)
  const [pressure, setPressure] = useState(58)
  const [selectedNeeds, setSelectedNeeds] = useState<string[]>([])
  const [elapsed, setElapsed] = useState(0)
  const [crossingState, setCrossingState] = useState<CrossingState>('idle')
  const [avatarProgress, setAvatarProgress] = useState(12)
  const [crossCount, setCrossCount] = useState(0)
  const timersRef = useRef<number[]>([])

  useEffect(() => {
    let frame = 0
    const started = performance.now()

    const paint = (now: number) => {
      setElapsed(now - started)
      frame = window.requestAnimationFrame(paint)
    }

    frame = window.requestAnimationFrame(paint)
    return () => {
      window.cancelAnimationFrame(frame)
      timersRef.current.forEach((timerId) => window.clearTimeout(timerId))
    }
  }, [])

  const judgmentFragments = useMemo(() => splitJudgments(rawMessage), [rawMessage])
  const judgmentHeatBase = useMemo(() => {
    if (judgmentFragments.length === 0) return 0
    const average =
      judgmentFragments.reduce((sum, fragment) => sum + judgmentWeight(fragment), 0) /
      judgmentFragments.length
    return clamp(average)
  }, [judgmentFragments])

  const completion =
    [observation, feeling, need, request].filter((value) => value.trim().length >= 3).length / 4
  const completionScore = clamp(completion * 100)
  const specificity = requestSpecificity(request)
  const sharedNeedsScore = clamp((selectedNeeds.length / 3) * 100)
  const judgmentHeat = clamp(judgmentHeatBase * 0.6 + pressure * 0.4)

  const bridgeStability = clamp(
    completionScore * 0.33 +
      listening * 0.24 +
      (100 - pressure) * 0.16 +
      sharedNeedsScore * 0.15 +
      specificity * 0.12 -
      judgmentHeat * 0.2,
  )
  const connectionPotential = clamp(
    bridgeStability * 0.54 +
      listening * 0.18 +
      sharedNeedsScore * 0.18 +
      (100 - judgmentHeat) * 0.1,
  )
  const ruptureRisk = clamp(100 - bridgeStability + judgmentHeat * 0.25)
  const clarityScore = clamp(completionScore * 0.6 + specificity * 0.4)

  const bridgeBlocks = useMemo<BridgeBlock[]>(() => {
    const blocks: BridgeBlock[] = []
    if (observation.trim()) {
      blocks.push({
        id: 'observation',
        label: observation,
        kind: 'observation',
        strength: clamp(60 + observation.length * 0.6),
      })
    }
    if (feeling.trim()) {
      blocks.push({
        id: 'feeling',
        label: feeling,
        kind: 'feeling',
        strength: clamp(52 + feeling.length * 0.8),
      })
    }
    if (need.trim()) {
      blocks.push({
        id: 'need',
        label: need,
        kind: 'need',
        strength: clamp(56 + need.length * 0.7),
      })
    }
    if (request.trim()) {
      blocks.push({
        id: 'request',
        label: request,
        kind: 'request',
        strength: clamp(50 + specificity * 0.5),
      })
    }

    selectedNeeds.slice(0, 2).forEach((sharedNeed) => {
      blocks.push({
        id: `shared-${sharedNeed}`,
        label: `Necesidad comun: ${sharedNeed}`,
        kind: 'shared',
        strength: 68,
      })
    })

    return blocks.slice(0, 6)
  }, [feeling, need, observation, request, selectedNeeds, specificity])

  const canCross = bridgeStability >= 58 && request.trim().length >= 8

  function toggleNeed(targetNeed: string) {
    setSelectedNeeds((current) =>
      current.includes(targetNeed)
        ? current.filter((entry) => entry !== targetNeed)
        : [...current, targetNeed].slice(0, 3),
    )
  }

  function applyTemplate() {
    const shortObservation = judgmentFragments[0]
      ? `Cuando paso esto: "${judgmentFragments[0]}".`
      : 'Cuando paso esto en la conversacion.'
    setObservation(shortObservation)
    setFeeling('Me senti frustrado y desconectado.')
    setNeed('Necesito presencia, coordinacion y respeto.')
    setRequest('Podemos hablar 15 minutos hoy sin movil y acordar una forma de avisarnos?')
    setPressure((value) => clamp(value - 15))
    setListening((value) => clamp(value + 12))
    setSelectedNeeds((current) => (current.length > 0 ? current : ['respeto', 'claridad']))
  }

  function addSharedNeed() {
    const freeNeed = NEED_OPTIONS.find((entry) => !selectedNeeds.includes(entry))
    if (freeNeed) {
      setSelectedNeeds((current) => [...current, freeNeed].slice(0, 3))
    }
  }

  function resetCrossing() {
    timersRef.current.forEach((timerId) => window.clearTimeout(timerId))
    timersRef.current = []
    setCrossingState('idle')
    setAvatarProgress(12)
  }

  function tryCross() {
    resetCrossing()
    setCrossCount((count) => count + 1)
    setCrossingState('crossing')
    setAvatarProgress(16)

    timersRef.current.push(
      window.setTimeout(() => setAvatarProgress(canCross ? 88 : 49), 120),
      window.setTimeout(() => setCrossingState(canCross ? 'success' : 'fall'), 1450),
    )
  }

  const stateText =
    crossingState === 'success'
      ? 'Cruce estable: lenguaje con observacion, emocion, necesidad y peticion concreta.'
      : crossingState === 'fall'
        ? 'El puente no aguanto: hay demasiada presion o poca concrecion en la peticion.'
        : 'Pulsa "Probar cruce" para ver si el lenguaje sostiene conexion.'

  const pulse = Math.sin(elapsed * 0.0018) * 6

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <p className={styles.kicker}>LABORATORIO DE LENGUAJE RELACIONAL</p>
        <h1 className={styles.title}>El Puente de las Palabras</h1>
        <p className={styles.subtitle}>
          Convierte juicio en observacion, necesidad y peticion concreta. Lo veras en tiempo real:
          el puente se sostiene o se rompe.
        </p>
      </header>

      <section className={styles.layout}>
        <aside className={styles.panel}>
          <h2 className={styles.panelTitle}>Materia prima</h2>
          <label className={styles.field}>
            Frase de conflicto
            <textarea
              className={styles.textarea}
              rows={3}
              value={rawMessage}
              onChange={(event) => setRawMessage(event.target.value)}
            />
          </label>

          <div className={styles.redFragments}>
            {judgmentFragments.map((fragment, index) => (
              <span key={`${fragment}-${index}`} className={styles.redChip}>
                {fragment}
              </span>
            ))}
          </div>

          <div className={styles.quickRow}>
            <button type="button" className={styles.quickButton} onClick={applyTemplate}>
              Plantilla OSNP
            </button>
            <button
              type="button"
              className={styles.quickButton}
              onClick={() => setPressure((value) => clamp(value - 12))}
            >
              Bajar presion
            </button>
            <button
              type="button"
              className={styles.quickButton}
              onClick={() => setListening((value) => clamp(value + 12))}
            >
              Subir escucha
            </button>
          </div>

          <h3 className={styles.miniTitle}>Necesidades compartidas</h3>
          <div className={styles.needChips}>
            {NEED_OPTIONS.map((option) => (
              <button
                key={option}
                type="button"
                className={`${styles.needChip} ${selectedNeeds.includes(option) ? styles.needChipOn : ''}`}
                onClick={() => toggleNeed(option)}
              >
                {option}
              </button>
            ))}
          </div>
          <button type="button" className={styles.linkLike} onClick={addSharedNeed}>
            Anadir necesidad comun
          </button>

          <label className={styles.sliderField}>
            Escucha activa: <strong>{listening}</strong>
            <input
              type="range"
              min={0}
              max={100}
              value={listening}
              onChange={(event) => setListening(Number(event.target.value))}
            />
          </label>

          <label className={styles.sliderField}>
            Tono de presion: <strong>{pressure}</strong>
            <input
              type="range"
              min={0}
              max={100}
              value={pressure}
              onChange={(event) => setPressure(Number(event.target.value))}
            />
          </label>
        </aside>

        <section className={styles.bridgePanel}>
          <div className={styles.bridgeHeader}>
            <div>
              <h2 className={styles.panelTitle}>Escena central</h2>
              <p className={styles.bridgeHint}>Intento de cruce #{crossCount}</p>
            </div>
            <div className={styles.bridgeActions}>
              <button type="button" className={styles.cta} onClick={tryCross}>
                Probar cruce
              </button>
              <button type="button" className={styles.ghost} onClick={resetCrossing}>
                Reiniciar
              </button>
            </div>
          </div>

          <div className={styles.stage}>
            <div className={styles.water} />

            <div className={styles.leftIsland}>
              <span>Yo</span>
            </div>
            <div className={styles.rightIsland}>
              <span>La otra persona</span>
            </div>

            <div className={styles.bridgeDeck}>
              {bridgeBlocks.length === 0 && <p className={styles.emptyBridge}>El puente aun no tiene bloques.</p>}
              {bridgeBlocks.map((block, index) => {
                const left = 18 + (index * 64) / Math.max(bridgeBlocks.length - 1, 1)
                const sway = Math.sin(elapsed * 0.002 + index) * (0.8 + pulse * 0.02)
                return (
                  <div
                    key={block.id}
                    className={`${styles.bridgeBlock} ${styles[`kind${block.kind}`]}`}
                    style={{
                      left: `${left}%`,
                      transform: `translate(-50%, ${sway}px)`,
                      opacity: Math.max(0.45, block.strength / 100),
                    }}
                    title={block.label}
                  >
                    {block.label}
                  </div>
                )
              })}
            </div>

            <div className={styles.breakZone}>
              {judgmentFragments.slice(0, 4).map((fragment, index) => (
                <span
                  key={`${fragment}-shard-${index}`}
                  className={styles.shard}
                  style={{
                    left: `${14 + index * 16}%`,
                    bottom: `${6 + (index % 2) * 6}%`,
                    transform: `rotate(${index % 2 === 0 ? -8 : 8}deg)`,
                  }}
                >
                  {fragment}
                </span>
              ))}
            </div>

            <div
              className={`${styles.avatar} ${
                crossingState === 'success'
                  ? styles.avatarSuccess
                  : crossingState === 'fall'
                    ? styles.avatarFall
                    : ''
              }`}
              style={{
                left: `${avatarProgress}%`,
                top: `${crossingState === 'fall' ? 67 : 53}%`,
              }}
            />
          </div>

          <p className={styles.stateText}>{stateText}</p>
        </section>

        <aside className={styles.panel}>
          <h2 className={styles.panelTitle}>Transformacion OSNP</h2>
          <label className={styles.field}>
            O - Observacion (sin juicio)
            <textarea
              className={styles.textarea}
              rows={2}
              value={observation}
              onChange={(event) => setObservation(event.target.value)}
              placeholder='Ejemplo: "Cuando hablabamos ayer miraste el movil varias veces."'
            />
          </label>
          <label className={styles.field}>
            S - Sentimiento
            <input
              className={styles.input}
              value={feeling}
              onChange={(event) => setFeeling(event.target.value)}
              placeholder="Ejemplo: me senti triste y frustrado"
            />
          </label>
          <label className={styles.field}>
            N - Necesidad
            <input
              className={styles.input}
              value={need}
              onChange={(event) => setNeed(event.target.value)}
              placeholder="Ejemplo: necesito atencion y coordinacion"
            />
          </label>
          <label className={styles.field}>
            P - Peticion concreta
            <textarea
              className={styles.textarea}
              rows={2}
              value={request}
              onChange={(event) => setRequest(event.target.value)}
              placeholder="Ejemplo: podemos hablar 15 minutos hoy sin interrupciones?"
            />
          </label>

          <div className={styles.metrics}>
            <div className={styles.metric}>
              <div className={styles.metricTop}>
                <span>Estabilidad del puente</span>
                <strong>{bridgeStability}</strong>
              </div>
              <div className={styles.track}>
                <div
                  className={`${styles.fill} ${fieldTone(bridgeStability, true)}`}
                  style={{ width: `${bridgeStability}%` }}
                />
              </div>
            </div>
            <div className={styles.metric}>
              <div className={styles.metricTop}>
                <span>Potencial de conexion</span>
                <strong>{connectionPotential}</strong>
              </div>
              <div className={styles.track}>
                <div
                  className={`${styles.fill} ${fieldTone(connectionPotential, true)}`}
                  style={{ width: `${connectionPotential}%` }}
                />
              </div>
            </div>
            <div className={styles.metric}>
              <div className={styles.metricTop}>
                <span>Riesgo de ruptura</span>
                <strong>{ruptureRisk}</strong>
              </div>
              <div className={styles.track}>
                <div
                  className={`${styles.fill} ${fieldTone(ruptureRisk)}`}
                  style={{ width: `${ruptureRisk}%` }}
                />
              </div>
            </div>
            <div className={styles.metric}>
              <div className={styles.metricTop}>
                <span>Claridad de peticion</span>
                <strong>{clarityScore}</strong>
              </div>
              <div className={styles.track}>
                <div
                  className={`${styles.fill} ${fieldTone(clarityScore, true)}`}
                  style={{ width: `${clarityScore}%` }}
                />
              </div>
            </div>
          </div>

          <article className={styles.summaryCard}>
            <h3>Lectura rapida</h3>
            <p>
              {canCross
                ? 'Tu mensaje ya tiene estructura de puente: observa, siente, nombra necesidad y pide algo concreto.'
                : 'Aun domina el juicio o la peticion es difusa. Ajusta tono y concrecion antes de cruzar.'}
            </p>
          </article>
        </aside>
      </section>
    </main>
  )
}
