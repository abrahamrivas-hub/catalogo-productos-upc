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
| 2026-12-03 | Codex | 001 | Plan inicial, reglas y verificación del entorno | Aceptado como base | Cubre requisitos y contradicciones del PDF |
| 2026-12-03 | Claude | 002 | Análisis del PDF y CSV, primer AGENTS.md | Modificado | Se reorganizó con el formato del proyecto multitenant, pnpm y Ant Design v6 |
| 2026-12-03 | Claude (Orca) | 003 | Scaffold de API y Web con conexión a PostgreSQL; ORM sin definir | Modificado | El candidato completó el ORM: Prisma (D0c) |
| 2026-12-03 | Claude → Codex | 004 | Spec de scaffold para Codex | Modificado | Entregado y verificado; la revisión encontró un import interno de antd y README sobrantes |
| 2026-12-03 | Claude → Codex | 005 | Correcciones de revisión | Modificado | El import público rompió el build en un Server Component |
| 2026-12-03 | Codex → Claude | 006 | `"use client"` en `page.tsx` | Descartado | Convención web #9; se movió a una hoja cliente. Integrado en `dev` (`38e1a7d`) |
| 2026-12-03 | Claude | 008 | D1, D7, D12, D14 y despacho de HU-01 | Aceptado | Aprobadas por el candidato |
| 2026-12-03 | Claude → Codex | 009 | HU-01: esquema, staging y `pnpm db:load` | Aceptado | Revisión cruzada sin bloqueos; dos cargas idénticas y 120 filas conciliadas |
| 2026-12-03 | Claude | 010 | D2-D6, D8-D11, D13 y HU-02/03/04 en paralelo | Aceptado | Aprobadas por el candidato; contrato HTTP cerrado antes de paralelizar |
| 2026-12-03 | Claude → Codex | 011 | Front: login, sesión, listado, detalle, eliminar admin | Aceptado | Revisado por el coordinador; probado en navegador con admin y manager |
| 2026-12-03 | Claude → Codex | 012 | CORS para probar en 3011 | Modificado | `CORS_ORIGIN` admite lista; la API se cayó por un `build` en el checkout con watch y se reinició |
| 2026-12-03 | Claude → Codex | 013 | Revisión cruzada de la API | Aceptado | Sin bloqueantes; se corrigieron el 5xx con detalle expuesto (D6), textos en inglés y `body.token` en GET |
| 2026-12-03 | Claude | 014 | HU-E1 y HU-E2; login con `{ accessToken }` | Aceptado | El candidato aclaró que `dev` ya devolvía `{ accessToken }` (`6216e41`); el coordinador había leído una versión vieja |
| 2026-12-03 | Claude → Codex | 015 | Pruebas Jest con Prisma mockeado | Modificado | Un caso marcado como bug era el comportamiento aprobado (D10); validadas con 7 mutaciones |
| 2026-12-03 | Claude → Codex | 016 | API en Docker bajo el profile `app` | Modificado | El Dockerfile reescribía el manifiesto y el lockfile dentro de la imagen |
| 2026-12-03 | Claude → Codex | 017 | `prisma` a dependencies y Dockerfile con lockfile versionado | Aceptado | Imagen reproducible y fácil de explicar |
| 2026-12-03 | Claude → Codex | 018 | Prueba de auditoría asignada por el servidor | Aceptado | Sustituye el `it.failing` |

## Reglas de la bitácora

Por cada tarea: fecha, herramienta, prompt, propuesta, decisión (aceptado/modificado/descartado), motivo y
evidencia de verificación. No copiar tokens ni credenciales personales. Registrar también cuando la IA se
equivocó y cómo se corrigió.
