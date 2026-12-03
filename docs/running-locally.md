# Ejecutar localmente

Requisitos verificados: Node 22.23.3 y pnpm 9.15.0. La base PostgreSQL del
proyecto ya estaba disponible en `localhost:5432`; en este worktree no se
ejecutaron comandos para levantarla ni detenerla.

Ejecutar desde la raíz del repositorio. La API y Prisma leen exclusivamente el
`.env` raíz; las variables exportadas en el proceso tienen prioridad.

## Instalar y comprobar

```bash
pnpm install
pnpm db:generate
pnpm build
pnpm lint
```

Resultados verificados: instalación sin errores, cliente Prisma 7.10.1 generado
sin modelos, build correcto de API y Web y lint correcto en ambas aplicaciones.
El esquema todavía no tiene modelos ni migraciones y no existe `db:load`.

## API

```bash
PORT=3002 pnpm dev:api
```

Se usó 3002 porque 3000 pertenece a otro proyecto. Sin `PORT`, el valor por defecto
es 3000. En otra terminal:

```bash
curl -i http://localhost:3002/health
```

Respuesta obtenida:

```text
HTTP/1.1 200 OK
{"status":"ok","database":"up"}
```

`GET /health` ejecuta `SELECT 1` mediante Prisma. Un fallo de consulta produce 503;
esa rama se comprobó con una consulta simulada que rechaza, sin interrumpir la base.

## Web

```bash
pnpm dev:web
```

En otra terminal:

```bash
curl -s -o /dev/null -w '%{http_code}' http://localhost:3001
```

Resultado obtenido: `200`. La página muestra «El catálogo está en construcción»;
todavía no hace llamadas a la API ni implementa autenticación.

Detener cada servidor propio con Ctrl+C en su terminal. Ambos servidores de esta
verificación se detuvieron al terminar.

## API en Docker (HU-E2)

Con la base existente saludable, construir y levantar solo la API (se verificó
en 3003 porque otros proyectos usan 3000 y 3002):

```bash
API_PORT=3003 docker compose --profile app up -d --no-deps --build api
docker compose --profile app ps
curl -i http://localhost:3003/health
curl -s "http://localhost:3003/auth/login?username=admin@prueba.local&password=Admin123!"
docker compose --profile app logs --no-color api
```

Resultados: API `healthy`, health 200 con `{"status":"ok","database":"up"}`,
login 200 con `accessToken` y arranque con tres migraciones encontradas y ninguna
pendiente. La imagen ejecuta `prisma migrate deploy` antes de `node dist/main.js`
como usuario `node`. Con el token de admin, `/products` devolvió 200 y 109 productos
existentes durante la verificación. La imagen construida ocupa 163.411.601 bytes.

El servicio `api` requiere el profile `app`; sin profile solo se selecciona `db`.
Se comprobó sin levantar ni recrear la base:

```bash
docker compose config --services
docker compose --profile app config --services
docker compose --dry-run up -d
```

Los dos primeros comandos devolvieron `db` y `db` más `api`, respectivamente.
El dry-run solo mostró acciones de `db`; `adminer` conserva su profile `tools`.
La conexión de la API usa `db:5432` y las variables `POSTGRES_*`; JWT y CORS usan
las variables del `.env` raíz con valores demo por defecto. `API_PORT` cambia el
puerto del host, y el contenedor escucha en 3000.

Al terminar se detuvo y eliminó únicamente el contenedor de API:

```bash
docker compose --profile app stop api
docker compose --profile app rm -f api
docker compose ps
docker inspect -f '{{.Created}}' prueba-upc-db
```

La base siguió `healthy` y su fecha de creación antes y después fue
`2026-12-03T16:10:25.911317933Z`.
