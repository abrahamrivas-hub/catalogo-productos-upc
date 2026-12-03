# Conventions

Las reglas que no se negocian, con el razonamiento solo donde cambia lo que harías.

---

## Idioma

- **Identificadores de código en inglés** (`ProductsService`, `upcCode`,
  `subCategoryCode`). Los nombres de campo de la API siguen el PDF en camelCase.
- **Español** en: mensajes de commit, documentación, textos de la UI, mensajes
  de error que ve el usuario y la carpeta `ia/`. El evaluador lee en español.

## Comentarios

**Dos tipos y nada más.**

1. **Un bloque JSDoc** en una función, tipo o módulo: qué es y qué hace.
2. **Una línea que aclare código realmente complejo**, donde el código no puede
   decirlo solo.

Fuera, y a dónde va cada cosa:

| Fuera                                           | Dónde va                   |
| ----------------------------------------------- | -------------------------- |
| Una regla de negocio o un requisito del PDF     | `docs/decisiones.md`       |
| Por qué se tomó una decisión, quién, cuándo     | `docs/decisiones.md`       |
| Una tarea, un TODO, algo pendiente              | El plan en `ia/planes/`    |
| Una ruta a otro archivo o documento             | En ningún lado: se borra   |

Por defecto, ningún comentario. Un buen nombre vale más que cualquier comentario.

## Paquetes

1. **pnpm solo.** `pnpm add -F api <pkg>`, `pnpm --filter web dev`,
   `pnpm dlx <cli>`. Nunca `npm`, `npx` ni `yarn`.
2. Un único `pnpm-lock.yaml` en la raíz. Si aparece un `package-lock.json` o un
   lockfile dentro de `apps/*`, se borra.
3. Solo el dueño de dependencias (el coordinador, salvo que asigne otra cosa)
   agrega o quita paquetes. Cada dependencia nueva se justifica en el commit.

## API (NestJS)

1. Un módulo por dominio: `auth`, `products`, `categories`, `load`, `health`.
2. Controladores delgados; la lógica en servicios.
3. `ValidationPipe` global con `whitelist: true` y `transform: true`. DTOs con
   `class-validator`, con mensajes en español que nombren el campo.
4. Validación del UPC: `^\d{12}$`. Obligatorios al crear y editar: `upcCode`,
   `categoryCode`, `subCategoryCode`.
5. «La SubCategoría pertenece a la Categoría» se valida en el servicio → 400.
6. Un filtro global de excepciones produce la forma de error única del contrato
   (ver `architecture.md`). Duplicado → 409, inexistente → 404.
7. Autorización con guards: `JwtAuthGuard` + `RolesGuard` + decorador `@Roles()`.
8. Fechas: se guardan como `timestamptz` y se serializan en UTC ISO 8601 sin
   milisegundos (`2026-01-15T14:30:00Z`).
9. Configuración solo desde variables de entorno (`@nestjs/config`). Nada de
   valores sensibles escritos en el código.
10. Tipos: evitar `any`; acotar `unknown` cuando el dato es dinámico.

## Web (Next.js + Ant Design v6)

1. **Ant Design v6 es la única librería de UI.** Componentes de `antd`, iconos de
   `@ant-design/icons` con imports explícitos. Sin Tailwind ni otra librería.
2. `AntdRegistry` de `@ant-design/nextjs-registry` en el layout raíz, para que el
   SSR del App Router no parpadee sin estilos.
3. Un único `ConfigProvider` con el tema (tokens) y `locale` `es_ES`. Colores,
   tamaños y radios salen de los tokens del tema, nunca de valores sueltos.
4. Mensajes al usuario con `App` de antd (`message`, `notification`, `modal`); la
   confirmación de borrado con `Modal.confirm` o `Popconfirm`.
5. Formularios con `Form` de antd y sus `rules`. Los errores 400/409 de la API se
   muestran en el campo que corresponde.
6. Tablas con `Table` de antd. Columnas obligatorias: UpcDescription, UpcCode,
   Categoría, SubCategoría, fecha de alta y fecha de modificación.
7. Todas las llamadas HTTP pasan por un único cliente en `src/lib/api.ts`:
   pone los headers, el token y traduce 401 (cerrar sesión) y 403 (mensaje).
8. Estado del servidor con TanStack Query; sesión en `src/lib/session.ts`.
9. `'use client'` solo en las hojas interactivas. Nada de `window` ni
   `localStorage` durante el render: solo en efectos o handlers.
10. Variables de entorno del Front: `process.env.NEXT_PUBLIC_*`, y nunca un secreto.
11. El rol `manager` no ve crear, editar ni eliminar; aun así la API lo bloquea.

## Commits

```
feat(products): crear endpoint POST /products con validación de obligatorios
feat(auth): agregar login con JWT HS256
fix(web): mostrar error cuando el UpcCode ya existe
docs(ia): registrar prompt 004 y decisión sobre el UPC
```

- Tipos: `feat`, `fix`, `refactor`, `test`, `docs`, `chore`, `build`.
- Ámbitos: `api`, `web`, `load`, `auth`, `products`, `categories`, `db`, `ia`, `docs`.
- Un commit es un cambio lógico. Máximo 20–40 minutos de trabajo sin commit.
- Ramas: `feat/<ámbito>-<tarea>`, `fix/…`, `chore/…`, `docs/…`.
- Integración a `main`: merge commit (`gh pr merge --merge`) o rebase. **Nunca squash.**
- `main` siempre compila. Antes de integrar: `pnpm build` y `pnpm lint` en verde.

## Pruebas

- Jest en la API (HU-E1): campos obligatorios, UPC único, login y permisos por rol.
- Un comentario de prueba dice qué se prueba y qué se espera, no por qué lo quiere
  el negocio.
- Solo se documentan comandos realmente ejecutados y su resultado real.
