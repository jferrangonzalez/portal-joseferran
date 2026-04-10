# Brujula de Valores - Investigacion profunda (2026-04-09)

## Objetivo

Disenar una herramienta:

1. en una sola pantalla,
2. visualmente clara,
3. gamificada sin caer en "puntos vacios",
4. y alineada con evidencia psicologica (ACT + valores).

## 1) Que valores conviene priorizar aqui (Espana)

### Hallazgo A - prioridades vitales declaradas (dato reciente)

En CIS estudio 3508 (enero 2026, n=5.007), aparecen como asuntos personales mas importantes:

- Salud (99,1%)
- Familia (97,8%)
- Amistad (94,0%)
- Amor (91,5%)

Implicacion: estos cuatro deben estar en el set base de la herramienta desde el inicio.

### Hallazgo B - peso estructural de la familia y vinculo cercano

OECD (2022) sobre modelos familiares en Espana (con EVS/ISSP) refuerza:

- alta centralidad de la familia,
- contacto frecuente y alto nivel de confianza familiar.

Implicacion: el diseno debe incluir explicitamente eje "vinculo", no solo logro individual.

### Hallazgo C - marco robusto para construir el mazo de valores

Schwartz (2012) refina el modelo a 19 valores en un continuo motivacional (compatibilidades y tensiones).

Implicacion: la tool debe mostrar conflicto entre valores (ej. estabilidad vs exploracion), no checklist plana.

## 2) Evidencia psicologica para la mecanica central

### Hallazgo D - no basta con declarar valores

Meta-analisis de valued living (JCBS, 2023): mayor vida orientada a valores se asocia con menor depresion y ansiedad.

Inferencia: la tool tiene que comparar "valor declarado" vs "tiempo/energia real", no solo preguntar "que valoras".

### Hallazgo E - ACT mejora cuando hay accion comprometida

Meta-analisis reciente ACT y depresion (2025) reporta mejoras en sintomas y flexibilidad psicologica frente a control.

Inferencia: el cierre de la tool debe terminar en microacciones concretas por valor prioritario.

## 3) Evidencia para gamificacion (que si y que no)

### Hallazgo F - definicion correcta de gamificacion

Deterding et al. (2011): gamificacion = usar elementos de diseno de juegos en contextos no juego.

Implicacion: no "gamificar" como decoracion; debe haber bucle de decision -> feedback -> ajuste.

### Hallazgo G - efecto positivo, con variabilidad

Sailer & Homner (meta-analisis, 2020) encuentran efecto positivo pequeno-medio en motivacion/aprendizaje.

Implicacion: funciona mejor cuando combinas:

- objetivo claro,
- feedback inmediato,
- progreso visible,
- y autonomia de decision.

### Hallazgo H - limites de puntos/badges/leaderboards

Mekler et al. (2017): elementos superficiales pueden mejorar rendimiento puntual, pero no garantizan motivacion intrinseca.

Implicacion: evitar ranking social; priorizar recompensa significativa (insight visual personal).

### Hallazgo I - progreso visible acelera compromiso

Kivetz et al. (2006) (goal-gradient/endowed progress): progreso inicial percibido incrementa finalizacion.

Implicacion: la pantalla debe mostrar avance desde el primer gesto (aguja y estrellas moviendose al instante).

## 4) Evidencia para graficos claros en una sola pantalla

### Hallazgo J - la precision perceptiva importa

Cleveland & McGill (1984) y Heer & Bostock (2010): posicion/longitud se leen mejor que angulos/areas para comparacion precisa.

Implicacion de UI:

- usar brujula radial para narrativa (direccion),
- y al lado barras lineales para comparacion exacta (declarado vs invertido).

### Hallazgo K - una sola pantalla funciona si hay feedback directo

Principios de manipulacion directa (Shneiderman): representacion continua + acciones reversibles + feedback inmediato.

Implicacion: nada de wizard por pasos; panel de control y visual principal simultaneos.

### Hallazgo L - lenguaje accesible

Guia de PlainLanguage.gov: frases cortas, verbos directos, vocabulario cotidiano.

Implicacion: copy tipo "elige", "mueve", "mira", "ajusta"; evitar jerga clinica.

## 5) Reglas de producto derivadas (inferencia aplicada)

1. Una sola vista:
   control (izquierda) + brujula viva (centro) + lectura clara (derecha o abajo).
2. Doble capa visual:
   radial para "direccion" + barras para "diferencia exacta".
3. Gamificacion de autoajuste:
   sin ranking, con objetivo de coherencia y feedback continuo.
4. Cierre accionable:
   top 3 valores -> 1 microaccion por valor.
5. Movimientos suaves:
   aguja y estrellas con transiciones continuas, no saltos por pasos.

## 6) Set inicial recomendado para la Brujula

Valores base (12):

- Salud
- Familia
- Amistad
- Amor
- Trabajo
- Contribucion
- Aprendizaje
- Autonomia
- Estabilidad
- Creatividad
- Justicia
- Disfrute

Motivo: mezcla de resonancia local (CIS/OECD) y cobertura motivacional (Schwartz).

## Fuentes

- CIS estudio 3508 (nota + resultados):  
  https://www.cis.es/documents/20117/13782245/NP_Percepci%C3%B3nSocialAmor.pdf/2895e4db-476d-f6c2-d048-e3d51f311adf?t=1772615239283  
  https://www.cis.es/documents/d/guest/es3508seMT_a-pdf
- OECD (2022) *Evolving Family Models in Spain*:  
  https://www.oecd.org/content/dam/oecd/en/publications/reports/2022/02/evolving-family-models-in-spain_b60a9f97/c27e63ab-en.pdf
- Schwartz et al. (2012), *Refining the theory of basic individual values*:  
  https://doi.org/10.1037/a0029393
- Valued living y sintomas (meta-analisis, JCBS):  
  https://www.sciencedirect.com/science/article/pii/S2212144723000091
- ACT y depresion (meta-analisis 2025):  
  https://pubmed.ncbi.nlm.nih.gov/40597900/
- Deterding et al. (2011), definicion de gamificacion:  
  https://doi.org/10.1145/2181037.2181040
- Sailer & Homner (2020), meta-analisis gamificacion:  
  https://doi.org/10.1007/s10648-019-09498-w
- Mekler et al. (2017), limites de puntos/badges/leaderboards:  
  https://doi.org/10.1016/j.chb.2017.01.047
- Goal-gradient / endowed progress:  
  https://academic.oup.com/jcr/article/32/4/504/1787425
- Cleveland & McGill (1984), percepcion grafica:  
  https://doi.org/10.1080/01621459.1984.10478080
- Heer & Bostock (2010), crowdsourcing graphical perception:  
  https://doi.org/10.1145/1753326.1753357
- Manipulacion directa (Shneiderman):  
  https://www.cs.umd.edu/users/ben/goldenrules.html
- Plain language (guia federal):  
  https://www.plainlanguage.gov/guidelines/
