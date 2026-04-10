import type { Facet, Scores } from '../types'

export const FACETS: Facet[] = [
  {
    id: 'salud_fisica',
    label: 'Cómo me cuido por dentro y por fuera',
    color: '#4ECDC4',
    weight: 0.125,
    parameters: [
      { id: 'energia_vital', label: 'Me siento con energía para el día a día', weight: 0.30 },
      { id: 'descanso_sueno', label: 'Duermo bien y me despierto descansado/a', weight: 0.25 },
      { id: 'habitos_saludables', label: 'Me alimento bien, me muevo y cuido lo que consumo', weight: 0.25 },
      { id: 'sintomas_limitantes', label: 'Mi salud me deja vivir como quiero', weight: 0.20 },
    ],
  },
  {
    id: 'salud_mental_emocional',
    label: 'Cómo estoy por dentro emocionalmente',
    color: '#A78BFA',
    weight: 0.125,
    parameters: [
      { id: 'estado_animo', label: 'Mi estado de ánimo en general es bueno', weight: 0.30 },
      { id: 'gestion_estres', label: 'Manejo bien el estrés y la presión', weight: 0.25 },
      { id: 'resiliencia', label: 'Cuando algo me afecta, sé reponerme', weight: 0.20 },
      { id: 'sintomas_psicologicos', label: 'No me pesan la ansiedad ni el bajón emocional', weight: 0.25 },
    ],
  },
  {
    id: 'pareja',
    label: 'Mi relación de pareja y vida afectiva',
    color: '#F97316',
    weight: 0.125,
    parameters: [
      { id: 'sentimiento_pertenencia', label: 'Me siento conectado/a y querido/a en mi relación', weight: 0.20 },
      { id: 'confianza', label: 'Confío en mi pareja y ella confía en mí', weight: 0.25 },
      { id: 'comunicacion', label: 'Nos entendemos y hablamos de verdad', weight: 0.20 },
      { id: 'intimidad', label: 'Estoy satisfecho/a con nuestra intimidad', weight: 0.20 },
      { id: 'proyecto_comun', label: 'Compartimos un proyecto de vida en común', weight: 0.15 },
    ],
  },
  {
    id: 'red_social_familia',
    label: 'Mi familia y las personas que me importan',
    color: '#3B82F6',
    weight: 0.125,
    parameters: [
      { id: 'apoyo_percibido', label: 'Siento que tengo a gente a mi lado cuando lo necesito', weight: 0.30 },
      { id: 'frecuencia_contacto', label: 'Mantengo contacto regular con quienes quiero', weight: 0.20 },
      { id: 'calidad_relaciones', label: 'Mis relaciones son más fuente de alegría que de conflicto', weight: 0.30 },
      { id: 'pertenencia_social', label: 'Me siento parte de algo más grande que yo', weight: 0.20 },
    ],
  },
  {
    id: 'trabajo_proposito',
    label: 'Mi trabajo o estudios y lo que me mueve',
    color: '#10B981',
    weight: 0.125,
    parameters: [
      { id: 'estabilidad_laboral', label: 'Tengo estabilidad y mis ingresos me dan tranquilidad', weight: 0.25 },
      { id: 'significado_trabajo', label: 'Lo que hago tiene sentido para mí', weight: 0.25 },
      { id: 'desarrollo_profesional', label: 'Sigo creciendo y aprendiendo en mi campo', weight: 0.25 },
      { id: 'equilibrio_vida_trabajo', label: 'El trabajo no se come mi vida personal', weight: 0.25 },
    ],
  },
  {
    id: 'recursos_materiales_entorno',
    label: 'Mi situación económica y mi entorno',
    color: '#FBBF24',
    weight: 0.125,
    parameters: [
      { id: 'estabilidad_economica', label: 'Puedo cubrir mis necesidades sin angustia', weight: 0.35 },
      { id: 'vivienda_entorno', label: 'Me siento a gusto donde vivo', weight: 0.25 },
      { id: 'tiempo_libre_disponible', label: 'Tengo tiempo para mí y para lo que disfruto', weight: 0.20 },
      { id: 'seguridad_percibida', label: 'Me siento seguro/a en mi entorno y en mi vida', weight: 0.20 },
    ],
  },
  {
    id: 'autonomia_gestion_vida',
    label: 'Cuánto siento que llevo las riendas de mi vida',
    color: '#F43F5E',
    weight: 0.125,
    parameters: [
      { id: 'capacidad_decision', label: 'Tomo mis propias decisiones con libertad', weight: 0.30 },
      { id: 'organizacion_tiempo', label: 'Organizo bien mi tiempo y no voy a remolque', weight: 0.25 },
      { id: 'manejo_responsabilidades', label: 'Gestiono mis responsabilidades sin sentirme desbordado/a', weight: 0.25 },
      { id: 'autoeficacia', label: 'Siento que puedo con lo que la vida me pone por delante', weight: 0.20 },
    ],
  },
  {
    id: 'sentido_valores_espiritualidad',
    label: 'Lo que le da sentido y profundidad a mi vida',
    color: '#84CC16',
    weight: 0.125,
    parameters: [
      { id: 'claridad_valores', label: 'Tengo claro lo que es importante para mí', weight: 0.25 },
      { id: 'sentido_proposito', label: 'Siento que mi vida tiene un propósito', weight: 0.30 },
      { id: 'practicas_significado', label: 'Tengo prácticas que me nutren por dentro', weight: 0.20 },
      { id: 'contribucion_otros', label: 'Siento que aporto algo positivo a los demás', weight: 0.25 },
    ],
  },
]

export function createInitialScores(facets: Facet[]): Scores {
  const scores: Scores = {}

  for (const facet of facets) {
    scores[facet.id] = {}
    for (const param of facet.parameters) {
      scores[facet.id][param.id] = 3
    }
  }

  return scores
}
