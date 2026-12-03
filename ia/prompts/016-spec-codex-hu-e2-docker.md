# 016 · Spec a Codex: HU-E2 API en Docker

- Fecha: 2026-12-03 (UTC-6)
- Autor: coordinador (Claude)
- Herramienta: Orca → codex
- Contexto: Extras, derivado del prompt 014

## Prompt

Tarea: HU-E2. Empaquetar la API en Docker y añadirla a `docker-compose.yml` como servicio `api` bajo el profile `app`, con `GET /health` como healthcheck. `docker compose up -d` (sin profile) debe seguir levantando SOLO `db`.

Antes de empezar lee AGENTS.md, docs/running-locally.md, docs/architecture.md y docs/decisiones.md. Tu rama sale de `dev` en 7f2af41. Trabajas en tu propia rama/worktree; solo commits ahí, sin push ni merge.

## Rutas permitidas

- `apps/api/Dockerfile` (nuevo), `.dockerignore` en la raíz (nuevo), `docker-compose.yml` (solo añadir el servicio `api`; no cambies `db` ni `adminer`), `docs/running-locally.md` (solo con comandos que ejecutaste y funcionaron), y `.env.example`/`.env` solo si hace falta una variable nueva con valor demo.
- No toques `apps/api/src/**`, `apps/web/`, `package.json` de la raíz, el lockfile, `ia/` ni `AGENTS.md`. No añadas dependencias. Si crees que hace falta tocar código de la API, pregunta.

## Qué entregar

1. `apps/api/Dockerfile` multi-stage, contexto = raíz del repo (es un workspace pnpm con un único lockfile): Node 22 alpine, pnpm vía corepack en la versión de `packageManager`, `pnpm install --frozen-lockfile` filtrado a la api, `prisma generate` + `nest build`, imagen final solo con lo necesario para ejecutar, usuario no root. Al arrancar aplica `prisma migrate deploy` y luego `node` sobre el `main` compilado (comprueba la ruta real de `dist`).
2. Servicio `api` en `docker-compose.yml`: `profiles: ["app"]`, `build` con `context: .` y `dockerfile: apps/api/Dockerfile`, `depends_on: db: condition: service_healthy`, variables `DATABASE_URL` apuntando a `db:5432` (construida con las variables `POSTGRES_*` existentes), `JWT_SECRET`, `JWT_EXPIRES_IN`, `CORS_ORIGIN` y `PORT=3000` desde `.env` con valores por defecto demo, puerto publicado `${API_PORT:-3000}:3000`, `healthcheck` que pida `http://localhost:3000/health` desde dentro del contenedor (wget o node, lo que exista en la imagen) con intervalos razonables, y `restart: unless-stopped`.
3. `.dockerignore` que excluya `node_modules`, `dist`, `.next`, `.git`, `coverage`, `apps/web`, el PDF y `src/generated`.
4. `docs/running-locally.md`: sección breve «API en Docker (HU-E2)» con los comandos verificados.

## Reglas IMPORTANTES de seguridad con Docker

- La base `prueba-upc-db` está corriendo y tiene datos (108 productos) creados desde el checkout principal. Tu worktree tiene otra ruta, y el bind `./data` de `db` apunta a otra carpeta: si `db` se recrea desde tu worktree, se reinicia la base del equipo. Por eso:
  - NUNCA ejecutes `docker compose up -d` sin `--no-deps`, ni `docker compose down`, ni `down -v`, ni `pnpm db:up`, ni `docker compose rm db`.
  - Para levantar la API usa exactamente `API_PORT=3003 docker compose --profile app up -d --no-deps --build api` (el puerto 3000 es de otro proyecto y el 3002 lo usa la API de desarrollo del coordinador; no los toques).
  - Para demostrar que sin profile solo se levanta `db`, usa `docker compose config --services` (sin y con `--profile app`) y `docker compose --dry-run up -d`; no lo ejecutes de verdad.
- Al terminar: `docker compose --profile app stop api` y `docker compose --profile app rm -f api`. No borres imágenes ni volúmenes ajenos.

## Evidencia (salida real en el reporte)

- `docker compose config --services` → solo `db` (y `adminer` no aparece sin su profile); con `--profile app` → incluye `api`.
- Salida del `--dry-run` sin profile mostrando que no crea `api`.
- `docker build`/`up --build` correcto; `docker compose --profile app ps` con `api` en estado `healthy`; `docker inspect --format '{{json .State.Health}}' <contenedor api>`.
- Desde el host: `curl -i http://localhost:3003/health` → 200 y `curl -s "http://localhost:3003/auth/login?username=admin@prueba.local&password=Admin123!"` → 200 con `accessToken`; `GET /products` con ese token → 200 con 108 productos (o los que haya).
- Logs del arranque del contenedor mostrando `migrate deploy` sin migraciones pendientes.
- `docker compose ps` al final: `prueba-upc-db` sigue `healthy` y no fue recreado (compara `docker inspect -f '{{.Created}}' prueba-upc-db` antes y después).
- `git log --oneline` con tus commits (Conventional Commits en español: `build(api): agregar Dockerfile multi-stage`, `build: agregar servicio api al compose bajo el profile app`, `docs: documentar la API en Docker`). Nunca squash.

## Reporte final

Commits, tamaño de la imagen, salida real de todo lo anterior, desviaciones y dudas. No afirmes nada que no hayas ejecutado. Si algo choca con estas reglas, detente y pregunta.

## Resultado

Commits `56f9885` (Dockerfile), `92c4a33` (servicio `api` bajo `app`), `05176e8` (running-locally). Verificado por el worker
con `--no-deps` en :3003, `healthy`, `db` sin recrear.

## Revisión

Modificado — el Dockerfile reescribía `package.json` y regeneraba el lockfile dentro de la imagen; se corrigió con el prompt 017.
