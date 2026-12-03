# AGENTS.md

La versión corta, para agentes de código (Claude, Codex y workers de Orca). Todo
lo de aquí está desarrollado en [`docs/`](./docs/README.md); nada más es
documentación de este repositorio.

| Necesito                         | Leer                                                     |
| -------------------------------- | -------------------------------------------------------- |
| Cómo está armado                 | [docs/architecture.md](./docs/architecture.md)           |
| Para qué es cada carpeta         | [docs/project-structure.md](./docs/project-structure.md) |
| Cómo se escribe código aquí      | [docs/conventions.md](./docs/conventions.md)             |
| Cómo levantarlo                  | [docs/running-locally.md](./docs/running-locally.md)     |
| Por qué el código hace _eso_     | [docs/decisiones.md](./docs/decisiones.md)               |
| Cómo se reparte el trabajo con IA | [docs/orquestacion.md](./docs/orquestacion.md)           |

Requisitos originales: `PruebaTecnica_Productos_UPC.pdf` (fuera del repo) y
`data/productos.csv`. Plan inicial: `ia/planes/001-plan-y-reglas.md`.

## El producto

Prueba técnica «Catálogo de Productos UPC». Un CSV se carga a PostgreSQL en
Categorías → SubCategorías → Productos; una API gestiona los productos y un Front
permite a usuarios autenticados consultarlos (rol `manager`) o administrarlos
(rol `admin`). Obligatorio: HU-01 a HU-04. Extras (HU-E1..E3) solo después.

**Entrega: antes de las 10:00 p. m. hora de El Salvador (UTC-6).** Los commits
posteriores no cuentan. Después hay una defensa con un cambio en vivo: no se
integra código que el candidato no pueda explicar.

## Stack

| Capa           | Tecnología                                                   |
| -------------- | ------------------------------------------------------------ |
| API            | NestJS + TypeScript, REST, puerto 3000 (`PORT` configurable) |
| ORM            | **Prisma** (decisión D0c), uno solo                          |
| Base de datos  | PostgreSQL 16 del `docker-compose.yml` entregado             |
| Web            | Next.js (App Router) + React + TypeScript, puerto 3001       |
| UI             | **Ant Design v6** (`antd`, `@ant-design/icons`, `@ant-design/nextjs-registry`) |
| Estado servidor | TanStack Query v5                                           |
| Pruebas        | Jest (API)                                                   |
| Paquetes       | **pnpm** workspaces, un único `pnpm-lock.yaml` en la raíz    |

## Las reglas que más se rompen

1. **Solo pnpm.** Nunca npm ni yarn. Ni `npm install`, ni `npx`: `pnpm`, `pnpm dlx`,
   `pnpm --filter <app>`. Un solo lockfile, en la raíz.
2. **Ant Design v6 es la capa de UI.** Nada de Tailwind, Bootstrap, CSS-in-JS
   propio ni otra librería de componentes. Estilos visuales con el tema de antd
   (`ConfigProvider` + tokens), nunca colores o tamaños sueltos (`#1F2224`, `13px`).
3. **Cada prompt del candidato se guarda en `ia/prompts/`** antes de actuar,
   textual, en un `.md` propio (ver [docs/orquestacion.md](./docs/orquestacion.md)).
   Es el 15 % de la nota.
4. **Una propuesta no es una decisión.** Las contradicciones del PDF (seguridad,
   CSV, UPC numérico, token sin expiración, `X-Jwt-Secret`, borrado por GET) se
   resuelven solo con lo aprobado en `docs/decisiones.md`. Si no está aprobado,
   preguntar; nunca implementar en silencio una alternativa al requisito literal.
5. **El CSV original no se toca** y ninguna fila se pierde en silencio. Se parsea
   con un parser CSV real, nunca con `split(',')`.
6. **El UPC es texto de 12 dígitos**, no un número: `010433218194` existe en el CSV.
7. **Los permisos se aplican en la API**, no solo ocultando botones. `manager`
   recibe 403 en cualquier mutación.
8. **Commits pequeños en Conventional Commits, en español.** Integración con merge
   commit o rebase; **nunca squash** (el historial es el 15 % de la nota). Nunca
   fabricar historial retroactivo.
9. **Un dueño por carpeta a la vez.** Un solo dueño para dependencias, lockfile y
   migraciones. Nadie cambia el contrato HTTP ni el modelo sin pasar por el
   coordinador.
10. **Comentarios: un JSDoc o una línea que aclare código complejo, nada más.**
    Las reglas de negocio y el porqué van en `docs/decisiones.md`, no en el código.
11. **No tocar lo ajeno.** No matar procesos de otros proyectos (el puerto 3000
    suele estar ocupado), no `docker compose down -v`, no publicar ni desplegar.

## Dónde ocurre el trabajo

```
apps/api/      NestJS: carga del CSV, auth, productos, categorías
apps/web/      Next.js + antd: login, listado, detalle, formularios
data/          productos.csv original, sin modificar
docs/          este índice y sus documentos
ia/            prompts, planes y bitácora de uso de IA (entregable obligatorio)
```

## Antes de decir que funciona

```bash
pnpm db:up                 # PostgreSQL healthy
pnpm db:load && pnpm db:load   # segunda corrida: mismos conteos, sin duplicados
pnpm build && pnpm lint    # verde en api y web
pnpm test                  # si ya existe HU-E1
```

Probar de verdad con `curl` o navegador, con **admin y con manager**: sin token
→ 401, id inexistente → 404, faltan obligatorios → 400, UPC repetido → 409,
mutación como manager → 403. Informar qué se ejecutó y qué salió; nunca afirmar
que algo pasó sin ejecutarlo.
