# Brujula de Valores - Game Design V1

## Experiencia objetivo

Una unica pantalla donde el usuario:

1. elige valores,
2. ajusta su importancia,
3. asigna tiempo real semanal,
4. y ve al instante si su "norte declarado" coincide con su "norte vivido".

## Mecanicas centrales

### 1) Seleccion de valores (4-6)

- Cartas de valores en panel lateral.
- Al activar un valor, aparece en la brujula de inmediato.

### 2) Doble ajuste por valor

- Slider A: importancia declarada (0-100)
- Slider B: tiempo/energia real semanal (0-100 relativo)

### 3) Visual principal (brujula viva)

- Anillo con valores colocados por sector.
- Aguja 1 (declarado): vector de importancia.
- Aguja 2 (real): vector de tiempo invertido.
- Estrellas alrededor de cada valor segun inversion.

### 4) Lectura de brecha (clara)

- Tabla/barras "Declarado vs Real" por valor.
- Brecha absoluta y estado:
  - alineado
  - en riesgo
  - valor huerfano

### 5) Cierre de accion

- Top 3 valores por importancia.
- Campo de microaccion por valor.

## Bucle de gamificacion

`tocar -> ver moverse -> ajustar -> mejorar coherencia -> guardar accion`

No hay ranking social. La recompensa es ver converger ambas agujas.

## Indicadores

- Coherencia global (0-100)
- Progreso de sesion (0-100) basado en:
  - valores elegidos
  - sliders configurados
  - acciones completadas

## Reglas UX

1. Cero pantallas intermedias.
2. Feedback < 200ms en cambios de slider.
3. Copy en lenguaje directo:
   "Que te importa", "Donde pones tiempo", "Que vas a hacer esta semana".
4. Siempre mostrar estado actual sin obligar a "siguiente".

## Eventos analiticos recomendados

- `bv_value_selected`
- `bv_importance_changed`
- `bv_investment_changed`
- `bv_coherence_improved`
- `bv_action_committed`
- `bv_session_completed`
