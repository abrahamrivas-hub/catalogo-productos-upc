# 015 · Spec a Codex: HU-E1 pruebas Jest de la API

- Fecha: 2026-12-03 (UTC-6)
- Autor: coordinador (Claude)
- Herramienta: Orca → codex
- Contexto: Extras, derivado del prompt 014

## Prompt

Tarea: HU-E1. Pruebas Jest de la API (auth, permisos y productos) con PrismaService mockeado, sin base de datos real, y `pnpm test` en la raíz.

Antes de empezar lee AGENTS.md, docs/conventions.md (secciones API y Pruebas), docs/architecture.md («Contrato HTTP»: el login devuelve `{ "accessToken": "<jwt>" }`, no `token`) y docs/decisiones.md. Tu rama sale de `dev` en 7f2af41; verifica con `git log --oneline -3` que ves `7f2af41` y `6216e41`. Trabajas en tu propia rama/worktree; solo commits ahí, sin push ni merge.

## Rutas permitidas

- `apps/api/test/**` y archivos `*.spec.ts` en `apps/api/src/**`.
- `apps/api/src/main.ts` solo para extraer la configuración global (CORS, `createValidationPipe()`, `HttpExceptionFilter`) a una función exportada, p. ej. `configureApp(app)` en `src/app.setup.ts`, que usen tanto `main.ts` como las pruebas. Sin cambiar comportamiento.
- `apps/api/package.json` (scripts) y `apps/api/jest.config.ts` / `apps/api/test/jest-e2e.json` si hace falta.
- `package.json` de la raíz: SOLO el script `test`.
- No añadas dependencias (`jest`, `ts-jest`, `@nestjs/testing` y `supertest` ya están). No toques `apps/web/`, `docs/`, `ia/`, Docker ni migraciones.

## Qué entregar

Pruebas HTTP con `@nestjs/testing` + `supertest` que levantan el `AppModule` real (guards, ValidationPipe y filtro reales vía `configureApp`) sustituyendo `PrismaService` con `overrideProvider` por un mock tipado (`jest.fn()` en `user.findUnique`, `product.findMany/findUnique/create/update/delete`, `category.findUnique`, `subcategory.findUnique`, `$connect/$disconnect`). `JWT_SECRET` de prueba fijado en el entorno del test; firma tokens admin y manager con `JwtService`. Cada prueba lleva un comentario de una línea que dice qué se prueba y qué se espera (conventions, Pruebas).

Casos mínimos, comprobando código y forma de error del contrato (`statusCode`, `error`, `message` como arreglo, `path`, `timestamp`):
1. Login correcto → 200 `{ accessToken }` (solo esa clave); el JWT decodificado lleva `sub`, `username`, `role` y `exp - iat = 8h`. Usa un hash bcrypt real generado en el test.
2. Login con clave mala y con usuario inexistente → 401 con el mismo mensaje «Usuario o contraseña incorrectos.»; sin parámetros → 400.
3. `GET /products` sin token → 401; con token alterado → 401; `X-Jwt-Secret` con un token firmado por otro secreto → 401.
4. Manager: `POST`, `PATCH` y `DELETE /products` → 403 y Prisma no recibe ninguna mutación (`create/update/delete` no llamados). Manager `GET /products` → 200.
5. Admin `POST /products`: sin obligatorios → 400 nombrando los campos; UPC de 11 dígitos y con letra → 400; subcategoría de otra categoría → 400 «subCategoryCode no pertenece a categoryCode»; campo extra (`addedBy`) → 400.
6. UPC duplicado: el mock de `product.create` (y de `update`) lanza `Prisma.PrismaClientKnownRequestError` con `code: 'P2002'` → 409 «upcCode ya existe».
7. `GET`, `PATCH` y `DELETE /products/:id` inexistente → 404; id `abc` → 400.
8. Admin crea → 201 con `addedBy`/`modifiedBy` del token y fechas UTC sin milisegundos; elimina → 204.
9. Un error inesperado del mock (p. ej. `findMany` lanza `Error('detalle privado')`) → 500 con «Error interno del servidor.» y sin «detalle privado» en la respuesta.

Raíz: script `"test": "pnpm --filter api test"` (y que `pnpm --filter api test` ejecute tanto las pruebas existentes del parser como las nuevas; si las nuevas van como e2e, que el script `test` de la api corra ambas configuraciones).

## Reglas

- Solo pnpm. Sin `any`. Comentarios: solo el de una línea por prueba y JSDoc breve.
- Commits pequeños en Conventional Commits en español: `refactor(api): extraer configuración global de la app`, `test(auth): ...`, `test(products): ...`, `build: agregar pnpm test en la raíz`. Nunca squash.
- No arranques la API ni toques Docker ni el puerto 3000/3002/3001. Las pruebas no deben abrir puertos fijos ni conectar a PostgreSQL.
- Si una prueba revela un bug real de la API, NO lo corrijas: deja la prueba marcada con `it.failing` o documentada y repórtalo al coordinador con el escenario.

## Evidencia (salida real en el reporte)

- `pnpm test` desde la raíz: salida completa con conteo de suites y pruebas.
- `pnpm --filter api build` y `pnpm --filter api lint` en verde.
- `git log --oneline` con tus commits.

## Reporte final

Commits, lista de casos cubiertos (archivo y nombre de la prueba), salida real, bugs encontrados y dudas. No afirmes nada que no hayas ejecutado.

## Resultado

Commits `432803a` (refactor `configureApp`), `5bc9a0e` (auth), `b4e04ea` (productos), `83ee84f` (`pnpm test` en la raíz). 45
pruebas; Codex marcó `addedBy` extra → 201 como bug con `it.failing`.

## Revisión

Modificado — no era un bug: `7f2af41` acepta la auditoría del Front y el servidor la ignora (D10). Se corrigió la prueba
con el prompt 018 y se alineó el contrato (`3686d97`).
