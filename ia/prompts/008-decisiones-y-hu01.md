# 008 · Decisiones D1, D7, D12, D14 y despacho de HU-01

- Fecha: 2026-12-03 (UTC-6)
- Autor: candidato
- Herramienta: Claude Code (Opus) → Orca (coordinador Claude, worker Codex)
- Contexto: Fase 1, HU-01

## Prompt

Modo /orchestration . Decisiones aprobadas hoy: D12 (UPC texto 12 dígitos), D14 (staging con estado/motivo, primer UPC gana, normalizar trim y mayúsculas, descripción vacía permitida), D7 (carga por CLI `pnpm db:load` con `--dry-run`), D1 (bcrypt). Regístralas en docs/decisiones.md.

Despacha a Codex HU-01 en su rama, solo en apps/api: esquema Prisma + migración (categories, subcategories, products, users, staging de carga), comando `pnpm db:load` idempotente que no modifica el CSV, crea los usuarios admin y manager y muestra un reporte que cuadre las 120 filas. Una vez finalices con esto levantame, el servidor y el cliente.

Verifica ejecutando la carga dos veces (mismos conteos, sin duplicados) y el --dry-run. Revisión cruzada, merge a dev sin squash. Detente y repórtame el reporte real de la carga.

## Resultado

D1, D7, D12 y D14 aprobadas en `docs/decisiones.md` (`b2f8510`), con la sección «Cómo se aplica D14 en la carga».
HU-01 despachada a Codex (prompt 009) e integrada en `dev` con merge commit. Verificación del coordinador en el checkout
principal: hash del CSV `7166e20c…fe49` igual antes y después; `--dry-run` sin cambios en conteos; dos cargas con
0 creados y los mismos totales (108 productos, 5 categorías, 17 subcategorías, 2 usuarios, 120 registros staging);
conciliación 108 + 1 + 1 + 10 = 120; sin UPC duplicados; Id 102 conserva `010433218194`; build, lint y 17 pruebas en verde.
API levantada con `PORT=3002` (`/health` 200) y web en :3001 (200).

## Revisión

Aceptado.
