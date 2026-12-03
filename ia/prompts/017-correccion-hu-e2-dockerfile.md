# 017 · Corrección de revisión HU-E2 (a Codex)

- Fecha: 2026-12-03 (UTC-6)
- Autor: coordinador (Claude)
- Herramienta: Orca → codex (dispatch ctx_f99e11b6bc00)
- Contexto: HU-E2, revisión del prompt 016

## Prompt

Revisión del coordinador de HU-E2: una corrección antes de integrar, en tu misma rama.

El Dockerfile reescribe apps/api/package.json con un script de node y regenera el lockfile dentro de la imagen (`pnpm install --lockfile-only`). Es difícil de explicar en la defensa y la imagen deja de construirse con el lockfile versionado. Como dueño de dependencias te autorizo a tocar `apps/api/package.json` y `pnpm-lock.yaml` solo para esto:

1. Mueve `prisma` de devDependencies a dependencies en apps/api con pnpm (`pnpm remove -F api prisma && pnpm add -F api prisma@7.10.1`, misma versión exacta), commit `build(api): mover prisma a dependencies para migrate deploy en runtime` justificándolo en el mensaje.
2. En el Dockerfile quita el `RUN node -e ...` y el `pnpm install --lockfile-only`; deja `pnpm --filter api deploy --prod /runtime` sobre el lockfile versionado, y quita el comentario `# Prisma CLI...`. Commit `fix(api): construir la imagen con el lockfile versionado`.
3. Repite la verificación con las mismas reglas de seguridad de Docker de tu spec (solo `API_PORT=3003 docker compose --profile app up -d --no-deps --build api`, nada que recree db): build, `healthy`, `/health` 200, login 200 con accessToken, `GET /products` 200, logs de `migrate deploy`, `Created` de prueba-upc-db sin cambios, y al final `stop` + `rm -f api`. También `pnpm --filter api build` y `pnpm --filter api lint` en verde.

Reporta con worker_done la salida real y los hashes.

## Resultado

Commits `e4e3492` (`prisma` a dependencies, misma versión 7.10.1) y `9faadfa` (imagen con el lockfile versionado y
`pnpm deploy --prod`). Verificación repetida por el worker y por el coordinador desde el checkout principal.

## Revisión

Aceptado.
