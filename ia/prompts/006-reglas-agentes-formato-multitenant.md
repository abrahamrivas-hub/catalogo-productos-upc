# 006 · Reglas de agentes con formato multitenant, pnpm, Ant Design v6 y registro de prompts

- Fecha: 2026-12-03 (UTC-6)
- Autor: candidato
- Herramienta: Claude Code (Opus)
- Contexto: Fase 0

## Prompt

podrias entrar a la carpeta /Users/abrahamrivas/catalogo-productos-upc/AGENTS.md y las reglas de los agentes las vas a definir pero como lo hacemos en la carpeta multitenant reivsa el ejemplo y lo basas en ella porfavor el gestor de paquetes que usaremos es PNPM y el framework de css sera ant design v6 tambien establece que todos los prompts que yo vaya agregando los vaya guardando en la carpeta de ia en un archivo md.

## Resultado

AGENTS.md corto como índice + CLAUDE.md `@AGENTS.md` + `docs/` (architecture, project-structure, conventions,
running-locally, decisiones, orquestacion), siguiendo el formato del proyecto multitenant. Decisiones aprobadas:
pnpm y Ant Design v6. Regla de registro textual de prompts en `ia/prompts/NNN-tema.md`. Se copiaron el plan y
el reporte de entorno a `ia/planes/`, y `.env`/`.env.example` del paquete.

## Revisión

Pendiente de revisión del candidato. Diferencias con multitenant: documentación, commits y UI en español
(el evaluador lee en español) y las decisiones se versionan en `docs/decisiones.md` porque el PDF pide
«Supuestos y decisiones» en el repositorio.
