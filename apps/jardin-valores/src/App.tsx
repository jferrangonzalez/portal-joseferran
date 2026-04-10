import { useEffect, useMemo, useState } from 'react'
import { TENSIONS, VALUE_SEEDS } from './data/values'
import { byId, calcCoherence, calculatePriorities, createRounds, getTopValues, initWatering, labelOf } from './lib/game'
import type { PersistedState, Round } from './types'
import styles from './App.module.css'

const STORAGE_KEY = 'jardin-valores/v3'
const PICK_COUNT = 6
const WATER_BUDGET = 20

function loadState(): PersistedState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as PersistedState
    if (parsed.version !== 3) return null
    if (!Array.isArray(parsed.selectedIds)) return null
    return parsed
  } catch {
    return null
  }
}

function pairKey(left: string, right: string): string {
  return [left, right].sort().join('::')
}

function calcDistributionPercent(drops: number): number {
  return Math.round((drops / WATER_BUDGET) * 100)
}

export default function App() {
  const seedById = useMemo(() => byId(VALUE_SEEDS), [])
  const persisted = useMemo(() => loadState(), [])

  const [selectedIds, setSelectedIds] = useState<string[]>(persisted?.selectedIds ?? [])
  const [rounds, setRounds] = useState<Round[]>(persisted?.rounds ?? [])
  const [pruningAnswers, setPruningAnswers] = useState<number[]>(persisted?.pruningAnswers ?? [])
  const [watering, setWatering] = useState<Record<string, number>>(persisted?.watering ?? {})
  const [actionPlans, setActionPlans] = useState<Record<string, string>>(persisted?.actionPlans ?? {})

  const canConfigure = selectedIds.length === PICK_COUNT

  useEffect(() => {
    if (!canConfigure) return

    const nextRounds = createRounds(selectedIds, TENSIONS, 6)
    const changed =
      nextRounds.length !== rounds.length ||
      nextRounds.some((round, index) => pairKey(round.left, round.right) !== pairKey(rounds[index]?.left ?? '', rounds[index]?.right ?? ''))

    if (!changed) return

    const oldByPair = new Map<string, number>()
    rounds.forEach((round, index) => {
      oldByPair.set(pairKey(round.left, round.right), pruningAnswers[index] ?? 2)
    })

    const nextAnswers = nextRounds.map((round) => oldByPair.get(pairKey(round.left, round.right)) ?? 2)
    setRounds(nextRounds)
    setPruningAnswers(nextAnswers)

    const projectedPriorities = calculatePriorities(selectedIds, nextRounds, nextAnswers)
    setWatering((prev) => {
      const hasCompleteSet = selectedIds.every((id) => typeof prev[id] === 'number')
      return hasCompleteSet ? prev : initWatering(selectedIds, projectedPriorities)
    })
  }, [canConfigure, selectedIds, rounds, pruningAnswers])

  const priorities = useMemo(
    () => calculatePriorities(selectedIds, rounds, pruningAnswers),
    [selectedIds, rounds, pruningAnswers]
  )

  const topValues = useMemo(() => getTopValues(selectedIds, priorities, 3), [selectedIds, priorities])

  const usedWater = useMemo(
    () => selectedIds.reduce((acc, id) => acc + (watering[id] ?? 0), 0),
    [selectedIds, watering]
  )

  const waterRemaining = WATER_BUDGET - usedWater

  const globalCoherence = useMemo(() => {
    if (selectedIds.length === 0) return 0
    const sum = selectedIds.reduce((acc, id) => acc + calcCoherence(priorities[id] ?? 0, watering[id] ?? 0, WATER_BUDGET), 0)
    return Math.round((sum / selectedIds.length) * 100)
  }, [selectedIds, priorities, watering])

  useEffect(() => {
    const snapshot: PersistedState = {
      version: 3,
      selectedIds,
      rounds,
      pruningAnswers,
      watering,
      actionPlans,
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot))
  }, [selectedIds, rounds, pruningAnswers, watering, actionPlans])

  function toggleSeed(id: string) {
    setSelectedIds((prev) => {
      const exists = prev.includes(id)
      if (exists) return prev.filter((valueId) => valueId !== id)
      if (prev.length >= PICK_COUNT) return prev
      return [...prev, id]
    })
  }

  function setPruning(index: number, value: number) {
    setPruningAnswers((prev) => prev.map((score, i) => (i === index ? value : score)))
  }

  function setWaterValue(id: string, rawTarget: number) {
    setWatering((prev) => {
      const next: Record<string, number> = {}
      selectedIds.forEach((valueId) => {
        next[valueId] = prev[valueId] ?? 0
      })

      const current = next[id] ?? 0
      const target = Math.max(0, Math.min(WATER_BUDGET, Math.round(rawTarget)))
      if (target === current) return prev

      next[id] = target
      let total = selectedIds.reduce((acc, valueId) => acc + (next[valueId] ?? 0), 0)

      if (total > WATER_BUDGET) {
        let excess = total - WATER_BUDGET
        const donors = [...selectedIds]
          .filter((valueId) => valueId !== id && (next[valueId] ?? 0) > 0)
          .sort((a, b) => (next[b] ?? 0) - (next[a] ?? 0))

        for (const donorId of donors) {
          if (excess <= 0) break
          const donorCurrent = next[donorId] ?? 0
          const transfer = Math.min(donorCurrent, excess)
          next[donorId] = donorCurrent - transfer
          excess -= transfer
        }

        if (excess > 0) {
          next[id] = Math.max(0, (next[id] ?? 0) - excess)
        }
      }

      total = selectedIds.reduce((acc, valueId) => acc + (next[valueId] ?? 0), 0)
      if (total < 0) return prev

      return next
    })
  }

  function adjustWater(id: string, delta: number) {
    const current = watering[id] ?? 0
    setWaterValue(id, current + delta)
  }

  function smartWatering() {
    setWatering(initWatering(selectedIds, priorities))
  }

  function updateActionPlan(id: string, text: string) {
    setActionPlans((prev) => ({ ...prev, [id]: text }))
  }

  function restart() {
    localStorage.removeItem(STORAGE_KEY)
    setSelectedIds([])
    setRounds([])
    setPruningAnswers([])
    setWatering({})
    setActionPlans({})
  }

  const orphanValues = selectedIds.filter((id) => (priorities[id] ?? 0) >= 60 && calcDistributionPercent(watering[id] ?? 0) <= 20)
  const overWatered = selectedIds.filter((id) => (priorities[id] ?? 0) <= 35 && calcDistributionPercent(watering[id] ?? 0) >= 35)
  const bestAligned = [...selectedIds].sort(
    (a, b) =>
      calcCoherence(priorities[b] ?? 0, watering[b] ?? 0, WATER_BUDGET) -
      calcCoherence(priorities[a] ?? 0, watering[a] ?? 0, WATER_BUDGET)
  )[0]
  const rainIntensity = canConfigure ? usedWater / WATER_BUDGET : 0
  const raindropCount = canConfigure ? Math.max(18, Math.round(26 + rainIntensity * 68)) : 0

  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <p className={styles.kicker}>JARDIN DE LOS VALORES</p>
        <h1 className={styles.title}>Laboratorio vivo de coherencia personal</h1>
        <p className={styles.subtitle}>
          Sin pasos ni pantallas bloqueantes: toca controles y mira como cambia el jardin en tiempo real.
        </p>
      </header>

      <div className={styles.layout}>
        <aside className={styles.controls}>
          <section className={styles.panel}>
            <h2 className={styles.panelTitle}>Semillas</h2>
            <p className={styles.panelText}>
              Elige <strong>{PICK_COUNT}</strong> valores para activar el ecosistema. Seleccionados: {selectedIds.length}/{PICK_COUNT}
            </p>
            <div className={styles.seedGrid}>
              {VALUE_SEEDS.map((seed) => {
                const selected = selectedIds.includes(seed.id)
                return (
                  <button
                    key={seed.id}
                    type="button"
                    className={selected ? styles.seedCardSelected : styles.seedCard}
                    onClick={() => toggleSeed(seed.id)}
                    style={{ ['--seed-color' as string]: seed.color }}
                  >
                    <span className={styles.seedLabel}>{seed.label}</span>
                    <span className={styles.seedCluster}>{seed.cluster}</span>
                  </button>
                )
              })}
            </div>
          </section>

          <section className={styles.panel}>
            <h2 className={styles.panelTitle}>Poda en tension</h2>
            {!canConfigure && <p className={styles.panelText}>Necesitas 6 valores seleccionados para activar los duelos.</p>}
            {canConfigure && (
              <div className={styles.duelList}>
                {rounds.map((round, index) => (
                  <article key={round.id} className={styles.duelCard}>
                    <p className={styles.duelPrompt}>{round.prompt}</p>
                    <div className={styles.duelLabels}>
                      <span>{labelOf(round.left, seedById)}</span>
                      <span>{labelOf(round.right, seedById)}</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={5}
                      step={1}
                      value={pruningAnswers[index] ?? 2}
                      onChange={(event) => setPruning(index, Number(event.target.value))}
                      className={styles.slider}
                    />
                    <p className={styles.duelMeter}>
                      {pruningAnswers[index] ?? 2} / {5 - (pruningAnswers[index] ?? 2)}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </section>

          <section className={styles.panel}>
            <h2 className={styles.panelTitle}>Riego semanal</h2>
            <p className={styles.panelText}>
              Presupuesto: {WATER_BUDGET} gotas. Restantes: <strong>{waterRemaining}</strong>. Si subes un valor y no quedan gotas,
              el sistema rebalancea automaticamente.
            </p>
            <div className={styles.waterGrid}>
              {selectedIds.map((id) => (
                <article key={id} className={styles.waterCard}>
                  <p className={styles.waterName}>{labelOf(id, seedById)}</p>
                  <p className={styles.waterHint}>
                    Prioridad {priorities[id] ?? 0}% | Riego {calcDistributionPercent(watering[id] ?? 0)}%
                  </p>
                  <input
                    type="range"
                    min={0}
                    max={WATER_BUDGET}
                    value={watering[id] ?? 0}
                    onChange={(event) => setWaterValue(id, Number(event.target.value))}
                    className={styles.waterSlider}
                  />
                  <div className={styles.compareBars}>
                    <span className={styles.priorityBar} style={{ width: `${priorities[id] ?? 0}%` }} />
                    <span
                      className={styles.wateringBar}
                      style={{ width: `${calcDistributionPercent(watering[id] ?? 0)}%` }}
                    />
                  </div>
                  <div className={styles.counterRow}>
                    <button type="button" onClick={() => adjustWater(id, -1)} className={styles.counterButton}>
                      -
                    </button>
                    <span className={styles.counterValue}>{watering[id] ?? 0}</span>
                    <button type="button" onClick={() => adjustWater(id, 1)} className={styles.counterButton}>
                      +
                    </button>
                  </div>
                </article>
              ))}
            </div>
            <div className={styles.actions}>
              <button type="button" className={styles.secondaryButton} onClick={smartWatering} disabled={!canConfigure}>
                Autoriego inteligente
              </button>
            </div>
          </section>

          <section className={styles.panel}>
            <h2 className={styles.panelTitle}>Acciones de esta semana</h2>
            <p className={styles.panelText}>Define 1 microaccion para cada valor dominante.</p>
            <div className={styles.actionList}>
              {topValues.map((id) => (
                <label key={id} className={styles.actionCard}>
                  <span className={styles.actionName}>{labelOf(id, seedById)}</span>
                  <textarea
                    value={actionPlans[id] ?? ''}
                    onChange={(event) => updateActionPlan(id, event.target.value)}
                    placeholder="Ej: caminar 25 min martes 19:00"
                    rows={2}
                    className={styles.textarea}
                  />
                </label>
              ))}
            </div>
            <div className={styles.actions}>
              <button type="button" className={styles.secondaryButton} onClick={restart}>
                Reiniciar laboratorio
              </button>
            </div>
          </section>
        </aside>

        <main className={styles.stage}>
          <section className={styles.metrics}>
            <article className={styles.metricCard}>
              <span className={styles.metricLabel}>Coherencia global</span>
              <strong className={styles.metricValue}>{globalCoherence}%</strong>
            </article>
            <article className={styles.metricCard}>
              <span className={styles.metricLabel}>Valores activos</span>
              <strong className={styles.metricValue}>{selectedIds.length}</strong>
            </article>
            <article className={styles.metricCard}>
              <span className={styles.metricLabel}>Gotas libres</span>
              <strong className={styles.metricValue}>{waterRemaining}</strong>
            </article>
          </section>

          <section className={styles.gardenScene}>
            <div className={styles.skyMist} />
            {raindropCount > 0 && (
              <div className={styles.rainLayer} aria-hidden="true">
                {Array.from({ length: raindropCount }).map((_, index) => (
                  <span
                    key={`drop-${index}`}
                    className={styles.raindrop}
                    style={{
                      ['--drop-x' as string]: `${(index * 97) % 100}%`,
                      ['--delay' as string]: `${(index % 11) * 0.14}s`,
                      ['--dur' as string]: `${0.9 + (index % 6) * 0.13}s`,
                      ['--len' as string]: `${16 + (index % 5) * 7}px`,
                    }}
                  />
                ))}
              </div>
            )}
            <div className={styles.hill} />
            {selectedIds.length === 0 && (
              <div className={styles.emptyGarden}>Selecciona semillas para encender el jardin.</div>
            )}
            {selectedIds.map((id, index) => {
              const seed = seedById[id]
              const priorityPct = priorities[id] ?? 0
              const waterPct = calcDistributionPercent(watering[id] ?? 0)
              const coherence = calcCoherence(priorities[id] ?? 0, watering[id] ?? 0, WATER_BUDGET)
              const targetHeight = Math.round(22 + priorityPct * 0.58)
              const stemHeight = Math.round(22 + waterPct * 0.58)
              const left = selectedIds.length === 1 ? 50 : 8 + (index * 84) / (selectedIds.length - 1)
              const blossom = Math.max(0.45, coherence)
              const sway = `${3 + (index % 4) * 0.7}s`
              const plantStyle = {
                ['--x' as string]: `${left}%`,
                ['--stem' as string]: `${stemHeight}%`,
                ['--target' as string]: `${targetHeight}%`,
                ['--bloom' as string]: String(blossom),
                ['--sway' as string]: sway,
                ['--plant-color' as string]: seed.color,
                ['--root-spread' as string]: `${Math.round(22 + waterPct * 0.52)}px`,
                ['--root-alpha' as string]: String(0.35 + (waterPct / 100) * 0.45),
              }
              const status = coherence >= 0.75 ? 'florece' : coherence >= 0.5 ? 'estable' : 'desatendido'
              return (
                <article key={id} className={styles.plant} style={plantStyle}>
                  <div className={styles.targetStem} />
                  <div className={styles.rootSystem} aria-hidden="true">
                    <span className={`${styles.root} ${styles.rootA}`} />
                    <span className={`${styles.root} ${styles.rootB}`} />
                    <span className={`${styles.root} ${styles.rootC}`} />
                    <span className={`${styles.root} ${styles.rootD}`} />
                    <span className={`${styles.root} ${styles.rootE}`} />
                  </div>
                  <div className={styles.plantStem} />
                  <div className={styles.plantLeafLeft} />
                  <div className={styles.plantLeafRight} />
                  <div className={styles.flower}>
                    <span className={`${styles.petal} ${styles.petal1}`} />
                    <span className={`${styles.petal} ${styles.petal2}`} />
                    <span className={`${styles.petal} ${styles.petal3}`} />
                    <span className={`${styles.petal} ${styles.petal4}`} />
                    <span className={`${styles.petal} ${styles.petal5}`} />
                    <span className={`${styles.petal} ${styles.petal6}`} />
                    <span className={styles.flowerCore} />
                  </div>
                  <div className={styles.plantLabel}>
                    <span>{seed.label}</span>
                    <span>{status}</span>
                    <span className={styles.plantDelta}>
                      {priorityPct}%/{waterPct}%
                    </span>
                  </div>
                </article>
              )
            })}
          </section>

          <section className={styles.insightPanel}>
            <h2 className={styles.panelTitle}>Lectura instantanea</h2>
            <ul className={styles.insightList}>
              <li>
                Mejor alineado: <strong>{bestAligned ? labelOf(bestAligned, seedById) : 'n/a'}</strong>
              </li>
              <li>
                Valores huerfanos:{' '}
                <strong>{orphanValues.length > 0 ? orphanValues.map((id) => labelOf(id, seedById)).join(', ') : 'ninguno'}</strong>
              </li>
              <li>
                Sobreriego:{' '}
                <strong>{overWatered.length > 0 ? overWatered.map((id) => labelOf(id, seedById)).join(', ') : 'ninguno'}</strong>
              </li>
            </ul>
          </section>
        </main>
      </div>
    </div>
  )
}
