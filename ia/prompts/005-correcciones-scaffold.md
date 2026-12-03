# 005 · Correcciones de revisión al scaffold (a Codex)

- Fecha: 2026-12-03 (UTC-6)
- Autor: coordinador (Claude)
- Herramienta: Orca → codex (dispatch ctx_35d4ed3a57f7)
- Contexto: Fase 0, revisión del prompt 004

## Prompt

Revisión del coordinador: dos correcciones antes de integrar, en tu misma rama.

1. apps/web/src/app/page.tsx importa `Title` desde `antd/es/typography/Title` (ruta interna). Usa la API pública: `import { Result, Typography } from "antd";` y `<Typography.Title level={1}>`.
2. Borra apps/api/README.md y apps/web/README.md: son texto de los CLIs y AGENTS.md dice que nada más es documentación del repo. No toques apps/*/AGENTS.md.

Un commit por corrección (`fix(web): usar import público de Typography de antd`, `chore: quitar README generados por los CLIs`). Luego `pnpm build` y `pnpm lint` en verde y reporta con worker_done la salida real y los hashes. Nada más.

## Resultado

Commits `6bad511` (import público de `Typography`) y `84ef8c5` (README de los CLIs eliminados). Lint en verde, pero
`pnpm build` falló en la web: `Typography.Title` no se resuelve desde un Server Component. Codex preguntó (prompt 006).

## Revisión

Modificado — la primera corrección rompió el build; se resolvió en el prompt 006.
