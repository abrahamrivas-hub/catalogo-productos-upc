# Uso de inteligencia artificial

Usé IA durante toda la prueba, pero no le dejé las decisiones. Yo definí qué se construía y cómo, y  
aprobé cada decisión. La IA propuso, implementó y revisó, y yo verifiqué cada entrega antes de  
integrarla: en el navegador, con POSTMAN y con las pruebas.

## Herramientas

| Herramienta | Para qué la usé                                                                                              |
| ----------- | ------------------------------------------------------------------------------------------------------------ |
| **Orca**    | Repartir tareas entre Claude y Codex, cada uno en su propia rama, y pasar preguntas y respuestas entre ellos |

## Cómo trabajé

1. **Primero entender, después programar.** Pedí analizar el PDF y el CSV antes de escribir código.
   De ahí salió la lista de trampas del CSV y de requisitos inseguros o contradictorios
   (`planes/001-plan-y-reglas.md`).
2. **Reglas claras para los agentes.** `AGENTS.md` y `docs/` fijan el stack (pnpm, Ant Design v6,
   Prisma), las convenciones, un dueño por carpeta y la regla de no implementar nada sin aprobar.
3. **Decidir antes de delegar.** Cada contradicción del PDF se convirtió en una decisión (D0–D14 en
   `docs/decisiones.md`), y yo la aprobé antes de que alguien la implementara.
4. **Coordinador y worker.** Claude coordinaba y escribía las especificaciones; Codex implementaba
   en su rama. Al terminar, el otro agente revisaba el trabajo (revisión cruzada) y yo integraba a
   `dev` con merge commit, nunca squash.
5. **Probar yo mismo.** No di nada por bueno porque un agente dijera «listo». Lo probé en el
   navegador con admin y manager, con curl contra la API y con `pnpm test`.

Además, una parte la hice directamente con Claude Code, sin orquestar: los formularios de crear y
editar con sus validaciones, el arreglo del login, el buscador con filtro y paginación, las mejoras
visuales y el README.

## Qué acepté, modifiqué y descarté

| # | Qué propuso la IA | Decisión | Por qué |
| - | ----------------- | -------- | ------- |
| 001 | Plan inicial, reglas y verificación del entorno (Codex) | Aceptado | Detectó bien las contradicciones del PDF y las trampas del CSV |
| 002 | Primer `AGENTS.md` | Modificado | Lo reorganicé con el formato que ya uso en otro proyecto, con pnpm y Ant Design v6 |
| 003 | Scaffold de API y Web sin ORM definido | Modificado | Elegí Prisma (D0c) |
| 004–005 | Scaffold de Codex | Modificado | La revisión encontró un import interno de antd y README sobrantes |
| 006 | Poner `"use client"` en `page.tsx` para que compilara | Descartado | Rompe la convención; moví ese pedazo a un componente cliente |
| 007 | Integrar el scaffold y borrar los README sueltos | Aceptado | Un solo README en la raíz |
| 008–009 | Carga del CSV con staging, idempotente | Aceptado | Revisión cruzada sin bloqueos; cuadran 120 filas en dos cargas seguidas |
| 010–011 | Contrato HTTP y Front de login, listado y detalle | Aceptado | Cerré el contrato antes de trabajar en paralelo; probado con los dos roles |
| 012 | Abrir CORS para un puerto de pruebas | Modificado | `CORS_ORIGIN` acepta una lista, en vez de abrirse a todo |
| 013 | Revisión de la API por Codex | Aceptado | Encontró errores 500 con detalle expuesto, textos en inglés y `body.token` aceptado en GET; se corrigieron |
| 014 | Login con `{ token, user }` | Descartado | El contrato es `{ accessToken }`; el coordinador estaba leyendo una versión vieja de `dev` |
| 015 | Pruebas Jest, con un caso marcado como bug | Modificado | Ese «bug» era el comportamiento aprobado (D10, auditoría del servidor) |
| 016–017 | API en Docker | Modificado | El Dockerfile reescribía el `package.json` y el lockfile dentro de la imagen; pedí que usara el lockfile versionado |
| 018 | Prueba de auditoría con `it.failing` | Modificado | Se reemplazó por una prueba real de que el servidor asigna la auditoría |
| 019 | Recrear el contenedor de la base desde el repo | Aceptado | Solo el servicio `db` y sin borrar el volumen; verifiqué 108 productos y 2 usuarios |
| — | Formularios, validaciones y selects dependientes (trabajo directo) | Aceptado | Probados en el navegador: crear, editar, duplicado → 409, manager → 403 |
| — | Campos de auditoría en mayúscula (`DateAdded`) respondían 400 | Modificado | Ahora se descartan los campos desconocidos; el servidor asigna los reales |
| — | Paginar en la API | Descartado | El contrato dice que `GET /products` devuelve todo; buscador y paginación quedaron en el Front |
| — | `npm install` como alternativa en el README | Descartado | Lo probé y no instala las apps del monorepo; documenté `npx pnpm` |

## Errores de la IA que detecté

- **El login no funcionaba en el navegador.** Un agente había levantado el Front apuntando a la API
  en el puerto 3002. Lo encontré revisando las variables del proceso, no el código.
- **La API devolvía `{ token, user }`** cuando el contrato pide `{ accessToken }`.
- **La API se cayó** porque un agente compiló mientras corría en modo watch y borró `dist/`.
- **Un agente detuvo procesos con `pkill`** y tumbó una API que no era suya. Desde entonces, solo se
  detienen procesos por PID.
- **La API rechazaba con 400** la auditoría que el PDF dice que envía el Front.
- **Faltaba un mensaje:** si no venía el UPC, decía «debe tener 12 dígitos» en vez de «es obligatorio».
- **Ant Design 6:** se usaba la prop `tip` de `Spin`, que está obsoleta.

## Contenido de la carpeta

- `prompts/`: los prompts que envié y los que el coordinador envió a Codex, con el resultado. Algunos
  incluyen la pregunta del agente y la respuesta (006, 012), como extracto de la conversación.
- `planes/`: el plan inicial (`001`) y la verificación del entorno (`002`).