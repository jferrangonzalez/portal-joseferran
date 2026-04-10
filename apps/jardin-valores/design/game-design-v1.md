# Jardin de los Valores - Game Design V1

## Vision de experiencia

No es un test. Es un tablero vivo donde tus decisiones de tiempo y energia hacen crecer (o marchitar) un jardin.

## Objetivo de usuario

Detectar la distancia entre:

- valores declarados ("esto me importa")
- y acciones semanales ("esto hago de verdad")

## Pilares de diseno

1. Claridad psicologica: menos items, mas decisiones con friccion util.
2. Recompensa visual: el feedback principal es la transformacion del jardin.
3. Cierre en accion: toda sesion termina en 1-3 compromisos concretos.
4. Reentrada rapida: volver debe tardar menos de 90 segundos.

## Mecanica central

### Fase 1 - Semillas (seleccion inicial)

- Se muestran 16 semillas-valor.
- El usuario elige 6 para plantar.
- Cada semilla tiene color, icono y micro-descriptor.

### Fase 2 - Poda (trade-offs)

- Duelo de pares en tension (6 rondas).
- Ejemplo: `Estabilidad` vs `Exploracion`.
- El usuario reparte 5 gotas entre ambos valores (no seleccion binaria).

Salida: peso base por valor (0-100).

### Fase 3 - Riego (inversion real de tiempo)

- Presupuesto semanal: 20 gotas.
- Reparto entre los 6 valores elegidos.
- Se visualiza inmediatamente que zonas del jardin reciben agua.

Salida: inversion real por valor (0-100).

### Fase 4 - Brotes (acciones concretas)

- Por cada uno de los 3 valores top, se define una micro-accion:
  - verbo + contexto + cuando
  - ejemplo: "llamar a mi hermana 15 min el jueves 20:30"

Salida: plan minimo de compromiso.

### Fase 5 - Ecosistema (insight)

- El jardin se renderiza con:
  - flores: valores con alta coherencia
  - maleza: valores importantes con baja inversion
  - senderos: conexiones entre valores compatibles
- Mensaje final:
  - "Tu valor X esta sobrerrepresentado"
  - "Tu valor Y esta huerfano de accion"

## Sistema de puntuacion (interno, no numerico en UI principal)

Por valor:

- `prioridad = peso_tradeoff`
- `inversion = gotas_asignadas`
- `coherencia = 1 - abs(prioridad - inversion) / 100`

Indices globales:

- `indice_coherencia`: media ponderada por prioridad
- `indice_diversidad`: distribucion entre valores (evita todo en uno)
- `indice_compromiso`: % valores top con micro-accion definida

## Loop de juego

1. Elegir
2. Priorizar
3. Invertir
4. Ver consecuencias
5. Ajustar

## Antipatrones a evitar

- Rankings sociales
- Rachas punitivas
- Sobrecarga de texto clinico
- Recompensas vacias (badges sin decision real)

## Eventos de analitica recomendados

- `jv_session_started`
- `jv_seed_selected`
- `jv_tradeoff_completed`
- `jv_budget_submitted`
- `jv_action_committed`
- `jv_reflection_viewed`
- `jv_session_returned`

## Backlog de construccion (MVP)

1. Modelo de datos de valores y tensiones.
2. UI de seleccion de semillas.
3. UI de reparto de gotas.
4. Renderer simple del jardin (SVG/canvas).
5. Pantalla final con 3 acciones exportables.
