# 007 · Integrar la instalación en dev y borrar los README de las carpetas

- Fecha: 2026-12-03 (UTC-6)
- Autor: candidato
- Herramienta: Claude Code (Opus)
- Contexto: Fase 0, cierre del scaffold

## Prompt

Eso lo hice yo no te preocupes, quiero que te traigas los cambios a dev de toda la instalacion y si borra los otros readme.md de las carpetas ya que usaremos el nuestro.

## Resultado

La instalación ya estaba integrada en `dev` (merge `38e1a7d`). Los `README.md` de `apps/api` y `apps/web` ya se
habían borrado en `84ef8c5`; se borraron también los `AGENTS.md` que generaron los CLIs en `apps/api` y `apps/web`
y se ignoran en `.gitignore` (`next dev` regenera el de la web). Se commitearon en `dev` la renumeración de
prompts del candidato y el registro 003-007.

## Revisión

Aceptado — la documentación del repositorio es solo `AGENTS.md`, `docs/`, `ia/` y el `README.md` raíz.
