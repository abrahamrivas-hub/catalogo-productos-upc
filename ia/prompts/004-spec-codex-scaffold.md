# 004 · Spec a Codex: scaffold de API, Web y conexión a PostgreSQL

- Fecha: 2026-12-03 (UTC-6)
- Autor: coordinador (Claude)
- Herramienta: Orca → codex
- Contexto: Fase 0, derivado del prompt 003

## Prompt

Tarea: inicializar el monorepo (pnpm workspaces), el scaffold de la API NestJS en apps/api con Prisma conectado al PostgreSQL de Docker, y el scaffold del Front Next.js + Ant Design v6 en apps/web. SIN lógica de negocio: ni modelos, ni auth, ni productos, ni carga del CSV.

Antes de empezar lee AGENTS.md, docs/conventions.md, docs/project-structure.md y docs/decisiones.md. Mandan sobre esta tarea. Trabajas en tu propia rama/worktree; solo commits ahí, no hagas push ni merge.

## Qué entregar

1. Raíz
   - `package.json` privado con `"packageManager": "pnpm@9.15.0"` y `engines.node >= 22`.
   - `pnpm-workspace.yaml` con `packages: [apps/*]`.
   - Scripts de raíz: `db:up` (`docker compose up -d --wait`), `dev:api`, `dev:web`, `build`, `lint` (ambos via `pnpm -r` o `--filter`), y `db:generate` (prisma generate de la api). NO crees `db:load` todavía.
   - Un único `pnpm-lock.yaml` en la raíz. Borra cualquier lockfile o `.git` que generen los CLIs dentro de apps/*.

2. apps/api (NestJS + TypeScript)
   - Scaffold con `pnpm dlx @nestjs/cli new` (o equivalente) sin git propio y con pnpm. Nombre de paquete `api`.
   - `@nestjs/config`: lee el `.env` de la RAÍZ del repo (es el único .env; no crees otro). Variables: `DATABASE_URL`, `PORT` (por defecto 3000).
   - Prisma (decisión D0c aprobada): `prisma` y `@prisma/client` en su versión estable actual; sigue la doc oficial de esa versión (si es Prisma 7: `prisma.config.ts`, generador y driver adapter de Postgres que corresponda). Esquema en `apps/api/prisma/schema.prisma`, datasource postgresql con `DATABASE_URL`. SIN modelos ni migraciones todavía.
   - `src/database/`: `PrismaModule` global + `PrismaService` que conecta al iniciar y desconecta al apagar.
   - `src/health/`: `GET /health` que hace `SELECT 1` vía Prisma y responde 200 `{ "status": "ok", "database": "up" }`; si la base no responde, 503. Es la prueba de conexión, nada más.
   - Quita el `AppController`/`AppService` de ejemplo del scaffold.
   - No configures CORS (D13 está pendiente), ni ValidationPipe, ni auth.

3. apps/web (Next.js App Router + TypeScript + Ant Design v6)
   - Scaffold con `pnpm create next-app` (o `pnpm dlx create-next-app`): TypeScript, App Router, `src/`, ESLint, SIN Tailwind. Nombre de paquete `web`.
   - Scripts `dev` y `start` en el puerto 3001 (`next dev -p 3001`, `next start -p 3001`).
   - Dependencias: `antd` v6, `@ant-design/icons`, `@ant-design/nextjs-registry`, `@tanstack/react-query` v5.
   - `src/app/layout.tsx` con `AntdRegistry`, `lang="es"`, metadata en español.
   - `src/theme/`: tema de antd (tokens) y un componente cliente `Providers` con un único `ConfigProvider` (theme + `locale` es_ES), `App` de antd y `QueryClientProvider`.
   - Página de inicio mínima con componentes antd (p. ej. `Result` o `Typography`) que diga en español que el catálogo está en construcción. Sin llamadas a la API todavía.
   - Elimina los estilos, fuentes e imágenes de ejemplo de create-next-app; no dejes colores ni tamaños sueltos en CSS. Nada de Tailwind ni otra librería de UI.

4. Docs
   - Actualiza `docs/running-locally.md` solo con los comandos que realmente ejecutaste y funcionaron.
   - NO toques `AGENTS.md`, `docs/decisiones.md`, `docs/architecture.md`, `ia/`, `data/` ni `docker-compose.yml`. El registro de prompts lo lleva el coordinador.

## Reglas

- Solo pnpm (`pnpm`, `pnpm dlx`, `pnpm add -F api|web`). Nunca npm, npx ni yarn. Si pnpm bloquea scripts de build (prisma, @nestjs/core, etc.), permite solo los necesarios en `pnpm-workspace.yaml` (`onlyBuiltDependencies`).
- Comentarios: solo un JSDoc breve o una línea en código realmente complejo.
- Identificadores en inglés; textos de UI y commits en español.
- Commits pequeños en Conventional Commits en español, uno por cambio lógico. Ejemplos: `build: configurar workspaces de pnpm`, `chore(api): generar scaffold de NestJS`, `feat(db): conectar la API a PostgreSQL con Prisma`, `feat(api): agregar GET /health con prueba de base de datos`, `chore(web): generar scaffold de Next.js`, `feat(web): configurar Ant Design v6 y TanStack Query`, `docs: actualizar running-locally`. Nunca squash.
- La base YA está levantada y healthy en localhost:5432 (contenedor `prueba-upc-db`, levantado desde el checkout principal). NO ejecutes `docker compose up/down` ni `pnpm db:up` desde tu worktree, y jamás `down -v`.
- El puerto 3000 está ocupado por otro proyecto: NO lo detengas ni mates procesos ajenos. Prueba la API con `PORT=3002`. Detén al final solo los procesos que tú arrancaste (API en 3002 y web en 3001).
- Si algo choca con AGENTS.md o con una decisión pendiente, detente y pregunta al coordinador.

## Evidencia que demuestra que está hecho (incluye la salida real en tu reporte)

- `pnpm install` en la raíz sin errores; `find . -name '*lock*' -not -path '*/node_modules/*'` muestra solo `./pnpm-lock.yaml`.
- `pnpm build` y `pnpm lint` en verde para api y web.
- `PORT=3002 pnpm dev:api` (o `start` del build) y `curl -i http://localhost:3002/health` → 200 con `database: up`.
- `pnpm dev:web` y `curl -s -o /dev/null -w '%{http_code}' http://localhost:3001` → 200.
- `git log --oneline` con tus commits.

## Reporte final

Commits, versiones instaladas (NestJS, Prisma, Next.js, React, antd, TanStack Query), comandos ejecutados con su resultado real, cualquier desviación de esta spec y por qué, y dudas abiertas. No afirmes nada que no hayas ejecutado.

## Resultado

Codex entregó 9 commits (`f4db5cd`..`ab519ba`): workspaces pnpm, NestJS 12 + Prisma 7.10.1 (`prisma.config.ts`,
`prisma-client`, `@prisma/adapter-pg`), `GET /health` (200/503), Next.js 16.5 + antd 6.7 + TanStack Query 5 en :3001,
`docs/running-locally.md`. Evidencia del worker: install, build y lint en verde; `/health` → 200 en :3002; web → 200 en :3001;
503 comprobado con consulta simulada (no con la base caída).
Desviaciones justificadas: Prisma 7.10.1 fijo porque `latest` es 8.0.0-rc; se quitaron `cacheComponents` y
`partialPrefetching` del scaffold de Next porque rompían el prerender con antd; ESLint 9 porque los plugins de Next
no aceptan la 10; se retiró `@nestjs/mau`.

## Revisión

Modificado — en la revisión del coordinador se detectó un import interno de antd (`antd/es/typography/Title`) y
README generados por los CLIs; se corrigieron con el prompt 005. Se conservaron `apps/*/AGENTS.md` de los CLIs
(pendiente de decisión del candidato).
