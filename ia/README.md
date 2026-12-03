# Uso de inteligencia artificial

## Herramientas

| Herramienta | Uso |
| ----------- | --- |
| Codex (CLI 0.172) | Análisis del PDF, plan y reglas iniciales, diseño técnico y revisión |
| Claude Code (Opus) | Análisis del PDF y del CSV, reglas de agentes, coordinación e implementación |
| Orca 1.4 | Orquestación de workers de Claude y Codex |

El reparto de roles y el formato de registro están en `../docs/orquestacion.md`.

## Estructura

- `prompts/NNN-tema.md`: cada prompt del candidato y los enviados a workers, textual, con resultado y revisión.
- `planes/NNN-tema.md`: planes y diseños generados.
  - `001-plan-y-reglas.md`: plan inicial de Codex (contradicciones del PDF, arquitectura, fases).
  - `002-entorno-verificado.md`: verificación de herramientas del equipo.

## Bitácora

| Fecha | Herramienta | Prompt | Propuesta | Decisión | Motivo |
| ----- | ----------- | ------ | --------- | -------- | ------ |
| 2026-12-03 | Codex | 001 | Plan inicial y reglas | Aceptado como base | Cubre requisitos y contradicciones del PDF |
| 2026-12-03 | Claude | 002 | Análisis del PDF y CSV, primer AGENTS.md | Modificado | Se reorganizó con el formato del proyecto multitenant |
| 2026-12-03 | Claude | 003 | Nombre `catalogo-productos-upc` | Aceptado | Descriptivo, sin nombre de la empresa |
| 2026-12-03 | Claude | 004 | Comandos de scaffold con npm y Tailwind | Modificado | El candidato eligió pnpm y Ant Design v6 |
| 2026-12-03 | Claude | 006 | AGENTS.md índice + docs/ + registro de prompts | Pendiente de revisión | — |
| 2026-12-03 | Claude | 007 | ORM: TypeORM o Prisma | Prisma (D0c aprobada) | Elegido por el candidato al despachar el scaffold |

## Reglas de la bitácora

Por cada tarea: fecha, herramienta, prompt, propuesta, decisión (aceptado/modificado/descartado), motivo y
evidencia de verificación. No copiar tokens ni credenciales personales. Registrar también cuando la IA se
equivocó y cómo se corrigió.
