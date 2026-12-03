# Architecture

Cómo está armado. Lo marcado **pendiente** depende de `decisiones.md` y no se
implementa hasta que el candidato lo apruebe.

---

## Flujo

```
data/productos.csv ──(pnpm db:load)──▶ PostgreSQL ◀── API NestJS :3000 ◀── Web Next.js + antd :3001
```

- La carga es un comando CLI de la API (pendiente: CLI vs. endpoint `POST /load`).
- El Front solo habla con la API, a través de `src/lib/api.ts`.
- CORS: solo el origen del Front, `CORS_ORIGIN` (por defecto `http://localhost:3001`; admite varios separados por comas) (D13).

## Modelo

Una Categoría tiene muchas SubCategorías; una SubCategoría tiene muchos Productos;
un Producto pertenece a una sola SubCategoría.

| Tabla              | Columnas clave                                                                 |
| ------------------ | ------------------------------------------------------------------------------ |
| `categories`       | `code` PK                                                                      |
| `subcategories`    | `code` PK, `category_code` FK                                                  |
| `products`         | `id` PK propio, `source_id` (Id del CSV, no único; nulo si el producto se crea por la API), `upc_code` char(12) UNIQUE con CHECK de 12 dígitos, `upc_description`, `subcategory_code` FK, `date_added`, `updated_date`, `added_by`, `modified_by` |
| `users`            | `id`, `username` UNIQUE, `password_hash` bcrypt (D1), `role` (`admin`, `manager`) |
| staging de carga   | `load_runs` + `load_records`: cada registro del CSV con estado y motivo (D14)          |

El esquema se crea con migraciones de Prisma (`prisma migrate`, decisión D0c).

## Contrato HTTP

| Método | Ruta                                      | Rol            |
| ------ | ----------------------------------------- | -------------- |
| GET    | `/auth/login?username=&password=`         | —              |
| GET    | `/products`                               | admin, manager |
| GET    | `/products/:id`                           | admin, manager |
| POST   | `/products`                               | admin          |
| PATCH  | `/products/:id`                           | admin          |
| DELETE | `/products/:id` → 204 (D9)                | admin          |
| GET    | `/categories`                             | admin, manager |
| GET    | `/categories/:categoryCode/subcategories` | admin, manager |
| GET    | `/health`                                 | — (extra)      |

Producto en JSON (camelCase, fechas UTC ISO 8601 sin milisegundos):

```json
{ "id": 1, "upcCode": "795106933306", "upcDescription": "…",
  "categoryCode": "BEB", "subCategoryCode": "BEB-ENE",
  "dateAdded": "2025-11-26T17:03:38Z", "updatedDate": "2025-11-30T17:03:38Z",
  "addedBy": "dhernandez", "modifiedBy": "kmartinez" }
```

- `GET /products` devuelve el arreglo completo, sin paginar, ordenado por `id`.
- `POST` y `PATCH` reciben `upcCode`, `upcDescription`, `categoryCode`, `subCategoryCode`. Los tres códigos
  son obligatorios en ambos; `upcDescription` puede ir vacía. `POST` → 201, `PATCH` → 200, con el producto.
- Campos extra se rechazan con 400, salvo `token` (D8) y los de auditoría que envía el Front
  (`dateAdded`, `addedBy`, `updatedDate`, `modifiedBy`, HU-02 #7): se aceptan, pero el servidor los ignora y
  asigna fechas y usuario desde el token (D10).
- `GET /categories` → `[{ "code": "BEB" }]`. `GET /categories/:categoryCode/subcategories` →
  `[{ "code": "BEB-ENE", "categoryCode": "BEB" }]`; categoría inexistente → 404.

Login (D4, D5): `GET /auth/login?username=&password=` → 200
`{ "accessToken": "<jwt>" }`, tal como pide el PDF. El Front lee `username` y `role` del payload del JWT
y guarda el token en `localStorage` bajo la clave `accessToken`. Credenciales
incorrectas → 401 con el mensaje único «Usuario o contraseña incorrectos.»; faltan parámetros → 400. El JWT
es HS256, lo firma la API con `JWT_SECRET` (D2), expira según `JWT_EXPIRES_IN` (8h, D3) y lleva `sub`,
`username` y `role`. El header `X-Jwt-Secret` se ignora.

Token en las rutas protegidas: `Authorization: Bearer <jwt>`; en mutaciones también se acepta `token` en el
body (D8).

Error (toda respuesta no 2xx; `message` siempre es un arreglo de textos en español):

```json
{ "statusCode": 400, "error": "Bad Request", "message": ["upcCode es obligatorio"],
  "path": "/products", "timestamp": "2026-12-03T20:00:00Z" }
```

Códigos: 400 validación o id mal formado, 401 sin token o token inválido/expirado, 403 rol sin permiso,
404 no existe, 409 UPC duplicado (restricción UNIQUE, D11). Un 500 responde «Error interno del servidor.»
y el detalle queda solo en los logs (D6). Las query strings no se registran en logs (D4).

El contrato se cierra aquí **antes** de trabajar en paralelo. Cualquier cambio
posterior se hace primero en este archivo, en un commit propio.
