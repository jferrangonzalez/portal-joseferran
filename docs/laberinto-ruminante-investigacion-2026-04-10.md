# Laberinto Ruminante - Investigacion masiva (2026-04-10)

## 1) Pregunta de diseño

Como convertir un proceso clinico dificil de percibir (rumiacion) en una experiencia visual clara, dinamica y util, en **una sola pantalla**, sin que parezca test ni simulador vacio.

## 2) Hallazgos clinicos clave

1. La rumiacion forma parte del **RNT (repetitive negative thinking)** y funciona como proceso transdiagnostico.
2. El subtipo mas toxico suele ser **brooding** (pasivo, evaluativo, autocritico) frente a reflexion concreta.
3. El modo **abstracto-evaluativo** ("por que soy asi") tiende a mantener malestar; el modo **concreto-experiencial** ("que paso exactamente") reduce reactividad.
4. La **fusion cognitiva** incrementa atrapamiento (pensamiento = realidad).
5. La **distancia observadora / decentering / self-distancing** es variable protectora: permite mirar el pensamiento como evento mental.
6. Intervenciones dirigidas a RNT (MCT, CBT transdiagnostico, mindfulness, componentes ACT) muestran mejoras consistentes.

## 3) Variables recomendadas para la tool

Escala 0-100 con feedback inmediato:

1. Intensidad del loop.
2. Brooding (abstracto vs concreto).
3. Fusion con el pensamiento.
4. Distancia observadora.
5. Carga emocional.
6. Accion valiosa.

## 4) Mapeo variable -> comportamiento visual

1. Intensidad + brooding + fusion:
   - mas densidad visual del laberinto,
   - mas opacidad de palabras orbitando,
   - mayor velocidad de orbita del punto de luz.
2. Distancia observadora:
   - reduce escala subjetiva del laberinto,
   - aumenta visibilidad del "espacio alrededor".
3. Accion valiosa:
   - baja indice de atrapamiento,
   - sube "impulso de salida".
4. Carga emocional:
   - incrementa turbulencia visual y urgencia percibida.

## 5) Formula operativa para lectura simple

Indicadores internos (sin diagnostico):

1. **Atrapamiento**: combinacion ponderada de loop + brooding + fusion + carga emocional, penalizada por distancia y accion.
2. **Distancia observadora**: combinacion de distancia declarada + desfusion (100-fusion) + concrecion (100-brooding).
3. **Espacio libre**: mezcla de distancia observadora + accion + reduccion de intensidad.
4. **Impulso de salida**: accion + distancia + desfusion + regulacion emocional.

## 6) Gamificacion apropiada para el tema

Evitar ranking/badges. Priorizar gamificacion de proceso:

1. Bucle corto de accion:
   - tocar control -> ver cambio inmediato -> reinterpretar estado -> elegir microaccion.
2. Recompensa principal:
   - ganar claridad y agencia, no puntuacion social.
3. Microintervenciones como "power-ups" clinicamente coherentes:
   - nombrar en concreto,
   - mover cuerpo,
   - definir paso de 2 minutos.
4. Cierre siempre accionable:
   - frase de siguiente decision concreta.

## 7) Reglas UX para una sola pantalla

1. Nada de "siguiente/anterior".
2. Paneles simultaneos:
   - entrada y parametros,
   - visual principal,
   - lectura cuantitativa y microdecision.
3. Lenguaje no tecnico:
   - "atrapamiento", "espacio libre", "paso concreto".
4. Movimientos fluidos para mantener interes sin sobrecarga.

## 8) Riesgos y limites eticos

1. No diagnosticar ni etiquetar trastornos.
2. Evitar copy alarmista.
3. Evitar ejercicios que intensifiquen rumiacion sin salida conductual.
4. Mantener mensaje central: "el pensamiento puede estar ahi sin dirigir toda la conducta".

## 9) Decision de diseño aplicada en esta iteracion

Se implementa una version **single-screen dinamica** con:

1. laberinto vivo + palabras orbitando,
2. boton "mirar desde arriba" (reencuadre),
3. microintervenciones,
4. barras claras de estado,
5. sugerencia de accion final.

## 10) Fuentes (primarias / tecnicas)

- RNT transdiagnostico: https://pubmed.ncbi.nlm.nih.gov/30851652/
- RNT transdiagnostico (conceptual): https://pubmed.ncbi.nlm.nih.gov/25461794/
- Meta-analisis CBT para RNT/worry/rumination (2025): https://pubmed.ncbi.nlm.nih.gov/39916353/
- Watkins (constructive vs unconstructive RT): https://pubmed.ncbi.nlm.nih.gov/18298268/
- Watkins (abstracto vs concreto): https://pubmed.ncbi.nlm.nih.gov/18540752/
- Watkins (procesamiento concreto y solucion de problemas): https://pubmed.ncbi.nlm.nih.gov/16187867/
- Decentering como factor protector (2022): https://www.sciencedirect.com/science/article/pii/S0005796721002163
- Self-distancing (Ayduk & Kross): https://pubmed.ncbi.nlm.nih.gov/20438226/
- MCT en depresion, seguimiento anual: https://pubmed.ncbi.nlm.nih.gov/31440193/
- ACT y flexibilidad psicologica (meta-analisis 2025): https://pubmed.ncbi.nlm.nih.gov/40597900/
- Gamificacion (meta-analisis): https://doi.org/10.1007/s10648-019-09498-w
- Definicion de gamificacion: https://doi.org/10.1145/2181037.2181040
- Goal-gradient y progreso: https://doi.org/10.1509/jmkr.43.1.39
- Percepcion grafica (bases): https://doi.org/10.1080/01621459.1984.10478080
