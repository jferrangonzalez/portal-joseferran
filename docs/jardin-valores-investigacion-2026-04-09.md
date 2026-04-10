# Jardin de los Valores - Investigacion (2026-04-09)

## Objetivo

Definir:

1. Que valores conviene priorizar para la audiencia objetivo en Espana.
2. Que mecanicas gamificadas aumentan engagement sin trivializar una herramienta de exploracion psicologica.

## Hallazgos sobre "valores importantes aqui" (Espana)

### 1) Prioridades vitales declaradas (dato reciente, Espana)

En el estudio CIS 3508 (enero 2026, n=5.007), los asuntos personales mas importantes reportados fueron:

- Salud: 99,1%
- Familia: 97,8%
- Amistad: 94,0%
- Amor: 91,5%

Fuente: nota oficial CIS del estudio 3508.

### 2) Centralidad de la familia y red cercana (tendencia estructural)

El informe OECD *Evolving Family Models in Spain* (2022), usando datos europeos comparados (EVS/ISSP), describe en Espana:

- Muy alta centralidad de la familia.
- Alta confianza en la familia y contacto frecuente.

### 3) Jerarquia de la esfera privada (Espana vs media europea)

Fundacion BBVA (Values and Worldviews, 2013) reporta:

- Familia y salud en niveles muy altos de importancia.
- Trabajo relativamente mas valorado en Espana (8,3 frente a 7,5 promedio europeo del estudio).
- Religion y politica en valores medios mas bajos.

## Marco teorico para construir el mazo de valores

La teoria refinada de Schwartz (2012) organiza 19 valores en un continuo motivacional (compatibilidades y conflictos).
Esto es util para disenar trade-offs reales en la app (por ejemplo: estabilidad vs novedad, logro personal vs benevolencia).

## Evidencia para gamificacion (aplicable al producto)

### 1) Que funciona

- Meta-analisis en educacion (Frontiers, 2023) encontro efecto global positivo de gamificacion (g = 0,822), con mejores resultados cuando se combinan mecanicas + dinamicas + estetica, en lugar de usar solo una capa superficial.
- Revision sistematica de salud mental digital (JMIR, 2016): la narrativa/tema aparece con frecuencia, pero hay poca evaluacion aislada del aporte de cada feature. Implicacion: medir dentro del producto, no asumir que "badge = impacto".

### 2) Diseno de motivacion

- El efecto de progreso inicial ("endowed progress effect") aumenta persistencia hacia objetivos cuando el usuario siente que "ya empezo".
- Para una herramienta de valores, esto sugiere arrancar con progreso visible desde el minuto 1 (ej. 2 semillas ya activadas) en vez de pantalla en blanco.

### 3) Conexiones con ACT/valores

- Meta-analisis (JCBS, 2023): mayor "valued living" se asocia con menor depresion (r=-0,42) y menor ansiedad (r=-0,26).
- Meta-analisis ACT en depresion (2025): mejoras en flexibilidad psicologica y sintomas frente a control.

Implicacion de producto: la app debe empujar a "accion en direccion a valores", no solo a "elegir valores bonitos".

## Inferencia de producto (a partir de fuentes)

Inferencia: para este portal en Espana, un primer set de valores "alta resonancia" deberia cubrir como minimo:

- Salud / autocuidado
- Familia / vinculo
- Amistad / comunidad
- Amor / intimidad
- Trabajo / contribucion
- Estabilidad / seguridad
- Autonomia / libertad
- Aprendizaje / crecimiento
- Justicia / igualdad
- Disfrute / ocio significativo

Esta lista combina:

- prioridades declaradas actuales (CIS),
- tendencias sociales de largo plazo (OECD/EVS),
- y estructura psicometrica robusta (Schwartz).

## Reglas de diseno derivadas de la evidencia

1. Gamificacion con significado, no capa cosmetica:
   La recompensa principal debe ser visual-reflexiva (el jardin cambia por coherencia valor-accion), no puntos abstractos.
2. Incluir trade-offs explicitos:
   Forzar decisiones entre valores en tension para aumentar claridad (no solo checklist).
3. Cerrar el ciclo en accion concreta:
   Cada valor elegido debe terminar en una micro-accion calendarizable.
4. Medir comportamiento real:
   Eventos minimos: valor_seleccionado, tradeoff_resuelto, accion_plantada, jardin_revisitado, coherencia_sube/baja.

## Fuentes

- CIS, estudio 3508 (nota oficial y resultados):  
  https://www.cis.es/documents/20117/13782245/NP_Percepci%C3%B3nSocialAmor.pdf/2895e4db-476d-f6c2-d048-e3d51f311adf?t=1772615239283  
  https://www.cis.es/documents/d/guest/es3508seMT_a-pdf
- OECD (2022), *Evolving Family Models in Spain*:  
  https://www.oecd.org/content/dam/oecd/en/publications/reports/2022/02/evolving-family-models-in-spain_b60a9f97/c27e63ab-en.pdf
- Fundacion BBVA, Values and Worldviews (nota de resultados):  
  https://www.fbbva.es/noticias/amplia-vigencia-la-institucion-familiar-europa-aceptacion-nuevas-formas-convivencia/
- Schwartz et al. (2012), *Refining the theory of basic individual values*:  
  https://researchportal.ulisboa.pt/en/publications/refining-the-theory-of-basic-individual-values  
  https://doi.org/10.1037/a0029393
- Gamificacion (meta-analisis):  
  https://www.frontiersin.org/journals/psychology/articles/10.3389/fpsyg.2023.1253549/full
- Gamificacion y adherencia en salud mental digital (revision):  
  https://pubmed.ncbi.nlm.nih.gov/27558893/
- Endowed Progress Effect:  
  https://academic.oup.com/jcr/article/32/4/504/1787425
- Valued living, depresion y ansiedad (meta-analisis):  
  https://www.sciencedirect.com/science/article/pii/S2212144723000091
- ACT y depresion (meta-analisis):  
  https://pubmed.ncbi.nlm.nih.gov/40597900/
