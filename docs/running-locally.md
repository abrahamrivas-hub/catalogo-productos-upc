# Running locally

Requisitos: Node 22 LTS, pnpm 9+, Docker (Colima o Docker Desktop).

```bash
pnpm install
pnpm db:up                 # docker compose up -d --wait → servicio db (healthy)
pnpm db:load               # migraciones + carga del CSV + usuarios de prueba
pnpm dev:api               # http://localhost:3000
pnpm dev:web               # http://localhost:3001
```

Si el puerto 3000 está ocupado por otro proyecto, no lo detengas desde un agente:
`PORT=3002 pnpm dev:api` y ajusta `NEXT_PUBLIC_API_URL` en el Front.

Comprobar la base:

```bash
docker compose ps
docker exec -it prueba-upc-db psql -U prueba -d productos_upc -c "select 1"
```

Si Docker no está corriendo: `colima start`. Nunca `docker compose down -v` sin
que el candidato lo pida: borra los datos.

Usuarios de prueba: `admin@prueba.local / Admin123!` (admin) y
`manager@prueba.local / Manager123!` (manager).

Este documento se completa con los comandos reales a medida que existan; el
README del proyecto los repite para el evaluador.
