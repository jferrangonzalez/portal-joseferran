# Portal Joseferran (app portal)

## Uso

```bash
npm install
npm run dev
```

## Rutas iniciales

- `/` portal principal
- `/contacto` pagina de contacto

## Nota

En desarrollo:

- `Multifacetas` abre `http://localhost:5174`
- `Jardin de los Valores` abre `http://localhost:5175`
- `Brujula de Valores` abre `http://localhost:5176`
- `Rio del Duelo` abre `http://localhost:5177`
- `Laberinto Ruminante` abre `http://localhost:5178`
- `Puente de las Palabras` abre `http://localhost:5179`
- `Tormenta Interior` abre `http://localhost:5180`
- `Jardin de los Limites` abre `http://localhost:5181`
- `Reloj de Arena Emocional` abre `http://localhost:5182`

Si necesitas otro destino local:

```bash
$env:VITE_MULTIFACETAS_DEV_URL='http://localhost:5180'
$env:VITE_JARDIN_VALORES_DEV_URL='http://localhost:5181'
$env:VITE_BRUJULA_VALORES_DEV_URL='http://localhost:5182'
$env:VITE_RIO_DUELO_DEV_URL='http://localhost:5183'
$env:VITE_LABERINTO_RUMINANTE_DEV_URL='http://localhost:5184'
$env:VITE_PUENTE_PALABRAS_DEV_URL='http://localhost:5185'
$env:VITE_TORMENTA_INTERIOR_DEV_URL='http://localhost:5186'
$env:VITE_JARDIN_LIMITES_DEV_URL='http://localhost:5187'
$env:VITE_RELOJ_ARENA_EMOCIONAL_DEV_URL='http://localhost:5188'
npm run dev
```

En produccion, apunta a `/multifacetas/`.
