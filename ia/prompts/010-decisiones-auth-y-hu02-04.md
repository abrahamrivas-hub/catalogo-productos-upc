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

Pendiente.

## Revisión

Pendiente.
