# Catálogo de Productos UPC

API en **NestJS** + Front en **Next.js** (Ant Design) + **PostgreSQL**. Carga el catálogo desde
`data/productos.csv` y permite consultarlo (rol `manager`) o administrarlo (rol `admin`).

## Requisitos

- Node.js 22 y pnpm 9 (`corepack enable` lo activa)
- Docker

## Instalación

```bash
git clone https://github.com/abrahamrivas-hub/catalogo-productos-upc.git
cd catalogo-productos-upc
pnpm install
pnpm db:up     # levanta PostgreSQL en Docker
pnpm db:load   # crea las tablas, carga el CSV y crea los usuarios
```

### ¿Solo tienes npm?

El proyecto es un monorepo de pnpm, así que `npm install` no instala las apps. No hace falta
instalar nada extra: antepón `npx pnpm@9.15.0` a cada comando de esta guía.

```bash
npx pnpm@9.15.0 install
npx pnpm@9.15.0 db:up
npx pnpm@9.15.0 db:load
npx pnpm@9.15.0 dev:api
npx pnpm@9.15.0 dev:web
```

O instálalo una vez con `npm install -g pnpm@9` y usa los comandos `pnpm` normales.

`pnpm db:load` muestra un resumen al terminar y se puede ejecutar varias veces sin duplicar datos.
Resultado esperado: **108 productos cargados, 1 duplicado, 1 conflicto y 10 rechazados = 120 filas**.

## Ejecutar

En dos terminales:

```bash
pnpm dev:api   # API  → http://localhost:3000
pnpm dev:web   # Web  → http://localhost:3001
```

Abre **http://localhost:3001** e inicia sesión.

## Usuarios de prueba

| Usuario                | Contraseña    | Rol     | Permisos                     |
| ---------------------- | ------------- | ------- | ---------------------------- |
| `admin@prueba.local`   | `Admin123!`   | admin   | Consultar, crear, editar y eliminar |
| `manager@prueba.local` | `Manager123!` | manager | Solo consultar               |

Ejemplo de login:

```bash
curl "http://localhost:3000/auth/login?username=admin@prueba.local&password=Admin123%21"
# → { "accessToken": "eyJhbGciOiJIUzI1NiIs..." }

curl -H "Authorization: Bearer <accessToken>" http://localhost:3000/products
```

## Variables de entorno

El archivo `.env` ya viene en el repositorio con valores de prueba; no hay que configurar nada.
Lo usan Docker, la API y la carga: `DATABASE_URL`, `JWT_SECRET`, `JWT_EXPIRES_IN` y `CORS_ORIGIN`.

## Otros comandos

| Comando                              | Qué hace                                         |
| ------------------------------------ | ------------------------------------------------ |
| `pnpm test`                          | Pruebas unitarias (Jest)                         |
| `pnpm db:load --dry-run`             | Muestra el análisis del CSV sin escribir nada    |
| `docker compose --profile app up -d` | Levanta también la API en Docker (en vez de `pnpm dev:api`) |

## Supuestos y decisiones

El PDF pide algunas prácticas inseguras o contradictorias. Se mantuvo la forma del contrato y se
implementó de forma segura. El detalle está en [`docs/decisiones.md`](docs/decisiones.md).

- **CSV:** el archivo no se modifica. Cada fila queda registrada con su estado; solo las válidas
  pasan al catálogo. Ante un UPC repetido gana el primero. Se rechazan UPC inválidos, fechas
  imposibles, campos obligatorios vacíos y subcategorías que no pertenecen a su categoría.
- **UPC:** se guarda como texto de 12 dígitos, no como número, porque hay códigos con cero inicial
  (`010433218194`).
- **Contraseñas:** se guardan con hash bcrypt, no en texto legible.
- **JWT:** lo firma la API con su propio secreto y expira (8 h). El header `X-Jwt-Secret` se ignora.
- **Login:** se mantiene `GET /auth/login`, con un mensaje de error genérico.
- **Eliminar:** `DELETE /products/:id`, con confirmación en el Front.
- **Auditoría:** las fechas y los usuarios de alta y modificación los asigna el servidor.
- **Errores:** respuestas en español; un error inesperado no expone detalles internos.
- **CORS:** solo acepta el origen del Front.
- **Carga:** se ejecuta por comando (`pnpm db:load`), no por un endpoint público.
