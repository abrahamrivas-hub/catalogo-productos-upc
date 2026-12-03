# 018 · Corrección de revisión HU-E1: auditoría D10 (a Codex)

- Fecha: 2026-12-03 (UTC-6)
- Autor: coordinador (Claude)
- Herramienta: Orca → codex (dispatch ctx_fc49e4480e0f)
- Contexto: HU-E1, revisión del prompt 015

## Prompt

Revisión del coordinador de HU-E1: el caso `addedBy` no es un bug. El commit 7f2af41 del candidato acepta a propósito `dateAdded`, `addedBy`, `updatedDate` y `modifiedBy` del Front (HU-02 #7) y el servidor los ignora y asigna los definitivos (D10). Mi spec estaba desactualizada; el contrato ya está alineado en dev (commit 3686d97, docs/architecture.md).

En tu misma rama:
1. Sustituye el `it.failing` por una prueba normal: admin `POST /products` con `addedBy: 'intruso'`, `modifiedBy: 'intruso'` y `dateAdded: '2000-01-01T00:00:00Z'` → 201, y el `data` que recibe `product.create` lleva `addedBy`/`modifiedBy` = usuario del token admin y fechas generadas por el servidor (no las enviadas). Haz lo mismo para `PATCH` con `modifiedBy: 'intruso'` → 200 y `modifiedBy` del token.
2. Mantén la prueba de campo desconocido (p. ej. `foo`) → 400 «foo no está permitido».
3. Commit `test(products): verificar que la auditoría la asigna el servidor (D10)`.
4. `pnpm test` desde la raíz, `pnpm --filter api build` y `pnpm --filter api lint` en verde, con 0 pruebas `failing`.

Reporta con worker_done la salida real y el hash.

## Resultado

Commit `4e754aa`: POST y PATCH con `addedBy`/`modifiedBy`/`dateAdded` del cliente → 201/200 y Prisma recibe el usuario del
token y fechas del servidor; campo desconocido → 400. 46 pruebas, 0 `failing`.

## Revisión

Aceptado.
