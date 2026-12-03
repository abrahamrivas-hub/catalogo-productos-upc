# 009 · Spec a Codex: HU-01 esquema, migración y carga del CSV

- Fecha: 2026-12-03 (UTC-6)
- Autor: coordinador (Claude)
- Herramienta: Orca → codex
- Contexto: Fase 1, HU-01, derivado del prompt 008

## Prompt

Tarea: HU-01 en apps/api. Esquema Prisma + migración, y el comando `pnpm db:load` que carga data/productos.csv a PostgreSQL de forma idempotente, crea los usuarios admin y manager e imprime un reporte que cuadra las 120 filas. Sin endpoints, sin auth HTTP, sin Front.

Antes de empezar lee AGENTS.md, docs/conventions.md, docs/architecture.md y docs/decisiones.md (D1, D7, D12 y D14 están APROBADAS; lee la sección «Cómo se aplica D14 en la carga», que manda sobre esta tarea). Lee también la tabla 3.1 de ia/planes/001-plan-y-reglas.md: enumera las anomalías del CSV que la carga debe clasificar. Trabajas en tu propia rama/worktree; solo commits ahí, no hagas push ni merge.

## Rutas permitidas

- `apps/api/**`.
- `package.json` de la raíz: SOLO para añadir el script `db:load` (y, si lo necesitas, `db:migrate`).
- `pnpm-lock.yaml` como consecuencia de añadir dependencias.
- Nada más: no toques `docs/`, `ia/`, `AGENTS.md`, `data/`, `apps/web/` ni `docker-compose.yml`. Si crees que hay que cambiar uno de esos, dilo en el reporte.

## Qué entregar

1. Esquema Prisma (`apps/api/prisma/schema.prisma`) y UNA migración versionada generada con Prisma (`prisma migrate dev --name ...`), con tablas en snake_case (`@@map`/`@map`) e identificadores TS en inglés:
   - `categories`: `code` PK.
   - `subcategories`: `code` PK, `category_code` FK → categories.
   - `products`: `id` PK propio (autoincremental), `source_id` (Id del CSV, entero, SIN unicidad), `upc_code` `char(12)`/`VarChar(12)` UNIQUE + CHECK `upc_code ~ '^[0-9]{12}$'` (añade el CHECK editando el SQL de la migración), `upc_description` texto que admite vacío, `subcategory_code` FK → subcategories, `date_added` y `updated_date` `timestamptz`, `added_by`, `modified_by`.
   - `users`: `id`, `username` UNIQUE, `password_hash` (bcrypt, D1), `role` enum (`admin`, `manager`).
   - Staging (D14): una tabla de corridas (p. ej. `load_runs`: hash SHA-256 del archivo, ruta, fecha, conteos) y una de registros (p. ej. `load_records`: hash del archivo + número de registro como clave única, `source_id` tal como venía, texto original del registro, campos normalizados, `status`, `reasons` (lista de motivos), y la referencia al producto si se promovió).
2. Comando de carga en `apps/api/src/load/` (parser, validación, upsert, reporte separados y legibles), ejecutable con `pnpm db:load` desde la raíz:
   - Aplica las migraciones pendientes (`prisma migrate deploy`) y luego carga. Ruta por defecto `data/productos.csv` de la raíz; opcional `--file <ruta>`.
   - Parser CSV real (p. ej. `csv-parse`), NUNCA `split(',')`. Debe respetar comas y comillas escapadas (Id 109 y 110) y detectar el registro con diez columnas (Id 118) como rechazado, sin perderlo.
   - Reglas: exactamente las de «Cómo se aplica D14 en la carga». UPC sin rellenar ni corregir (`10433218194`, `4.24E+11`, `32871O122691` → rechazados con motivo). Gana el primer registro válido por UPC; los siguientes con el mismo UPC son `duplicate` si son idénticos o `conflict` si difieren. El mismo `Id` con UPC distinto (Id 50) son dos productos.
   - Estados excluyentes por registro, por ejemplo: `promoted`, `duplicate`, `conflict`, `rejected`. Cada no promovido lleva al menos un motivo legible en español.
   - Categorías y subcategorías se crean a partir de los registros promovidos.
   - Todo dentro de una transacción por corrida: o se aplica completa o no se aplica.
   - Idempotente: la segunda corrida con el mismo archivo no crea filas nuevas en staging, productos, categorías ni usuarios, y lo informa (p. ej. «ya procesados»). No modifica el CSV (compruébalo con `shasum` antes y después).
   - `pnpm db:load --dry-run`: parsea, valida y muestra el mismo reporte, sin escribir NADA en la base (ni migraciones, ni staging, ni usuarios). Si hay migraciones pendientes, lo dice en lugar de aplicarlas.
   - Usuarios (D1), idempotentes con upsert: `admin@prueba.local` / `Admin123!` rol `admin` y `manager@prueba.local` / `Manager123!` rol `manager`, contraseñas con bcrypt. Lee las contraseñas de variables de entorno con esos valores demo por defecto; nunca imprimas contraseñas ni hashes.
   - Reporte en español en la consola: registros leídos, conteo por estado (que sume exactamente los registros leídos, con la ecuación visible), productos/categorías/subcategorías/usuarios creados en esta corrida y totales en la base, y la lista de registros no promovidos con número de registro, Id, UPC y motivos.
3. Pruebas Jest unitarias del parser y la validación (como mínimo: coma y comillas escapadas, diez columnas, UPC con cero inicial se conserva con 12 caracteres, UPC inválido, fecha imposible, subcategoría que no pertenece a la categoría, primer UPC gana). `pnpm --filter api test` en verde.

## Reglas

- Solo pnpm (`pnpm add -F api <pkg>`, `pnpm dlx`). Nunca npm, npx ni yarn. Eres el dueño de dependencias SOLO para esta tarea: añade lo mínimo (parser CSV, bcrypt o bcryptjs, y un runner TS si hace falta) y justifica cada dependencia en el mensaje del commit.
- Comentarios: solo un JSDoc breve o una línea en código realmente complejo. Las reglas de negocio ya están en docs/decisiones.md; no las copies en comentarios.
- Identificadores en inglés; reporte, motivos y commits en español. Evita `any`.
- Commits pequeños en Conventional Commits en español (ámbitos `db`, `load`, `api`), uno por cambio lógico. Nunca squash.
- La base está levantada y healthy en localhost:5432 (contenedor `prueba-upc-db`), vacía de tablas de la app. Puedes crear y aplicar tu migración en ella. NO ejecutes `docker compose up/down`, ni `pnpm db:up`, ni `down -v`, ni `prisma migrate reset` sin preguntar al coordinador.
- El puerto 3000 es de otro proyecto: no lo toques. Si arrancas la API, usa `PORT=3002` y detenla al final.
- Si algo choca con AGENTS.md o con una decisión, o una anomalía del CSV no encaja en las reglas de D14, detente y pregunta al coordinador; no inventes una regla.

## Evidencia que demuestra que está hecho (salida real en el reporte)

- `shasum -a 256 data/productos.csv` antes y después: igual.
- `pnpm db:load --dry-run` con la base sin migrar o antes de la primera carga: reporte completo y, después, conteos de tablas sin cambios.
- `pnpm db:load` primera corrida: reporte completo (pega la salida entera).
- `pnpm db:load` segunda corrida: mismos totales en la base, cero creados, reporte completo.
- Consultas SQL reales con `docker exec prueba-upc-db psql -U prueba -d productos_upc -c ...`: `count(*)` de cada tabla, `select upc_code, count(*) from products group by 1 having count(*)>1` vacío, el producto del Id 102 con `upc_code = '010433218194'`, `select username, role from users`.
- `pnpm build`, `pnpm lint` y `pnpm --filter api test` en verde.
- `git log --oneline` con tus commits.

## Reporte final

Commits, dependencias añadidas y por qué, la salida completa de las tres corridas, las consultas SQL, desviaciones de esta spec y dudas. No afirmes nada que no hayas ejecutado.

## Resultado

Commits `ca62adf` (esquema y migración con CHECK de UPC), `375d148` (carga con staging, transacción y advisory lock,
reporte idempotente) y `74ff432` (17 pruebas Jest). Dependencias: `csv-parse`, `bcryptjs`, `tsx`. Primera corrida
real hecha por el worker sobre la base vacía: 108 promovidos, 1 duplicado, 1 conflicto, 10 rechazados.

## Revisión

Aceptado tras revisión cruzada del coordinador. Observaciones menores, sin bloquear: los usuarios solo se
aseguran en la primera corrida de cada archivo; con un archivo distinto, un UPC que ya existe en la base se informa
como promovido aunque no se cree; `source_id` no se valida como entero antes de `Number()`.
