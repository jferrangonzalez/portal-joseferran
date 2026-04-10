export type ToolStatus = 'live' | 'planned'

export interface ToolCardData {
  slug: string
  title: string
  summary: string
  concept: string
  status: ToolStatus
  ctaHref?: string
}

export const TOOLS: ToolCardData[] = [
  {
    slug: 'multifacetas',
    title: 'Multifacetas',
    summary: 'Mapa sistemico de 8 facetas vitales.',
    concept: 'ACT + autoobservacion por variables',
    status: 'live',
    ctaHref: '/multifacetas/',
  },
  {
    slug: 'jardin-valores',
    title: 'Jardin de los Valores',
    summary: 'Tu jardin revela brecha entre valores y tiempo real.',
    concept: 'ACT + trade-offs + accion comprometida',
    status: 'live',
    ctaHref: '/jardin-valores/',
  },
  {
    slug: 'brujula-valores',
    title: 'La Brujula de Valores',
    summary: 'Direccion actual vs valores elegidos.',
    concept: 'ACT - valores como direccion',
    status: 'live',
    ctaHref: '/brujula-valores/',
  },
  {
    slug: 'rio-del-duelo',
    title: 'El Rio del Duelo',
    summary: 'Oscilacion entre perdida y restauracion.',
    concept: 'Modelo de Proceso Dual',
    status: 'live',
    ctaHref: '/rio-del-duelo/',
  },
  {
    slug: 'laberinto-ruminante',
    title: 'El Laberinto Ruminante',
    summary: 'Loop mental y cambio de perspectiva.',
    concept: 'ACT + terapia metacognitiva',
    status: 'live',
    ctaHref: '/laberinto-ruminante/',
  },
  {
    slug: 'puente-palabras',
    title: 'El Puente de las Palabras',
    summary: 'Transformar juicio en lenguaje de conexion.',
    concept: 'CNV (OSBD)',
    status: 'live',
    ctaHref: '/puente-palabras/',
  },
  {
    slug: 'tormenta-interior',
    title: 'La Tormenta Interior',
    summary: 'Nombrar la tormenta, ampliar el cielo.',
    concept: 'ACT + MBSR',
    status: 'live',
    ctaHref: '/tormenta-interior/',
  },
  {
    slug: 'jardin-limites',
    title: 'El Jardin de los Limites',
    summary: 'Limites como diseno relacional vivo.',
    concept: 'Cloud/Townsend + FAP',
    status: 'live',
    ctaHref: '/jardin-limites/',
  },
  {
    slug: 'reloj-arena-emocional',
    title: 'Reloj de Arena Emocional',
    summary: 'Mover intensidad hacia ventana tolerable.',
    concept: 'DBT + ventana de tolerancia',
    status: 'live',
    ctaHref: '/reloj-arena-emocional/',
  },
]
