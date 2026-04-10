export interface CompassValue {
  id: string
  label: string
  angle: number // 0 = norte, 90 = este
  color: string
}

export const VALUES: CompassValue[] = [
  { id: 'salud', label: 'Salud', angle: 340, color: '#77d88a' },
  { id: 'familia', label: 'Familia', angle: 15, color: '#f0b65f' },
  { id: 'amor', label: 'Amor', angle: 40, color: '#f67ca3' },
  { id: 'amistad', label: 'Amistad', angle: 75, color: '#66b7ff' },
  { id: 'disfrute', label: 'Disfrute', angle: 105, color: '#53c9aa' },
  { id: 'creatividad', label: 'Creatividad', angle: 135, color: '#a57cf8' },
  { id: 'aprendizaje', label: 'Aprendizaje', angle: 165, color: '#55dcb1' },
  { id: 'autonomia', label: 'Autonomia', angle: 205, color: '#7d8cff' },
  { id: 'justicia', label: 'Justicia', angle: 235, color: '#4ea6d8' },
  { id: 'contribucion', label: 'Contribucion', angle: 260, color: '#ff995a' },
  { id: 'trabajo', label: 'Trabajo', angle: 290, color: '#ffbb67' },
  { id: 'estabilidad', label: 'Estabilidad', angle: 320, color: '#8da1ba' },
]

export const DEFAULT_SELECTED = ['salud', 'familia', 'trabajo', 'autonomia']
