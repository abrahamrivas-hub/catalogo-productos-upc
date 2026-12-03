# 003 · Scaffold de API y Web y conexión a PostgreSQL

- Fecha: 2026-12-03 (UTC-6)
- Autor: candidato
- Herramienta: Claude Code (Opus) → Orca (coordinador Claude, worker Codex)
- Contexto: Fase 0

## Prompt

/orchestration Modo orquestación en Orca: tú (Claude) coordinas y Codex es worker. Carga la guía de Orca antes de despachar; no inventes comandos ni IDs.

Lee AGENTS.md y docs/. Guarda este prompt textual en ia/prompts/ con el siguiente número libre, y haz lo mismo con cada prompt que envíes a Codex.

Objetivo: inicializar back y front y conectar la API a PostgreSQL en Docker. Sin lógica de negocio todavía.
Stack: pnpm workspaces, NestJS en apps/api, Next.js + Ant Design v6 en apps/web (puerto 3001), ORM <<ORM>>, docker-compose.yml entregado.
El puerto 3000 está ocupado por otro proyecto: prueba la API con PORT=3002 y no detengas ese proceso.

## Resultado

El prompt llegó con el marcador `<<ORM>>` sin rellenar; el coordinador preguntó antes de despachar y el
candidato eligió Prisma (D0c aprobada en `docs/decisiones.md`). Se despachó a Codex la spec del prompt 004,
con correcciones en 005 y 006. Integrado en `dev` con merge commit `38e1a7d` (rama `chore-scaffold`, 12 commits).
Verificado por el coordinador en el checkout principal: `pnpm install --frozen-lockfile`, `pnpm build` y
`pnpm lint` en verde; `PORT=3002 node dist/main` + `curl -i localhost:3002/health` → `200 {"status":"ok","database":"up"}`;
un único `pnpm-lock.yaml`.

## Revisión

Modificado — el ORM lo completó el candidato (Prisma).
