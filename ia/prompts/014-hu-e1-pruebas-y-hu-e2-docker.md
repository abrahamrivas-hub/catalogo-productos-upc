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

Pendiente.

## Revisión

Pendiente.
