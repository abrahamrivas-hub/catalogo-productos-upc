# 011 · Spec a Codex: Front de login, sesión, listado y detalle

- Fecha: 2026-12-03 (UTC-6)
- Autor: coordinador (Claude)
- Herramienta: Orca → codex
- Contexto: Fases 1-2, HU-02 (consulta), HU-03, HU-04; derivado del prompt 010

## Prompt

Tarea: Front de HU-03 y HU-04 (y la parte de consulta de HU-02) en apps/web con Next.js App Router + Ant Design v6: login, sesión en localStorage, logout, listado y detalle de productos. El rol manager no ve acciones de escritura. En paralelo, el coordinador implementa la API; no la toques.

Antes de empezar lee AGENTS.md, docs/conventions.md (sección Web), docs/project-structure.md y docs/architecture.md: la sección «Contrato HTTP» está CERRADA y es tu única fuente para rutas, JSON, errores y códigos. Si algo del contrato no te alcanza, pregunta al coordinador; no lo cambies ni lo supongas. Trabajas en tu propia rama/worktree; solo commits ahí, sin push ni merge.

## Rutas permitidas

- Solo `apps/web/**`. No toques `apps/api/`, `docs/`, `ia/`, `AGENTS.md`, `package.json` de la raíz ni el lockfile.
- No añadas dependencias: ya tienes antd, @ant-design/icons, @ant-design/nextjs-registry y @tanstack/react-query. Si de verdad falta una, pregunta.

## Qué entregar

1. `src/lib/api.ts`: único cliente HTTP. Base `process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000'`. Pone `Authorization: Bearer <token>`; parsea la forma de error del contrato (`message` es un arreglo); 401 → limpia la sesión y lleva a `/login`; 403 → mensaje «No tienes permiso para esta acción.». Funciones tipadas: `login`, `getProducts`, `getProduct`, `deleteProduct`.
2. `src/lib/session.ts`: guarda y lee `token` y `user` (`username`, `role`) en localStorage; `logout`. Nunca accedas a `window`/`localStorage` durante el render: solo en efectos o handlers.
3. `/login`: `Form` de antd con usuario y contraseña obligatorios, mensaje genérico del 401, redirige a `/products` al entrar. Si ya hay sesión, va a `/products`. La raíz `/` redirige a `/products` o `/login` según la sesión (sustituye la portada «en construcción»).
4. Layout autenticado para `/products/**`: sin sesión → `/login`. Cabecera con el usuario, su rol y botón «Cerrar sesión».
5. `/products`: `Table` de antd con TanStack Query, columnas UpcDescription, UpcCode, Categoría, SubCategoría, Fecha de alta y Fecha de modificación (fechas formateadas legibles; la descripción vacía se muestra como «—»), búsqueda/orden locales opcionales, y enlace a detalle. Estados de carga y error con componentes antd.
6. `/products/[id]`: `Descriptions` de antd con todos los campos, incluida la auditoría (`addedBy`, `modifiedBy`, fechas). 404 → `Result` «Producto no encontrado».
7. Acciones solo para `admin`: «Eliminar» con `Popconfirm` en el listado y en el detalle, que llama `DELETE /products/:id`, invalida la consulta y avisa con `App.useApp().message`. Para `manager` esos botones no se renderizan. NO construyas todavía crear ni editar (son la fase siguiente); no dejes botones o enlaces a rutas que no existen.
8. `apps/web/.env.example` con `NEXT_PUBLIC_API_URL=http://localhost:3000` (usa `git add -f` porque `.env*` está ignorado; ningún secreto).

## Reglas

- Ant Design v6 es la única UI: nada de Tailwind ni CSS con colores/tamaños sueltos; estilos con tokens del tema (`theme.useToken()` o el tema de `src/theme/`). Iconos con imports explícitos de `@ant-design/icons`.
- `'use client'` solo en las hojas interactivas; las páginas pueden ser Server Components que renderizan una hoja cliente (como `under-construction.tsx`). Borra `under-construction.tsx` si deja de usarse.
- Textos de UI en español; identificadores en inglés; sin `any`.
- Comentarios: solo un JSDoc breve o una línea en código realmente complejo.
- Commits pequeños en Conventional Commits en español con ámbito `web` (p. ej. `feat(web): agregar cliente HTTP y sesión`, `feat(web): agregar pantalla de login`, `feat(web): listar productos con antd`, `feat(web): mostrar detalle de producto`, `feat(web): eliminar producto como admin`). Nunca squash.
- Solo pnpm. No ejecutes Docker. El puerto 3000 es de otro proyecto: no lo toques.
- Si algo choca con AGENTS.md, con el contrato o con una decisión, detente y pregunta.

## Cómo probar

La API del coordinador quizá no esté lista cuando termines. Puedes probar contra la API real si responde en `http://localhost:3002` (`curl -s localhost:3002/auth/login?username=admin@prueba.local\&password=Admin123!`). Arranca tu web en otro puerto para no chocar con la del coordinador en 3001: `NEXT_PUBLIC_API_URL=http://localhost:3002 pnpm --filter web exec next dev -p 3011`. Si la API aún no tiene las rutas, no las simules en el código: reporta qué quedó sin probar de punta a punta. Detén al final lo que arranques.

## Evidencia (salida real en el reporte)

- `pnpm --filter web build` y `pnpm --filter web lint` en verde.
- Qué recorrido probaste de verdad (login admin, login manager, listado, detalle, eliminar, logout, 401 por token inválido) y cómo; lo que no pudiste probar, dilo.
- `git log --oneline` con tus commits.

## Reporte final

Commits, archivos clave, decisiones de UI que tomaste, lo probado y lo no probado, dudas. No afirmes nada que no hayas ejecutado.

## Resultado

Commits `775e428`, `04df25e`, `2de09a0`, `0fd584f`, `118a520`: cliente HTTP único, sesión en localStorage, login,
layout autenticado con logout, listado con las seis columnas, detalle con auditoría y eliminar con `Popconfirm`
solo para admin. Build y lint en verde. Codex lo probó en Chrome (Playwright headless, sin mocks) contra la API real:
admin y manager, eliminar desde listado y detalle con productos temporales, 404, logout, 401 con token alterado.

## Revisión

Aceptado tras revisión del coordinador. Integrado en `dev` (`482f87f`).
