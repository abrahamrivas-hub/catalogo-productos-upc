# 019 · Recrear el servicio db desde el repositorio

- Fecha: 2026-12-03 (UTC-6)
- Autor: candidato
- Herramienta: Claude Code (Opus)
- Contexto: HU-E2, contenedor de base creado desde el paquete original

## Prompt

Sí, recréalo desde el repo: solo el servicio db (`docker compose up -d db`), nunca `down -v`. Después verifica que siga healthy, que haya 108 productos y 2 usuarios, y que /data/productos.csv sea el del repo. La API local puede perder la conexión unos segundos: si no se recupera, avísame y la reinicio yo.

## Resultado

`docker compose up -d db` recreó solo `prueba-upc-db` (antes creado desde `~/Downloads/paquete_candidato`, ahora desde el
repositorio); sin `down`. Estado `healthy`; el volumen `prueba-upc_pgdata` se conservó: 109 productos, 2 usuarios, 120
registros staging y 5 categorías, igual que antes. `/data/productos.csv` del contenedor y `data/productos.csv` del repo tienen
el mismo SHA-256 (`7166e20c…fe49`). `docker compose --dry-run up -d` ya no propone recrear `db`. La API local en :3002
recuperó la conexión sola (`/health` 200, login y `GET /products` 200).

Diferencia con lo esperado: hay 109 productos, no 108. El extra es el id 132 («Prueba», UPC `435435345345`, `source_id`
nulo), creado por `admin@prueba.local` a las 20:07 UTC desde la API o el formulario; ya existía antes de recrear. No se borró.

## Revisión

Aceptado.
