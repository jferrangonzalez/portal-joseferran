import type { Tension, ValueSeed } from '../types'

export const VALUE_SEEDS: ValueSeed[] = [
  { id: 'salud', label: 'Salud', cluster: 'cuidado', color: '#63d471' },
  { id: 'familia', label: 'Familia', cluster: 'vinculo', color: '#f6b73c' },
  { id: 'amistad', label: 'Amistad', cluster: 'vinculo', color: '#39a0ed' },
  { id: 'amor', label: 'Amor', cluster: 'vinculo', color: '#ff6f91' },
  { id: 'estabilidad', label: 'Estabilidad', cluster: 'seguridad', color: '#8d99ae' },
  { id: 'autonomia', label: 'Autonomia', cluster: 'apertura', color: '#6a4c93' },
  { id: 'aprendizaje', label: 'Aprendizaje', cluster: 'crecimiento', color: '#00b894' },
  { id: 'contribucion', label: 'Contribucion', cluster: 'proposito', color: '#f77f00' },
  { id: 'trabajo', label: 'Trabajo', cluster: 'proposito', color: '#f8961e' },
  { id: 'justicia', label: 'Justicia', cluster: 'social', color: '#277da1' },
  { id: 'creatividad', label: 'Creatividad', cluster: 'apertura', color: '#9b5de5' },
  { id: 'disfrute', label: 'Disfrute', cluster: 'vitalidad', color: '#43aa8b' },
  { id: 'espiritualidad', label: 'Espiritualidad', cluster: 'trascendencia', color: '#577590' },
  { id: 'liderazgo', label: 'Liderazgo', cluster: 'logro', color: '#f94144' },
  { id: 'lealtad', label: 'Lealtad', cluster: 'vinculo', color: '#f3722c' },
  { id: 'exploracion', label: 'Exploracion', cluster: 'apertura', color: '#90be6d' },
  { id: 'orden', label: 'Orden', cluster: 'seguridad', color: '#4d908e' },
]

export const TENSIONS: Tension[] = [
  {
    left: 'estabilidad',
    right: 'exploracion',
    prompt: 'Que necesitas mas esta semana: base segura o abrir terreno nuevo?',
  },
  {
    left: 'autonomia',
    right: 'lealtad',
    prompt: 'Priorizar tu criterio o sostener compromiso con otros?',
  },
  {
    left: 'liderazgo',
    right: 'amistad',
    prompt: 'Impulsar resultados o cuidar vinculos?',
  },
  {
    left: 'orden',
    right: 'creatividad',
    prompt: 'Estructura o experimentacion?',
  },
  {
    left: 'contribucion',
    right: 'disfrute',
    prompt: 'Aportar hacia afuera o recargar energia propia?',
  },
  {
    left: 'justicia',
    right: 'amor',
    prompt: 'Regla universal o excepcion por cercania afectiva?',
  },
  {
    left: 'salud',
    right: 'trabajo',
    prompt: 'Cuidarte o empujar productividad?',
  },
  {
    left: 'familia',
    right: 'autonomia',
    prompt: 'Presencia familiar o espacio propio?',
  },
]
