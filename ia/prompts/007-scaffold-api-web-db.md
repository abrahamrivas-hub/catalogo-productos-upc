# 007 · Scaffold de API y Web y conexión a PostgreSQL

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

Pendiente. El prompt llegó con el marcador `<<ORM>>` sin rellenar y la decisión D0c
(ORM) sigue Pendiente en `docs/decisiones.md`; el coordinador preguntó antes de despachar.

## Revisión

Pendiente.
