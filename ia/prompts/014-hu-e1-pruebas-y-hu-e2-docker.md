# 014 · HU-E1 pruebas Jest y HU-E2 API en Docker

- Fecha: 2026-12-03 (UTC-6)
- Autor: candidato
- Herramienta: Claude Code (Opus) → Orca (coordinador Claude, workers Codex)
- Contexto: Extras HU-E1 y HU-E2

## Prompt

Modo /orchestration . 

1. Codex (apps/api), HU-E1: pruebas Jest con mocks de Prisma para login ({ accessToken }/401), 401 sin token, 403 del manager, 400 de obligatorios/UPC/subcategoría ajena, 409 de UPC duplicado y 404. Agrega `pnpm test` en la raíz.
2. Codex, HU-E2: API en docker-compose bajo el profile `app`, con un Dockerfile y GET /health como healthcheck. `docker compose up -d` debe seguir levantando solo db. 3. Al final deberas validar las pruebas de jest que agregue Codex y validarlas.

## Aclaración del candidato

El coordinador preguntó si la prueba de login debía esperar `{ accessToken }` o `{ token, user }`. Respuesta:
«Ninguna. En dev (commit 6216e41 y posteriores) ya está { accessToken }: API, Front y docs/architecture.md. Tu
worktree está desactualizado. Actualízalo desde dev (o crea las ramas nuevas desde dev en 7f2af41) y escribe las
pruebas contra { accessToken }, que es lo que pide el PDF.»

## Resultado

HU-E1 integrada (merge `23466ed`) y HU-E2 integrada (merge `c272336`) en `dev`. Verificación final del coordinador en un
worktree limpio de `dev`: `pnpm build`, `pnpm lint` y `pnpm test` (3 suites, 46 pruebas) en verde. Las pruebas se validaron
con 7 mutaciones de la API (sin `@Roles('admin')` en POST, guard JWT abierto, P2002 sin 409, sin validar subcategoría,
UPC de 11 dígitos, login sin comparar clave, 500 con detalle): todas detectadas. Docker: servicio `api` solo con
`--profile app`, contenedor `healthy`, `/health` 200, login `{ accessToken }`, 109 productos, manager DELETE → 403,
`migrate deploy` sin pendientes; `db` sin recrear.

## Revisión

Aceptado. Hallazgo previo, no causado por HU-E2: `prueba-upc-db` se creó desde `~/Downloads/paquete_candidato`, por lo que
`docker compose up -d` desde el repo lo recrearía (el volumen `prueba-upc_pgdata` conserva los datos). No se ejecutó.
