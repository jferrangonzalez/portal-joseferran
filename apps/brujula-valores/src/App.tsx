import { useEffect, useMemo, useState } from 'react'
import { DEFAULT_SELECTED, VALUES, type CompassValue } from './data/values'
import styles from './App.module.css'

const STORAGE_KEY = 'brujula-valores/v1'

interface SavedState {
  version: number
  selectedIds: string[]
  importance: Record<string, number>
  investment: Record<string, number>
  actions: Record<string, string>
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

function loadState(): SavedState | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as SavedState
    if (parsed.version !== 1) return null
    if (!Array.isArray(parsed.selectedIds)) return null
    return parsed
  } catch {
    return null
  }
}

function normalize(selectedIds: string[], map: Record<string, number>): Record<string, number> {
  const total = selectedIds.reduce((acc, id) => acc + Math.max(0, map[id] ?? 0), 0)
  const output: Record<string, number> = {}
  if (selectedIds.length === 0) return output

  if (total <= 0) {
    const fallback = 1 / selectedIds.length
    selectedIds.forEach((id) => {
      output[id] = fallback
    })
    return output
  }

  selectedIds.forEach((id) => {
    output[id] = Math.max(0, map[id] ?? 0) / total
  })
  return output
}

function polar(angle: number, radius: number): { x: number; y: number } {
  const rad = (angle * Math.PI) / 180
  return {
    x: Math.sin(rad) * radius,
    y: -Math.cos(rad) * radius,
  }
}

function vectorDirection(valuesById: Record<string, CompassValue>, distribution: Record<string, number>): { angle: number; strength: number } {
  const ids = Object.keys(distribution)
  if (ids.length === 0) {
    return { angle: 0, strength: 0 }
  }

  let sumX = 0
  let sumY = 0
  ids.forEach((id) => {
    const value = valuesById[id]
    if (!value) return
    const weight = distribution[id] ?? 0
    const { x, y } = polar(value.angle, weight)
    sumX += x
    sumY += y
  })

  const strength = clamp(Math.sqrt(sumX * sumX + sumY * sumY), 0, 1)
  const angle = ((Math.atan2(sumX, -sumY) * 180) / Math.PI + 360) % 360
  return { angle, strength }
}

function starPosition(baseAngle: number, seed: number): { left: string; top: string } {
  const angle = baseAngle + (seed * 41) % 360
  const radius = 30 + (seed % 5) * 10
  const point = polar(angle, radius)
  return {
    left: `${50 + point.x}%`,
    top: `${50 + point.y}%`,
  }
}

export default function App() {
  const valuesById = useMemo(() => {
    const map: Record<string, CompassValue> = {}
    VALUES.forEach((value) => {
      map[value.id] = value
    })
    return map
  }, [])

  const saved = useMemo(loadState, [])

  const [selectedIds, setSelectedIds] = useState<string[]>(saved?.selectedIds ?? DEFAULT_SELECTED)
  const [importance, setImportance] = useState<Record<string, number>>(saved?.importance ?? {})
  const [investment, setInvestment] = useState<Record<string, number>>(saved?.investment ?? {})
  const [actions, setActions] = useState<Record<string, string>>(saved?.actions ?? {})

  useEffect(() => {
    setImportance((prev) => {
      const next = { ...prev }
      selectedIds.forEach((id) => {
        if (next[id] === undefined) next[id] = 70
      })
      return next
    })
    setInvestment((prev) => {
      const next = { ...prev }
      selectedIds.forEach((id) => {
        if (next[id] === undefined) next[id] = 55
      })
      return next
    })
  }, [selectedIds])

  useEffect(() => {
    const payload: SavedState = {
      version: 1,
      selectedIds,
      importance,
      investment,
      actions,
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
  }, [selectedIds, importance, investment, actions])

  const importanceNorm = useMemo(() => normalize(selectedIds, importance), [selectedIds, importance])
  const investmentNorm = useMemo(() => normalize(selectedIds, investment), [selectedIds, investment])

  const declaredVector = useMemo(() => vectorDirection(valuesById, importanceNorm), [valuesById, importanceNorm])
  const livedVector = useMemo(() => vectorDirection(valuesById, investmentNorm), [valuesById, investmentNorm])

  const coherence = useMemo(() => {
    if (selectedIds.length === 0) return 0
    let diff = 0
    selectedIds.forEach((id) => {
      diff += Math.abs((importanceNorm[id] ?? 0) - (investmentNorm[id] ?? 0))
    })
    return Math.round(clamp((1 - diff / 2) * 100, 0, 100))
  }, [selectedIds, importanceNorm, investmentNorm])

  const topValues = useMemo(
    () => [...selectedIds].sort((a, b) => (importance[b] ?? 0) - (importance[a] ?? 0)).slice(0, 3),
    [selectedIds, importance]
  )

  const sessionProgress = useMemo(() => {
    const valueProgress = clamp(selectedIds.length / 6, 0, 1)
    const slidersReady = selectedIds.length > 0 ? 1 : 0
    const actionReady =
      topValues.length === 0
        ? 0
        : topValues.filter((id) => (actions[id] ?? '').trim().length >= 8).length / topValues.length
    return Math.round((valueProgress * 0.45 + slidersReady * 0.35 + actionReady * 0.2) * 100)
  }, [selectedIds, topValues, actions])

  const biggestGap = useMemo(() => {
    if (selectedIds.length === 0) return null
    return [...selectedIds]
      .map((id) => ({
        id,
        gap: Math.round(Math.abs((importanceNorm[id] ?? 0) - (investmentNorm[id] ?? 0)) * 100),
      }))
      .sort((a, b) => b.gap - a.gap)[0]
  }, [selectedIds, importanceNorm, investmentNorm])

  function toggleValue(id: string) {
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        if (prev.length <= 4) return prev
        return prev.filter((valueId) => valueId !== id)
      }
      if (prev.length >= 6) return prev
      return [...prev, id]
    })
  }

  function updateImportance(id: string, value: number) {
    setImportance((prev) => ({ ...prev, [id]: clamp(value, 0, 100) }))
  }

  function updateInvestment(id: string, value: number) {
    setInvestment((prev) => ({ ...prev, [id]: clamp(value, 0, 100) }))
  }

  function updateAction(id: string, value: string) {
    setActions((prev) => ({ ...prev, [id]: value }))
  }

  function resetAll() {
    localStorage.removeItem(STORAGE_KEY)
    setSelectedIds(DEFAULT_SELECTED)
    setImportance({})
    setInvestment({})
    setActions({})
  }

  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <p className={styles.kicker}>BRUJULA DE VALORES</p>
        <h1 className={styles.title}>Hacia donde dices ir vs hacia donde estas yendo</h1>
        <p className={styles.subtitle}>
          Mueve controles y observa la brujula en vivo. Aguja azul: lo que te importa. Aguja naranja: donde inviertes energia.
        </p>
      </header>

      <div className={styles.layout}>
        <aside className={styles.controls}>
          <section className={styles.panel}>
            <h2 className={styles.panelTitle}>1) Elige tus valores (4 a 6)</h2>
            <p className={styles.panelText}>Seleccion actual: {selectedIds.length}/6</p>
            <div className={styles.valueGrid}>
              {VALUES.map((value) => {
                const active = selectedIds.includes(value.id)
                return (
                  <button
                    key={value.id}
                    type="button"
                    className={active ? styles.valueChipActive : styles.valueChip}
                    style={{ ['--chip-color' as string]: value.color }}
                    onClick={() => toggleValue(value.id)}
                  >
                    {value.label}
                  </button>
                )
              })}
            </div>
          </section>

          <section className={styles.panel}>
            <h2 className={styles.panelTitle}>2) Ajusta declarado vs real</h2>
            <p className={styles.panelText}>Cuanto te importa y cuanta energia semanal estas poniendo.</p>
            <div className={styles.sliderList}>
              {selectedIds.map((id) => {
                const value = valuesById[id]
                return (
                  <article key={id} className={styles.sliderCard}>
                    <p className={styles.sliderTitle}>{value.label}</p>
                    <label className={styles.sliderLabel}>
                      <span>Importancia: {importance[id] ?? 0}</span>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={importance[id] ?? 0}
                        onChange={(event) => updateImportance(id, Number(event.target.value))}
                      />
                    </label>
                    <label className={styles.sliderLabel}>
                      <span>Inversion real: {investment[id] ?? 0}</span>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={investment[id] ?? 0}
                        onChange={(event) => updateInvestment(id, Number(event.target.value))}
                      />
                    </label>
                  </article>
                )
              })}
            </div>
          </section>

          <section className={styles.panel}>
            <h2 className={styles.panelTitle}>3) Microacciones de esta semana</h2>
            <p className={styles.panelText}>Top 3 valores por importancia. Escribe una accion concreta por cada uno.</p>
            <div className={styles.actionList}>
              {topValues.map((id) => (
                <label key={id} className={styles.actionCard}>
                  <span>{valuesById[id].label}</span>
                  <textarea
                    rows={2}
                    value={actions[id] ?? ''}
                    onChange={(event) => updateAction(id, event.target.value)}
                    placeholder="Ej: llamar a mi padre jueves 20:00"
                  />
                </label>
              ))}
            </div>
            <div className={styles.actionRow}>
              <button type="button" className={styles.secondaryButton} onClick={resetAll}>
                Reiniciar
              </button>
            </div>
          </section>
        </aside>

        <main className={styles.stage}>
          <section className={styles.metrics}>
            <article className={styles.metricCard}>
              <span className={styles.metricLabel}>Coherencia</span>
              <strong className={styles.metricValue}>{coherence}%</strong>
            </article>
            <article className={styles.metricCard}>
              <span className={styles.metricLabel}>Progreso sesion</span>
              <strong className={styles.metricValue}>{sessionProgress}%</strong>
            </article>
            <article className={styles.metricCard}>
              <span className={styles.metricLabel}>Mayor brecha</span>
              <strong className={styles.metricValueSmall}>
                {biggestGap ? `${valuesById[biggestGap.id].label} (${biggestGap.gap}%)` : 'n/a'}
              </strong>
            </article>
          </section>

          <section className={styles.compassCard}>
            <div className={styles.compass}>
              <div className={styles.ringOuter} />
              <div className={styles.ringMid} />
              <div className={styles.ringInner} />

              <span className={styles.cardinalN}>N</span>
              <span className={styles.cardinalE}>E</span>
              <span className={styles.cardinalS}>S</span>
              <span className={styles.cardinalW}>O</span>

              {selectedIds.map((id) => {
                const value = valuesById[id]
                const point = polar(value.angle, 41)
                const stars = Math.max(1, Math.round((investmentNorm[id] ?? 0) * 10))
                return (
                  <div
                    key={id}
                    className={styles.valueNode}
                    style={{
                      left: `${50 + point.x}%`,
                      top: `${50 + point.y}%`,
                      ['--node-color' as string]: value.color,
                    }}
                  >
                    <span className={styles.valueNodeLabel}>{value.label}</span>
                    {Array.from({ length: stars }).map((_, index) => {
                      const star = starPosition(value.angle, index + selectedIds.indexOf(id) * 7)
                      return <span key={`${id}-star-${index}`} className={styles.star} style={star} />
                    })}
                  </div>
                )
              })}

              <div
                className={styles.needleDeclared}
                style={{
                  transform: `translate(-50%, -100%) rotate(${declaredVector.angle}deg) scaleY(${0.75 + declaredVector.strength * 0.45})`,
                }}
              />
              <div
                className={styles.needleLived}
                style={{
                  transform: `translate(-50%, -100%) rotate(${livedVector.angle}deg) scaleY(${0.75 + livedVector.strength * 0.45})`,
                }}
              />
              <div className={styles.centerHub} />
            </div>
            <p className={styles.legend}>
              <span className={styles.legendBlue} /> Norte declarado
              <span className={styles.legendOrange} /> Norte vivido
            </p>
          </section>

          <section className={styles.tablePanel}>
            <h2 className={styles.panelTitle}>Lectura clara por valor</h2>
            <div className={styles.rows}>
              {selectedIds.map((id) => {
                const value = valuesById[id]
                const declared = Math.round((importanceNorm[id] ?? 0) * 100)
                const lived = Math.round((investmentNorm[id] ?? 0) * 100)
                const gap = Math.abs(declared - lived)
                const status = gap <= 10 ? 'alineado' : gap <= 22 ? 'ajustar' : 'brecha alta'
                return (
                  <article key={id} className={styles.row}>
                    <div className={styles.rowHead}>
                      <span>{value.label}</span>
                      <span>{status}</span>
                    </div>
                    <div className={styles.barTrack}>
                      <span className={styles.barDeclared} style={{ width: `${declared}%` }} />
                      <span className={styles.barLived} style={{ width: `${lived}%` }} />
                    </div>
                    <p className={styles.rowMeta}>
                      Declarado {declared}% | Real {lived}% | Brecha {gap}%
                    </p>
                  </article>
                )
              })}
            </div>
          </section>
        </main>
      </div>
    </div>
  )
}
