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
- CORS: pendiente (el PDF pide cualquier origen).

## Modelo

Una Categoría tiene muchas SubCategorías; una SubCategoría tiene muchos Productos;
un Producto pertenece a una sola SubCategoría.

| Tabla              | Columnas clave                                                                 |
| ------------------ | ------------------------------------------------------------------------------ |
| `categories`       | `code` PK                                                                      |
| `subcategories`    | `code` PK, `category_code` FK                                                  |
| `products`         | `id` PK propio, `source_id` (Id del CSV, no único), `upc_code` char(12) UNIQUE con CHECK de 12 dígitos, `upc_description`, `subcategory_code` FK, `date_added`, `updated_date`, `added_by`, `modified_by` |
| `users`            | `id`, `username` UNIQUE, credencial (pendiente: hash o texto), `role` (`admin`, `manager`) |
| staging de carga   | pendiente: registros del CSV con estado y motivo, para no perder filas          |

El esquema se crea con migraciones de Prisma (`prisma migrate`, decisión D0c).

## Contrato HTTP

| Método | Ruta                                      | Rol            |
| ------ | ----------------------------------------- | -------------- |
| GET    | `/auth/login?username=&password=`         | —              |
| GET    | `/products`                               | admin, manager |
| GET    | `/products/:id`                           | admin, manager |
| POST   | `/products`                               | admin          |
| PATCH  | `/products/:id`                           | admin          |
| —      | eliminar (pendiente: `DELETE /products/:id` o `GET /products/:id/delete`) | admin |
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

Error (toda respuesta no 2xx):

```json
{ "statusCode": 400, "error": "Bad Request", "message": ["upcCode es obligatorio"],
  "path": "/products", "timestamp": "2026-12-03T20:00:00Z" }
```

Códigos: 400 validación, 401 sin token o token inválido, 403 rol sin permiso,
404 no existe, 409 UPC duplicado.

Pendientes de autenticación: uso de `X-Jwt-Secret`, expiración del token, token
en body en mutaciones, mensaje de login fallido, detalle técnico en errores 500.

El contrato se cierra aquí **antes** de trabajar en paralelo. Cualquier cambio
posterior se hace primero en este archivo, en un commit propio.
