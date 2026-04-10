# Portal Joseferran - workspace

## Estructura

- `apps/portal`: app principal del laboratorio
- `apps/multifacetas`: copia de la app ya existente (original preservado)
- `apps/jardin-valores`: tool de valores en evolucion
- `apps/brujula-valores`: tool de brujula en una sola pantalla
- `apps/*`: placeholders para subapps futuras
- `docs/propuesta-inicial.md`: hoja de ruta inicial

## Estado actual

- `multifacetas` copiada desde `C:\www\personal\multifacetas`
- scaffold inicial de `portal` creado con React + TypeScript + Vite + Router

## Arranque unico (todas las apps)

```bash
cd C:\www\personal\portal-joseferran
npm install
npm run dev
```

Esto levanta portal + todas las tools en sus puertos de desarrollo.

Nota:
- Todas las subapps muestran `Volver al panel` en la esquina superior izquierda.
- Puedes sobreescribir el destino con `VITE_PORTAL_HOME_URL` si no usas `http://localhost:5173`.

## Arranque rapido (solo portal)

```bash
cd C:\www\personal\portal-joseferran\apps\portal
npm install
npm run dev
```

## Arranque por app (opcional)

Para levantar solo una app concreta:

```bash
cd C:\www\personal\portal-joseferran\apps\multifacetas
npm install
npm run dev
```

```bash
cd C:\www\personal\portal-joseferran\apps\portal
npm install
npm run dev
```

`Jardin de los Valores`:

```bash
cd C:\www\personal\portal-joseferran\apps\jardin-valores
npm install
npm run dev
```

`Brujula de Valores`:

```bash
cd C:\www\personal\portal-joseferran\apps\brujula-valores
npm install
npm run dev
```

`Laberinto Ruminante`:

```bash
cd C:\www\personal\portal-joseferran\apps\laberinto-ruminante
npm install
npm run dev
```

`Puente de las Palabras`:

```bash
cd C:\www\personal\portal-joseferran\apps\puente-palabras
npm install
npm run dev
```

`Tormenta Interior`:

```bash
cd C:\www\personal\portal-joseferran\apps\tormenta-interior
npm install
npm run dev
```

`Jardin de los Limites`:

```bash
cd C:\www\personal\portal-joseferran\apps\jardin-limites
npm install
npm run dev
```

`Reloj de Arena Emocional`:

```bash
cd C:\www\personal\portal-joseferran\apps\reloj-arena-emocional
npm install
npm run dev
```
