# Orquestación

Cómo se reparte el trabajo entre Claude, Codex y Orca, y cómo queda registrado.

---

## Roles

| Agente | Responsabilidad                                                                                          |
| ------ | -------------------------------------------------------------------------------------------------------- |
| Candidato | Decide supuestos y aprueba `docs/decisiones.md`. Revisa e integra.                                   |
| Claude | Coordinador en Orca: planifica, despacha, revisa diffs, integra ramas. Implementa el scaffold, el Front (Next.js + antd) y la integración API↔Front. Mantiene `ia/` y el README. |
| Codex  | Diseño técnico y backend crítico: contrato, modelo y migraciones, carga del CSV, autenticación y roles, filtro de errores, pruebas Jest. Revisa el código de Claude. |

Revisión cruzada: nada entra a `main` sin que lo revise el otro agente.

## Reglas para workers

1. Cargar la guía de Orca instalada antes de despachar. No inventar comandos,
   flags ni IDs de agente: consultarlos.
2. Cada tarea define objetivo, rutas permitidas, criterios de aceptación (HU-xx #n)
   y comando de verificación.
3. Cada worker trabaja en su propia rama o worktree y solo en sus rutas.
4. Al terminar: commits hechos, `pnpm build` en verde, y un resumen con lo hecho,
   las dudas y lo que no hizo.
5. Si una tarea choca con `AGENTS.md` o con una decisión pendiente: detenerse y
   preguntar.

## Registro de prompts — obligatorio

**Cada mensaje que el candidato escribe a un agente se guarda antes de actuar**,
y también cada prompt que el coordinador envía a un worker.

- Ruta: `ia/prompts/NNN-tema-corto.md`, numeración correlativa de tres dígitos
  (la siguiente al número más alto que ya exista).
- Formato:

```markdown
# NNN · Tema corto

- Fecha: 2026-12-03 15:40 (UTC-6)
- Autor: candidato | coordinador (Claude) | worker (Codex)
- Herramienta: Claude Code | Codex | Orca → <agente>
- Contexto: fase o HU

## Prompt

<texto textual, sin resumir ni corregir>

## Resultado

<qué produjo, archivos o commits>

## Revisión

Aceptado | Modificado | Descartado — motivo.
```

- Se guarda el texto **textual**. Si contiene una credencial personal o un token,
  se reemplaza por `[REDACTADO]`; las credenciales demo del PDF pueden quedar.
- El agente que recibe el prompt lo guarda y lo commitea junto con su trabajo
  (`docs(ia): registrar prompt NNN`). Si dos agentes podrían crear el mismo número,
  lo crea el coordinador.
- Planes y diseños generados van a `ia/planes/NNN-tema.md`.
- `ia/README.md` lleva la bitácora: herramientas usadas, cómo se repartió el
  trabajo y la tabla **Aceptado / Modificado / Descartado + por qué**, incluidos
  los errores de la IA que se corrigieron.

## Fases

| Fase | Qué                                                                  | Quién           |
| ---- | -------------------------------------------------------------------- | --------------- |
| 0    | Git, pnpm workspaces, scaffolds de `apps/api` y `apps/web` con antd, Docker | Claude    |
| 0    | Contrato, modelo, política de carga y decisiones pendientes (solo docs) | Codex (paralelo) |
| —    | **Gate:** el candidato aprueba `docs/decisiones.md`                  | Candidato       |
| 1    | HU-01: esquema, migraciones, carga idempotente, usuarios             | Codex           |
| 1    | Front: layout antd, `lib/api.ts`, sesión, login                      | Claude          |
| 2    | HU-03: login, JWT, guards, roles, errores                            | Codex           |
| 2    | HU-02/04: listado y detalle                                          | Claude          |
| 3    | HU-02: CRUD en la API y categorías de solo lectura                   | Codex           |
| 3    | Formularios, eliminar con confirmación, selects dependientes         | Claude          |
| 4    | Prueba integral con admin y manager, README, `ia/`                   | Claude          |
| 5    | Extras: E3 → E1 → E2                                                 | Ambos           |

Si al 70 % del tiempo disponible HU-01 a HU-04 no están completas y probadas, se
congelan los extras.
