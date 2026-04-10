# Portal Joseferran - Propuesta inicial

## 1) Estado real actual (lo ya construido)

- Existe una app funcional: `C:\www\personal\multifacetas`
- Stack confirmado: React + TypeScript + Vite
- Piezas reutilizables detectadas:
  - motor de scoring (`lib/scoring.ts`)
  - simulacion visual (`lib/simulation.ts`)
  - componentes de panel y grafo
- Aun no existe portal central ni estructura multi-app unificada.

## 2) Estructura creada hoy

Se creo la carpeta raiz:

- `C:\www\personal\portal-joseferran`

Con subaplicaciones:

- `apps/portal`
- `apps/multifacetas`
- `apps/brujula-valores`
- `apps/rio-del-duelo`
- `apps/laberinto-ruminante`
- `apps/puente-palabras`
- `apps/tormenta-interior`
- `apps/jardin-limites`
- `apps/reloj-arena-emocional`

## 3) Hasta donde podemos llegar (propuesta por hitos)

### Hito 1 - Base de producto (rapido y visible)

- Montar `apps/portal` como hub visual de "artefactos vivos"
- Integrar `multifacetas` dentro del ecosistema (misma identidad y navegacion)
- Definir layout base compartido:
  - Intro corta
  - Tool layout
  - Pantalla de reflexion
- Medicion minima de eventos (apertura, finalizacion, abandono)

Resultado: ya hay un portal publicable con 1 herramienta fuerte y narrativa de marca coherente.

### Hito 2 - Traccion (3 tools totales)

- Construir `brujula-valores` (prioridad 1)
- Construir `rio-del-duelo` (prioridad 2)
- Añadir recomendaciones cruzadas entre tools y memoria local basica

Resultado: portfolio con 3 herramientas, suficiente para pruebas reales con usuarios y decision de migracion de dominio.

### Hito 3 - Sistema completo (7 tools)

- Completar las herramientas restantes del plan
- Estandarizar export de resultado visual
- Mejorar analitica por journeys multi-tool
- Optimizar mobile por tool (no solo responsive)

Resultado: laboratorio interactivo completo y escalable.

## 4) Decision tecnica recomendada

- Mantener cada tool como subapp en `apps/*`
- Crear despues una capa compartida en `packages/*` para:
  - UI base
  - motor de animaciones/transiciones
  - utilidades de eventos/analytics

Esto evita duplicacion y acelera el desarrollo de las siguientes tools.

## 5) Siguiente paso recomendado

Implementar Hito 1:

1. Mover/clonar `multifacetas` a `apps/multifacetas`
2. Crear `apps/portal` con rutas y tarjetas vivas
3. Unificar estilo visual base del ecosistema
