import { useMemo, useState } from 'react'
import styles from './App.module.css'

type PersonKey = 'pareja' | 'madre' | 'jefe' | 'amistad' | 'familia'

interface BoundaryState {
  wall: number
  open: number
}

interface PersonDef {
  key: PersonKey
  label: string
  color: string
}

const PEOPLE: PersonDef[] = [
  { key: 'pareja', label: 'Pareja', color: '#f59ab3' },
  { key: 'madre', label: 'Madre/Padre', color: '#f6be7d' },
  { key: 'jefe', label: 'Trabajo', color: '#8db8ff' },
  { key: 'amistad', label: 'Amistad', color: '#8de3bf' },
  { key: 'familia', label: 'Familia', color: '#d0a2ff' },
]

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

function fenceFor(state: BoundaryState): number {
  return clamp(100 - state.wall - state.open)
}

function profileFor(state: BoundaryState): string {
  const fence = fenceFor(state)
  if (state.wall >= 62) return 'Muro dominante'
  if (state.open >= 62) return 'Apertura difusa'
  if (fence >= 42) return 'Reja saludable'
  return 'Limite mixto inestable'
}

export default function App() {
  const [activePerson, setActivePerson] = useState<PersonKey>('pareja')
  const [boundaries, setBoundaries] = useState<Record<PersonKey, BoundaryState>>({
    pareja: { wall: 38, open: 24 },
    madre: { wall: 46, open: 18 },
    jefe: { wall: 55, open: 14 },
    amistad: { wall: 18, open: 49 },
    familia: { wall: 33, open: 33 },
  })
  const [careAction, setCareAction] = useState('')

  const current = boundaries[activePerson]
  const currentFence = fenceFor(current)

  function updateBoundary(person: PersonKey, next: Partial<BoundaryState>) {
    setBoundaries((prev) => {
      const old = prev[person]
      let wall = next.wall ?? old.wall
      let open = next.open ?? old.open
      wall = clamp(wall)
      open = clamp(open)
      if (wall + open > 100) {
        if (next.wall !== undefined && next.open === undefined) {
          open = clamp(100 - wall)
        } else {
          wall = clamp(100 - open)
        }
      }
      return { ...prev, [person]: { wall, open } }
    })
  }

  function applyPreset(type: 'wall' | 'fence' | 'open') {
    if (type === 'wall') updateBoundary(activePerson, { wall: 74, open: 8 })
    if (type === 'fence') updateBoundary(activePerson, { wall: 30, open: 24 })
    if (type === 'open') updateBoundary(activePerson, { wall: 8, open: 76 })
  }

  const summary = useMemo(() => {
    const values = Object.values(boundaries)
    const avgWall = values.reduce((sum, item) => sum + item.wall, 0) / values.length
    const avgOpen = values.reduce((sum, item) => sum + item.open, 0) / values.length
    const avgFence = values.reduce((sum, item) => sum + fenceFor(item), 0) / values.length

    const sunlight = clamp(62 + avgFence * 0.35 - avgWall * 0.32)
    const weeds = clamp(avgOpen * 0.58 + (100 - avgFence) * 0.24)
    const growth = clamp(sunlight * 0.46 + avgFence * 0.34 - weeds * 0.22)
    const permeability = clamp(avgOpen * 0.44 + avgFence * 0.34 - avgWall * 0.18)
    const boundaryBalance = clamp(100 - Math.abs(avgWall - avgOpen) * 0.7 + avgFence * 0.2)

    return { avgWall, avgOpen, avgFence, sunlight, weeds, growth, permeability, boundaryBalance }
  }, [boundaries])

  const profile = profileFor(current)

  const actionHint =
    careAction.trim().length >= 8
      ? 'Accion registrada: conviertela en comportamiento observable esta semana.'
      : profile === 'Muro dominante'
        ? 'Microaccion sugerida: abrir una puerta pequena con una condicion clara.'
        : profile === 'Apertura difusa'
          ? 'Microaccion sugerida: poner una reja concreta en una situacion repetida.'
          : 'Microaccion sugerida: mantener la reja y revisar excepciones puntuales.'

  return (
    <main className={styles.page}>
      <header className={styles.header}>
        <p className={styles.kicker}>LABORATORIO DE LIMITES RELACIONALES</p>
        <h1 className={styles.title}>El Jardin de los Limites</h1>
        <p className={styles.subtitle}>
          Ajusta muro, reja y apertura con personas clave. El jardin cambia en vivo: luz, maleza y
          crecimiento.
        </p>
      </header>

      <section className={styles.layout}>
        <aside className={styles.panel}>
          <h2 className={styles.panelTitle}>Personas del borde</h2>
          <div className={styles.peopleGrid}>
            {PEOPLE.map((person) => (
              <button
                key={person.key}
                type="button"
                className={`${styles.personChip} ${activePerson === person.key ? styles.personActive : ''}`}
                onClick={() => setActivePerson(person.key)}
              >
                <span className={styles.dot} style={{ backgroundColor: person.color }} />
                {person.label}
              </button>
            ))}
          </div>

          <h3 className={styles.miniTitle}>{PEOPLE.find((entry) => entry.key === activePerson)?.label}</h3>
          <p className={styles.profileTag}>{profile}</p>

          <label className={styles.sliderField}>
            Muro (rigido): <strong>{current.wall}</strong>
            <input
              type="range"
              min={0}
              max={100}
              value={current.wall}
              onChange={(event) => updateBoundary(activePerson, { wall: Number(event.target.value) })}
            />
          </label>

          <label className={styles.sliderField}>
            Apertura (difusa): <strong>{current.open}</strong>
            <input
              type="range"
              min={0}
              max={100}
              value={current.open}
              onChange={(event) => updateBoundary(activePerson, { open: Number(event.target.value) })}
            />
          </label>

          <p className={styles.fenceValue}>Reja saludable: {currentFence}</p>

          <div className={styles.quickRow}>
            <button type="button" className={styles.quickButton} onClick={() => applyPreset('wall')}>
              Modo muro
            </button>
            <button type="button" className={styles.quickButton} onClick={() => applyPreset('fence')}>
              Modo reja
            </button>
            <button type="button" className={styles.quickButton} onClick={() => applyPreset('open')}>
              Modo abierto
            </button>
          </div>
        </aside>

        <section className={styles.gardenPanel}>
          <div className={styles.gardenHeader}>
            <h2 className={styles.panelTitle}>Jardin central</h2>
            <span className={styles.badge}>Crecimiento global: {summary.growth}</span>
          </div>

          <div className={styles.gardenStage}>
            <div
              className={styles.ring}
              style={{
                background: `conic-gradient(
                  #f58fa9 0% ${(boundaries.pareja.wall + 5) * 0.2}%,
                  #89d9b5 ${(boundaries.pareja.wall + 5) * 0.2}% ${(boundaries.pareja.wall + boundaries.pareja.open + 10) * 0.2}%,
                  #f6bb77 ${(boundaries.madre.wall + 22) * 0.2}% ${(boundaries.madre.wall + boundaries.madre.open + 26) * 0.2}%,
                  #8fb6ff ${(boundaries.jefe.wall + 43) * 0.2}% ${(boundaries.jefe.wall + boundaries.jefe.open + 47) * 0.2}%,
                  #cf9fff ${(boundaries.familia.wall + 66) * 0.2}% ${(boundaries.familia.wall + boundaries.familia.open + 70) * 0.2}%,
                  #90e4c3 ${(boundaries.amistad.wall + 84) * 0.2}% 100%
                )`,
              }}
            />
            <div className={styles.core}>
              <div className={styles.sun} style={{ opacity: 0.3 + summary.sunlight / 130 }} />
              <div className={styles.plantsRow}>
                {Array.from({ length: 6 }, (_, index) => {
                  const scale = 0.45 + (summary.growth / 100) * (0.62 + (index % 3) * 0.12)
                  return (
                    <div
                      key={`plant-${index}`}
                      className={styles.plant}
                      style={{ transform: `scale(${scale.toFixed(2)})` }}
                    />
                  )
                })}
              </div>
              <div className={styles.weeds} style={{ opacity: 0.16 + summary.weeds / 140 }} />
            </div>
          </div>

          <p className={styles.caption}>
            Reja equilibrada deja pasar luz y protege de maleza. Muro total y apertura total tienen costo.
          </p>
        </section>

        <aside className={styles.panel}>
          <h2 className={styles.panelTitle}>Lectura del ecosistema</h2>

          <div className={styles.metric}>
            <div className={styles.metricTop}>
              <span>Luz disponible</span>
              <strong>{summary.sunlight}</strong>
            </div>
            <div className={styles.track}>
              <div className={`${styles.fill} ${meterTone(summary.sunlight, true)}`} style={{ width: `${summary.sunlight}%` }} />
            </div>
          </div>

          <div className={styles.metric}>
            <div className={styles.metricTop}>
              <span>Maleza relacional</span>
              <strong>{summary.weeds}</strong>
            </div>
            <div className={styles.track}>
              <div className={`${styles.fill} ${meterTone(summary.weeds)}`} style={{ width: `${summary.weeds}%` }} />
            </div>
          </div>

          <div className={styles.metric}>
            <div className={styles.metricTop}>
              <span>Permeabilidad sana</span>
              <strong>{summary.permeability}</strong>
            </div>
            <div className={styles.track}>
              <div
                className={`${styles.fill} ${meterTone(summary.permeability, true)}`}
                style={{ width: `${summary.permeability}%` }}
              />
            </div>
          </div>

          <div className={styles.metric}>
            <div className={styles.metricTop}>
              <span>Balance de limites</span>
              <strong>{summary.boundaryBalance}</strong>
            </div>
            <div className={styles.track}>
              <div
                className={`${styles.fill} ${meterTone(summary.boundaryBalance, true)}`}
                style={{ width: `${summary.boundaryBalance}%` }}
              />
            </div>
          </div>

          <label className={styles.field}>
            Microaccion de cuidado del jardin
            <input
              className={styles.input}
              value={careAction}
              onChange={(event) => setCareAction(event.target.value)}
              placeholder="Ejemplo: esta semana dire no a llamadas fuera de horario"
            />
          </label>

          <article className={styles.insightCard}>
            <h3>Siguiente ajuste</h3>
            <p>{actionHint}</p>
          </article>
        </aside>
      </section>
    </main>
  )
}
