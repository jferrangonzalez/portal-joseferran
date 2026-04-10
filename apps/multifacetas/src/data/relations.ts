import type { Relation } from '../types'

export const RELATIONS: Relation[] = [
  { from: 'salud_fisica', to: 'salud_mental_emocional', sign: 'positive', weight: 0.80 },
  { from: 'salud_mental_emocional', to: 'salud_fisica', sign: 'positive', weight: 0.60 },
  { from: 'salud_mental_emocional', to: 'pareja', sign: 'positive', weight: 0.70 },
  { from: 'pareja', to: 'salud_mental_emocional', sign: 'positive', weight: 0.70 },
  { from: 'pareja', to: 'red_social_familia', sign: 'positive', weight: 0.50 },
  { from: 'red_social_familia', to: 'salud_mental_emocional', sign: 'positive', weight: 0.60 },
  { from: 'trabajo_proposito', to: 'salud_fisica', sign: 'negative', weight: 0.60 },
  { from: 'trabajo_proposito', to: 'salud_mental_emocional', sign: 'negative', weight: 0.50 },
  { from: 'trabajo_proposito', to: 'recursos_materiales_entorno', sign: 'positive', weight: 0.80 },
  { from: 'recursos_materiales_entorno', to: 'autonomia_gestion_vida', sign: 'positive', weight: 0.70 },
  { from: 'autonomia_gestion_vida', to: 'salud_mental_emocional', sign: 'positive', weight: 0.60 },
  { from: 'sentido_valores_espiritualidad', to: 'salud_mental_emocional', sign: 'positive', weight: 0.50 },
  { from: 'sentido_valores_espiritualidad', to: 'trabajo_proposito', sign: 'positive', weight: 0.40 },
  { from: 'red_social_familia', to: 'sentido_valores_espiritualidad', sign: 'positive', weight: 0.40 },
]
