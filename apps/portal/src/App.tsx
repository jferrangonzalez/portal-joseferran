import { NavLink, Route, Routes } from 'react-router-dom'
import { TOOLS } from './data/tools'
import styles from './App.module.css'

function HomePage() {
  const multifacetasUrl =
    (import.meta.env.VITE_MULTIFACETAS_DEV_URL as string | undefined) ?? 'http://localhost:5174'
  const jardinValoresUrl =
    (import.meta.env.VITE_JARDIN_VALORES_DEV_URL as string | undefined) ?? 'http://localhost:5175'
  const brujulaValoresUrl =
    (import.meta.env.VITE_BRUJULA_VALORES_DEV_URL as string | undefined) ?? 'http://localhost:5176'
  const rioDueloUrl =
    (import.meta.env.VITE_RIO_DUELO_DEV_URL as string | undefined) ?? 'http://localhost:5177'
  const laberintoRuminanteUrl =
    (import.meta.env.VITE_LABERINTO_RUMINANTE_DEV_URL as string | undefined) ??
    'http://localhost:5178'
  const puentePalabrasUrl =
    (import.meta.env.VITE_PUENTE_PALABRAS_DEV_URL as string | undefined) ?? 'http://localhost:5179'
  const tormentaInteriorUrl =
    (import.meta.env.VITE_TORMENTA_INTERIOR_DEV_URL as string | undefined) ?? 'http://localhost:5180'
  const jardinLimitesUrl =
    (import.meta.env.VITE_JARDIN_LIMITES_DEV_URL as string | undefined) ?? 'http://localhost:5181'
  const relojArenaUrl =
    (import.meta.env.VITE_RELOJ_ARENA_EMOCIONAL_DEV_URL as string | undefined) ??
    'http://localhost:5182'

  function resolveToolHref(slug: string, fallback?: string): string {
    if (!import.meta.env.DEV) {
      return fallback ?? '/'
    }

    if (slug === 'multifacetas') return multifacetasUrl
    if (slug === 'jardin-valores') return jardinValoresUrl
    if (slug === 'brujula-valores') return brujulaValoresUrl
    if (slug === 'rio-del-duelo') return rioDueloUrl
    if (slug === 'laberinto-ruminante') return laberintoRuminanteUrl
    if (slug === 'puente-palabras') return puentePalabrasUrl
    if (slug === 'tormenta-interior') return tormentaInteriorUrl
    if (slug === 'jardin-limites') return jardinLimitesUrl
    if (slug === 'reloj-arena-emocional') return relojArenaUrl
    return fallback ?? '/'
  }

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <p className={styles.kicker}>LABORATORIO DE AUTOOBSERVACION</p>
        <h1 className={styles.title}>No estas roto. Estas en contexto.</h1>
        <p className={styles.subtitle}>
          Artefactos interactivos para mapear patrones mentales, emocionales y
          relacionales.
        </p>
      </header>

      <section className={styles.grid} aria-label="Herramientas">
        {TOOLS.map((tool) => (
          <article key={tool.slug} className={styles.card}>
            <div className={styles.pulse} aria-hidden="true" />
            <p className={styles.cardMeta}>{tool.concept}</p>
            <h2 className={styles.cardTitle}>{tool.title}</h2>
            <p className={styles.cardSummary}>{tool.summary}</p>

            {tool.status === 'live' ? (
              <a
                className={styles.cardButton}
                href={resolveToolHref(tool.slug, tool.ctaHref)}
              >
                Abrir tool
              </a>
            ) : (
              <span className={styles.cardPending}>Proximamente</span>
            )}
          </article>
        ))}
      </section>
    </div>
  )
}

function ContactPage() {
  return (
    <section className={styles.contactPage}>
      <h2 className={styles.contactTitle}>Contacto</h2>
      <p className={styles.contactText}>
        Si algo de estas exploraciones te deja preguntas abiertas, podemos
        revisarlo juntos.
      </p>
      <a className={styles.cardButton} href="mailto:contacto@joseferran.com">
        contacto@joseferran.com
      </a>
    </section>
  )
}

export default function App() {
  return (
    <div className={styles.shell}>
      <nav className={styles.nav}>
        <NavLink
          to="/"
          className={({ isActive }) => (isActive ? styles.navActive : styles.navLink)}
          end
        >
          Portal
        </NavLink>
        <NavLink
          to="/contacto"
          className={({ isActive }) => (isActive ? styles.navActive : styles.navLink)}
        >
          Contacto
        </NavLink>
      </nav>

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/contacto" element={<ContactPage />} />
      </Routes>
    </div>
  )
}
