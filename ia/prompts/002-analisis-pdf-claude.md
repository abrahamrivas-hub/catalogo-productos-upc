# 002 · Análisis del PDF y reglas para Claude y Codex

- Fecha: 2026-12-03 (UTC-6)
- Autor: candidato
- Herramienta: Claude Code (Opus)
- Contexto: Fase 0, análisis

## Prompt

Necesito que analices todo, es una prueba tecnica que comencare a desarrollar y usare Orca con claude y codex donde
usare codex para que me ayude a crear la parte mas tecnica y claude la parte mas de codigo con los agentes y el
orchestation pero necesito que revises el PDF  minusiosamente para que desde aqui me expliques como lo debo comenzar
hacer que debo definir y como ir manejando todo seria bueno que me crees el archivo md con las reglas para tener
todo eso

## Resultado

Análisis del PDF y del CSV (120 filas, ~18 anomalías intencionales: duplicados, UPC con cero inicial, notación
científica, letra O, fechas inválidas, fila con columnas desplazadas). Lista de requisitos inseguros del PDF.
Primer AGENTS.md con reglas, fases y reparto Claude/Codex.

## Revisión

Modificado — el candidato rehízo las reglas con Codex (plan en `ia/planes/001-plan-y-reglas.md`) y luego pidió
basarlas en el formato de su proyecto multitenant: `AGENTS.md` como índice, `CLAUDE.md` con `@AGENTS.md` y `docs/`.
