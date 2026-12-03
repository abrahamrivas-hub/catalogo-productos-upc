# Plan y reglas — prueba técnica UPC

Análisis del paquete realizado el 3 de diciembre de 2026. Se leyeron las 11 páginas de `PruebaTecnica_Productos_UPC.pdf`, el README, Compose, `.env.example` y el CSV. Este documento propone decisiones: no sustituye una aclaración del evaluador. Todavía no se ha desarrollado la aplicación.

## 1. Lo primero que debes hacer

1. Confirmar la **fecha concreta** de entrega. El PDF solo indica hasta las 22:00 de El Salvador; su fecha de versión no establece el día de tu entrega. Esa hora equivale a las **00:00 del día siguiente en Venezuela**.
2. Enviar las preguntas de la sección 3 al evaluador. Mientras responde, puedes preparar repositorio, estructura y contrato; evita fijar decisiones irreversibles de importación o autenticación.
3. Elegir y registrar ORM, política del CSV, contrato HTTP y comportamiento de autenticación. Codex prepara las opciones; tú decides; Claude implementa la decisión registrada.
4. Inicializar Git y hacer commits por avances reales desde el inicio. Actualmente esta carpeta no es un repositorio Git. Crear el repositorio público al comenzar el desarrollo; no esperar al último momento.
5. Abrir esta carpeta en Orca. Leer `AGENTS.md` y este plan en ambos agentes. Usar Claude como coordinador de implementación y Codex para diseño técnico y revisión, según tu preferencia.

## 2. Qué evalúan y qué debes entregar

Stack obligatorio: **NestJS + Next.js/React + PostgreSQL**, usando el Compose entregado. TypeScript recomendado. ORM libre. Otro framework invalida la evaluación.

| Bloque | Resultado verificable | Fuente |
|---|---|---|
| HU-01 | Modelo relacionado, migraciones, carga repetible, resumen y usuarios de prueba | p. 5 |
| HU-02 | Listado, detalle, alta, edición y borrado; validaciones; confirmaciones | pp. 6–7 |
| HU-03 | Login JWT HS256, sesión persistente, logout, protección de rutas | pp. 4, 7–8 |
| HU-04 | Manager consulta y detalle; API rechaza mutaciones con 403; UI oculta acciones | p. 8 |
| Entrega | Repositorio público, commits incrementales, README reproducible, `ia/` | pp. 9–10 |
| Defensa | Explicar decisiones y modificar código en vivo, 30–45 minutos | p. 11 |

Pesos: funcionalidad 30%, commits 15%, documentación de IA 15%, arquitectura/calidad 15%, validaciones/errores 10%, README 5%, extras 10%. Commits e IA suman tanto como la funcionalidad: documenta durante el trabajo.

Fuera de alcance: CRUD de categorías/subcategorías y administración de usuarios/roles. No agregar microservicios, colas o un sistema genérico de permisos.

Extras después de completar lo obligatorio: Jest para reglas/auth (E1), `/health` con consulta real a DB y healthcheck en Compose (E2), selección dependiente de subcategorías y limpieza al cambiar categoría (E3).

## 3. Contradicciones que debes resolver explícitamente

### 3.1 El CSV no cumple las reglas declaradas

Hay **120 registros lógicos** y nueve columnas esperadas. No se puede insertar todo literalmente en un catálogo con UPC único y campos/fechas válidos. Conservar filas de origen no equivale a aceptar productos inválidos.

| Hallazgo | Evidencia |
|---|---|
| Duplicado exacto | Id 2 aparece dos veces con el mismo UPC `778100434956` |
| UPC repetido con datos distintos | Id 9 e Id 101 comparten `731135748917` |
| Id repetido con productos distintos | Id 50 aparece con UPC diferentes |
| Cero inicial | Id 102: `010433218194`; un número pierde ese cero |
| UPC corto | Id 103: `10433218194`; rellenarlo colisionaría con Id 102 |
| Notación científica | Id 104: `4.24E+11`; no permite recuperar con certeza el original |
| Letra dentro del UPC | Id 105: `32871O122691`; no asumir que O significa 0 |
| Espacios | Id 107: ` 863794026546 ` |
| Mayúsculas/minúsculas | Id 108 usa `lac` / `lac-yog` |
| Descripción vacía | Id 111; el PDF no la enumera entre los tres campos obligatorios |
| Clasificación incompatible | Id 112: categoría BEB y subcategoría LAC-LEC |
| Clasificación faltante | Id 113 sin categoría, Id 114 sin subcategoría |
| Fecha imposible | Id 115: `2026-02-30T10:00:00Z` |
| Fecha fuera de formato | Id 116: `15/03/2026 10:00` |
| Modificación anterior al alta | Id 117 |
| Registro con diez campos | Id 118: coma sin escapar en la descripción desplaza todas las columnas |
| CSV válido que exige parser real | Id 109 contiene coma escapada e Id 110 comillas escapadas |

Los 8 valores distintos de categoría y 22 pares categoría/subcategoría observados **son conteos brutos**, incluyen vacíos y columnas desplazadas; no representan categorías válidas del negocio.

**Propuesta pendiente de aprobación funcional:** conservar el archivo intacto e importar cada registro en una tabla de staging con hash del archivo y número de registro (no Id del CSV), texto original, campos parseados, estado y motivos. Promover al catálogo únicamente registros que cumplan las reglas acordadas. La segunda ejecución del mismo archivo no duplica staging ni productos. Reportar leídos, nuevos, ya procesados, duplicados exactos, conflictos y rechazados. El total de estados excluyentes debe reconciliar las 120 filas. Registrar por separado categorías/subcategorías/productos creados y totales.

Esto conserva toda la evidencia, pero **no cumple literalmente** que las 120 filas se conviertan en productos; señalar la diferencia. La alternativa de cambiar el CSV o eliminar duplicados silenciosamente tampoco cumple el PDF. Solicitar un CSV corregido o autorización para staging y resolución de conflictos. Si no hay respuesta, registrar el supuesto y su impacto; nunca afirmar cumplimiento total.

Preguntas listas para enviar:

> El CSV contiene 120 registros, UPC duplicados, Id repetidos, UPC inválidos, fechas inválidas y una fila con columnas desplazadas. ¿Podemos conservar todas las filas en staging y cargar al catálogo solo las válidas, con reporte de incidencias? ¿Qué registro prevalece ante UPC duplicados con datos diferentes? ¿Se pueden normalizar espacios y códigos de categoría? ¿La descripción vacía se permite? ¿Debemos tratar Id como referencia del origen y generar nuestro propio identificador?

### 3.2 UPC: texto frente a número

Página 3 lo define como texto numérico y página 5 pide campo numérico. Recomendación: `varchar(12)` y validación de exactamente 12 dígitos; es un identificador, preserva ceros y admite un índice único. En JSON también usar string; nunca `Number()` ni un input numérico que quite ceros. La afirmación de que numérico siempre ocupa menos y busca más rápido no basta para elegir el tipo.

Si el evaluador insiste en tipo numérico, acordar cómo representar y devolver los 12 dígitos; no usar `integer` de 32 bits. Documentar la discrepancia en README.

### 3.3 Seguridad: el PDF pide comportamientos inseguros

No cambiarlos silenciosamente ni confundirlos con buenas prácticas. Antes de implementar, solicitar si esperan cumplimiento literal o correcciones justificadas.

| Pedido del PDF | Riesgo / propuesta técnica |
|---|---|
| GET login con contraseña en query | Puede quedar en historial/logs; proponer POST con body |
| Secreto JWT elegido por cliente en cada request | Cualquier cliente puede elegir secreto y falsificar roles; proponer secreto fijo del servidor |
| JWT sin expiración y localStorage | Persistencia y robo por XSS; proponer expiración y mecanismo de sesión acordado |
| Contraseñas legibles en DB | Proponer hash; recuperación mediante cambio de contraseña |
| Errores distintos para usuario/contraseña | Facilita enumeración; proponer error uniforme |
| CORS desde cualquier origen | Proponer origen del Front explícito |
| Auditoría confiada al formulario | Permite falsear autor/fecha; proponer identidad y reloj del servidor |
| Error técnico completo hacia cliente | Puede revelar datos internos; proponer mensaje público y detalle en logs |
| Publicar `.env` | Incluir exclusivamente configuración local de demostración, nunca claves personales ni tokens reales |

> ¿Debemos implementar literalmente el secreto enviado por el Front, contraseñas legibles, JWT sin expiración, login GET y auditoría enviada por cliente, o se acepta corregirlos y explicar las diferencias? Estas condiciones impiden considerar segura la solución aunque los guards funcionen.

Una implementación literal solo puede presentarse como demostración local con limitaciones explícitas. No declararla segura para producción. No introducir dos sistemas completos de autenticación: duplica el esfuerzo y complica la defensa. Elegir una política documentada.

Referencia técnica: [OWASP REST Security](https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html).

### 3.4 Borrado y token: contrato incompatible en navegador

Página 9 pide `GET /products/:id/delete`, pero páginas 4, 6 y 9 exigen token en body para eliminar. Fetch en navegador no admite body en GET; además GET debe ser seguro y no producir borrados. Un enlace HTML normal tampoco añade headers personalizados.

Proponer `DELETE /products/:id` con confirmación y Bearer; si se exige token en body para mutaciones, acordar JSON `{ token }` también para DELETE. No implementar borrado automático al visitar una URL. Si se requiere ruta heredada GET, que muestre confirmación y que la mutación use un método acordado; eso supone una diferencia respecto al PDF y debe declararse.

### 3.5 Otros detalles fáciles de omitir

- `.env.example` define `JWT_EXPIRES_IN=1h`, pero el PDF exige token sin expiración. Resolver antes de copiar configuración.
- Fechas recibidas/devueltas en UTC ISO 8601; ejemplos del PDF sin milisegundos. Definir normalización exacta y rechazar fechas imposibles, sin aceptar el rollover de JavaScript.
- El PDF utiliza PascalCase en auditoría y camelCase para `upcDescription`; fijar nombres de todos los campos antes de trabajar en paralelo.
- La carga idempotente no debería restaurar productos borrados ni sobrescribir ediciones sin una política explícita.
- No confundir ocultar botones con autorización. El manager debe recibir 403 al llamar directamente una mutación.
- Si usas un endpoint de carga, el PDF lo pide sin token. Es preferible un comando CLI para no exponer una operación administrativa.

## 4. Arquitectura propuesta

Monorepo sencillo con npm workspaces (ya instalado), TypeScript y **un único lockfile**. No agregar Nx/Turborepo solo para esta prueba. ORM recomendado como opción: TypeORM por su integración con Nest y migraciones; si dominas Prisma, prioriza tu experiencia. Registrar versión y elegir solo uno antes del scaffold.

```text
apps/api/                 NestJS, puerto 3000 configurable
  src/auth/               login, verificación JWT, roles
  src/products/           DTO, controlador y servicio
  src/categories/         consultas de categorías y subcategorías
  src/database/           entidades/configuración/migraciones
  src/import/             comando de carga y reporte
apps/web/                 Next.js, puerto 3001
  app/                    login, catálogo, detalle, alta y edición
  lib/                    cliente API y sesión
docs/                     contrato HTTP y decisiones
data/productos.csv        original, sin modificaciones
ia/                       prompts, planes y decisiones sobre IA
```

Modelo sugerido:

- `categories`: code PK, nombre opcional; el CSV no contiene nombres de categorías.
- `subcategories`: code PK y category_code FK si confirmamos unicidad global del código; de lo contrario clave compuesta. No crear dos subcategorías para disimular una clasificación contradictoria.
- `products`: id propio PK, source_id opcional sin restricción única, upc_code único, upc_description, subcategory_code FK y auditoría. La categoría se obtiene por relación; la API recibe ambas clasificaciones y valida correspondencia.
- `users`: id, username único, credencial según política acordada, role limitado a admin/manager.
- Staging solo si se adopta la política propuesta para preservar filas con incidencias.

Restricciones de DB: unicidad UPC y FK, además de validación de DTO. Atrapar la violación de unicidad también ante solicitudes concurrentes. No usar `synchronize: true` como sustituto de migraciones reproducibles.

## 5. Contrato que Codex debe cerrar antes de implementar

Crear `docs/CONTRATO_API.md` con ejemplos exactos de request/response, tipos, ubicación de token, errores y fechas. Las rutas mínimas del PDF son:

| Método | Ruta | Permiso |
|---|---|---|
| GET | `/auth/login?username=...&password=...` | Público, política de login pendiente |
| GET | `/products` | Admin y manager |
| GET | `/products/:id` | Admin y manager |
| POST | `/products` | Admin |
| PUT o PATCH | `/products/:id` | Admin; elegir uno y definir campos requeridos |
| GET según PDF | `/products/:id/delete` | Admin; conflicto pendiente |
| GET | `/categories` | Admin y manager |
| GET | `/categories/:categoryCode/subcategories` | Admin y manager |
| POST opcional | `/load` | Público si se elige endpoint; preferir CLI |

Definir 400 validación, 401 autenticación, 403 permisos, 404 recurso inexistente y propuesta 409 para UPC duplicado. El PDF no fija el código de duplicado. Diferenciar 401 de 403. Un ID válido inexistente debe producir 404; un ID mal formado puede producir 400.

GET de productos devuelve todos según PDF; no imponer paginación obligatoria que esconda registros. La comprobación de UPC en Front excluye el producto actual al editar y no reemplaza la restricción única de DB. Documentar también qué devuelve una categoría sin subcategorías y una lista vacía.

## 6. Orden de ejecución y puntos de control

Usar porcentajes del tiempo disponible porque todavía no está confirmado el plazo real.

1. **0–15%: decisiones y esqueleto.** Resolver conflictos, fijar contrato, Git, variables, workspaces, migración inicial. Gate: API y Front arrancan y DB responde.
2. **15–35%: HU-01.** Parser CSV real, validaciones, relaciones, usuarios, reporte y carga repetida. Gate: segunda ejecución sin duplicados y conteos reconciliados; incidencias visibles.
3. **35–55%: API.** Login, guard JWT, guard roles, consultas y CRUD. Gate: probar admin y manager directamente por HTTP, incluido 403 y 404.
4. **55–80%: Front integrado.** Login/logout, persistencia según política, tabla con seis campos solicitados, detalle con auditoría, formularios, confirmación de borrado, errores, ocultar acciones de manager. Gate: recorrido completo con ambos roles.
5. **80–90%: entrega reproducible.** Instalación limpia, migraciones, carga, README, bitácora IA, revisión de commits y credenciales demo. Gate: seguir README sin conocimiento previo.
6. **90–100%: margen.** Corregir fallos y preparar defensa; extras solo si lo obligatorio ya funciona. Nada de rediseños grandes al final.

No esperar a terminar toda la API para iniciar Front: tras fijar contrato, Claude puede construir pantallas con fixtures identificados como temporales. Eliminar fixtures al integrar.

## 7. Cómo repartir Codex, Claude y Orca

**Tú eres responsable del producto y de la defensa.** Debes entender las decisiones y revisar el resultado; no basta con aceptar que ambos modelos dicen que funciona.

| Responsable | Trabajo principal | Entregable |
|---|---|---|
| Codex | Desglose del PDF, esquema, importación, contrato, análisis de seguridad, revisión de cambios y pruebas críticas | Decisiones, contratos y hallazgos con evidencia |
| Claude | Coordinar implementación y tareas de código, integración API/Front y correcciones | Cambios pequeños que cumplen el contrato |
| Orca | Gestionar tareas, comunicaciones, contextos y workspaces | Trazabilidad del trabajo y resultados |
| Tú | Resolver supuestos, comprobar UX y comprender el código | Aceptación funcional y defensa |

Ambos modelos pueden programar: la división es de responsabilidades, no de capacidades. Si Codex implementa una pieza técnica, asignarle una carpeta/tarea concreta y avisar a Claude para evitar ediciones simultáneas.

Reglas operativas:

1. Un coordinador a la vez. Para tu flujo, Claude coordina y pide a Codex diseño/revisión. No mantener dos coordinadores creando tareas duplicadas.
2. Cada tarea indica objetivo, dependencias, archivos permitidos, prohibiciones, criterios de aceptación y evidencia esperada.
3. Empezar con un implementador y un revisor. Paralelizar solo trabajo independiente con contrato estable; no abrir agentes por cada archivo.
4. No editar simultáneamente lockfile, package.json raíz, migraciones o contrato. Un único responsable integra esas modificaciones.
5. Usar worktrees si hay cambios que colisionan. Que Orca los cree y gestione. En carpeta compartida, delimitar rutas.
6. Compartir por archivos decisiones y contrato; no depender de que un chat recuerde lo hablado en otro.
7. Un revisor devuelve hallazgos con archivo, consecuencia y evidencia. El implementador corrige. No declarar una tarea aprobada si solo se inspeccionó el código y faltaba ejecutar el caso crítico.
8. Guardar resúmenes y decisiones en `ia/`; registrar aceptado/modificado/descartado y razón. No inventar conversaciones ni resultados.

### Comandos de Orca comprobados para esta versión

El CLI se habilitó mediante enlace en `~/.local/bin/orca`. La aplicación estaba instalada. Se leyó la guía de orquestación de Orca 1.4.287. Releer la guía tras actualizar; no asumir flags de otras versiones.

```bash
orca skills get orchestration
orca status --json
```

Para despachar desde una sesión de coordinación dentro del proyecto, consultar primero los identificadores de agente soportados; `--agent` recibe el ID de Orca, no un nombre de modelo inventado. Patrón de la guía:

```text
orca orchestration worker-start --environment local --spec-file <archivo-tarea> --worktree current --agent <id-agente>
```

La tarea debe terminar indicando `Placement: this machine (local), the user named it.` si se fija ejecución aquí. Para nuevos worktrees o grupos paralelos, leer las referencias pertinentes de la guía antes de ejecutar. No lanzar trabajadores desde este análisis: la implementación todavía no comenzó.

Después del dispatch, seguir el recibo y sus instrucciones `next`; Orca despierta al coordinador cuando hay respuesta. No hacer polling ni leer el terminal de otro agente para dirigirlo. Usar `orchestration send` y `worker-read` según la guía. Si falla un dispatch, seguir su recuperación, sin repetirlo a ciegas.

### Prompt inicial para Claude

> Lee AGENTS.md, PLAN_Y_REGLAS.md y el PDF. Actúa como coordinador de implementación en Orca. Antes de generar código revisa las decisiones pendientes y pide a Codex el contrato y el esquema. No resuelvas silenciosamente las contradicciones. Trabaja por hitos HU-01 a HU-04, con cambios pequeños y evidencia. Asigna un único dueño por carpeta y registra en ia/ qué se aceptó, modificó o descartó. No empieces extras hasta que el flujo obligatorio funcione. No declares decisiones propuestas como aprobadas.

### Prompt para Codex

> Lee AGENTS.md, PLAN_Y_REGLAS.md, el PDF y el CSV original. Prepara el contrato API, modelo relacional, política de importación idempotente y matriz de verificación. Distingue requisitos literales, conflictos y decisiones aprobadas. No modifiques archivos de implementación fuera de la tarea que te asigne el coordinador. Revisa luego el código de Claude con prioridad en unicidad, fechas, FK, JWT, roles y reproducibilidad.

### Plantilla de tarea

```text
Objetivo:
HU y criterios cubiertos:
Decisiones aprobadas que aplican:
Dependencias:
Archivos que puedes modificar:
Archivos que no puedes modificar:
Casos de aceptación:
Comandos/evidencia esperada:
Entregable y puntos pendientes:
Placement: this machine (local), the user named it.
```

## 8. Verificación de aceptación

- [ ] Migraciones y carga desde DB vacía con comando documentado.
- [ ] Reejecutar carga sin duplicados ni pérdida de incidencias; conteos reconciliados.
- [ ] Parser respeta comas/comillas escapadas y detecta la fila de diez campos.
- [ ] Usuarios admin y manager se crean de forma idempotente.
- [ ] Login válido e inválido, token ausente/alterado, rol manager en mutaciones.
- [ ] Listado con descripción, UPC, categoría, subcategoría, alta y modificación.
- [ ] Detalle completo y 404 para consultar/editar/eliminar ID inexistente.
- [ ] Front y API rechazan los tres campos obligatorios ausentes o vacíos.
- [ ] UPC único al crear y editar, excluyendo el producto actual; DB impide carreras.
- [ ] UPC con cero inicial mantiene exactamente 12 caracteres.
- [ ] Subcategoría incompatible rechazada; relaciones protegidas por DB.
- [ ] Fechas imposibles rechazadas y serialización UTC definida.
- [ ] Crear, editar y confirmar/cancelar borrado actualiza el listado.
- [ ] Manager puede consultar detalle y no ve acciones de escritura.
- [ ] Sesión sobrevive recarga y logout descarta token.
- [ ] README seguido desde instalación limpia; `.env` solo contiene datos demo.
- [ ] `ia/` registra el uso real de IA y decisiones del candidato.
- [ ] Commits incrementales antes del límite; repositorio público accesible.

Usar pruebas automatizadas cuando aporten valor a las reglas críticas; los extras no sustituyen la verificación funcional. Documentar únicamente comandos realmente ejecutados y sus resultados.

## 9. Preparación de defensa

Debes poder explicar: por qué UPC es un identificador textual; cómo evitas duplicados al repetir carga; qué pasa con filas conflictivas; cómo garantiza DB la clasificación; diferencias entre 401/403/404/409; por qué el secreto del cliente permite falsificar JWT; qué diferencias aceptaste frente al PDF; cómo se inicia desde cero; qué generó IA y qué cambiaste tú.

Practica un cambio pequeño: agregar un filtro de categoría o una validación y recorrer DTO, servicio, API y pantalla. No memorices el código: localiza responsabilidades y explica el flujo.

Documentación oficial consultada: [Nest: primeros pasos](https://docs.nestjs.com/first-steps), [Colima](https://github.com/abiosoft/colima), guía local `orca skills get orchestration`.
