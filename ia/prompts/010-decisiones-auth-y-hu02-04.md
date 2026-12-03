# 010 · Decisiones de auth y API, HU-02/03/04 en paralelo

- Fecha: 2026-12-03 (UTC-6)
- Autor: candidato
- Herramienta: Claude Code (Opus) → Orca (coordinador Claude, worker Codex)
- Contexto: Fases 2 y 3, HU-02, HU-03, HU-04

## Prompt

Modo /orchestration . Aprobadas hoy: D2, D3 (JWT_EXPIRES_IN=8h), D4, D5, D6, D8, D9, D10, D11 y D13 según la propuesta de docs/decisiones.md. Regístralas.

En paralelo:
- Tu (solo apps/api): HU-03 y HU-04 en la API (login, JWT, guards de rol, filtro de errores, CORS) y luego el CRUD de productos y las categorías de solo lectura de HU-02, según docs/architecture.md. Agrega también el índice en products.subcategory_code.
- Codex login, sesión en localStorage, logout, listado y detalle con antd; el manager no ve acciones.

Verifica con curl, como admin y como manager: 401, 403, 404, 400 y 409. Revisión cruzada y merge a dev sin squash. repórtame.

## Resultado

Decisiones aprobadas y contrato HTTP cerrado (`4ad84d5`). API implementada por el coordinador en
`feat/api-auth-productos` (merge `9d814f3`); Front por Codex en `feat-web-login-listado` (merge `482f87f`).
Verificación final en `dev`: `pnpm build`, `pnpm lint` y 17 pruebas en verde en un worktree limpio; matriz curl
30/30 con admin y manager (401 sin token, token alterado y login fallido; 403 en POST/PATCH/DELETE de manager;
404 producto y categoría inexistentes; 400 id mal formado, obligatorios, UPC de 11 dígitos, subcategoría ajena y
campo no permitido; 409 UPC repetido al crear y al editar; 201/200/204 del CRUD admin). JWT con `exp - iat = 28800`.
CORS solo para `http://localhost:3001`. Índice `products_subcategory_code_idx` creado.

## Revisión

Aceptado. Cambios fuera del pedido, documentados en `docs/architecture.md`: `source_id` nulo para productos
creados por la API y `CORS_ORIGIN` como lista separada por comas.
