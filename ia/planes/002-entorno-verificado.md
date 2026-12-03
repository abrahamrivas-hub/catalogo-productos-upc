# Entorno de desarrollo verificado

Revisión: 3 de diciembre de 2026. Se comprobaron herramientas y autenticación mediante sus CLI; no se desarrolló la aplicación.

| Requisito / herramienta | Resultado |
|---|---|
| Node.js | v22.23.3, cumple la rama 22 exigida por PDF |
| npm | 10.9.9 |
| pnpm | 9.15.0; disponible, elegir un único gestor al crear proyecto |
| Nest CLI | **Instalado durante esta revisión**, 12.0.15 |
| Git | 2.50.1, identidad de commits configurada |
| GitHub CLI | Instalado y autenticado; aún no se creó repositorio para esta prueba |
| Docker CLI | 29.9.3 |
| Docker Compose | v5.7.0, disponible mediante `docker compose` |
| Motor Docker | Colima ya estaba instalado; se inició y quedó como contexto activo `colima`; servidor 29.5.2 |
| PostgreSQL | Imagen `postgres:16-alpine` descargada, servidor 16.16, contenedor `prueba-upc-db` healthy |
| Base de prueba | `productos_upc`; consulta SQL real ejecutada correctamente |
| CSV en contenedor | Lectura de `/data/productos.csv` comprobada |
| Editor | VS Code y Cursor instalados; `code` no está en PATH, puedes abrir la aplicación gráficamente |
| Cliente HTTP | curl disponible; no necesitas instalar Postman para cumplir |
| Claude Code | 2.1.335, autenticado |
| Codex CLI | 0.172.0, autenticado mediante ChatGPT |
| Orca | Aplicación y runtime 1.4.287 disponibles; CLI habilitado y conexión comprobada |

## Cambios efectuados

- Instalación global de `@nestjs/cli` en el Node 22 activo de nvm. Si cambias de versión de Node, sus paquetes globales pueden ser distintos.
- Enlace `~/.local/bin/orca` → `/Applications/Orca.app/Contents/Resources/bin/orca`; esa carpeta ya estaba en PATH. El problema era el acceso al comando, no la ausencia de la aplicación.
- Inicio de Colima con 2 CPU y 4 GiB, reutilizando la instancia existente. Cambió el contexto Docker activo a `colima`. Al arrancar el motor también se reanudaron contenedores existentes de otro proyecto; no se modificaron ni detuvieron.
- Copia de `.env.example` a `.env`, exclusivamente con valores demo del paquete.
- `docker compose up -d --wait` con el Compose original. Se creó volumen y red de esta prueba. No se importaron datos de negocio ni se crearon tablas de aplicación.
- Para leer el PDF se instaló `pypdf` en `/tmp/upc-pdf-analysis`, fuera del proyecto; no es una dependencia de la aplicación.

## Puertos

| Puerto | Estado |
|---|---|
| 5432 | Inicialmente libre; ahora PostgreSQL de esta prueba |
| 3000 | **Ocupado por el backend de otro proyecto** (`Desktop/alcohol-monorepo/apps/backend-sc`); no se detuvo |
| 3001 | Libre durante la revisión |
| 8080 | Libre durante la revisión; Adminer opcional no se inició |

Antes de iniciar la API, liberar 3000 cuando ya no necesites el otro proyecto o configurar un puerto alternativo, por ejemplo 3002, y reflejarlo en Front, CORS y README. No matar procesos ajenos automáticamente.

## Comandos comprobados

```bash
node --version
npm --version
nest --version
docker --version
docker compose version
docker compose ps
docker exec prueba-upc-db psql -U prueba -d productos_upc -c 'select 1'
orca --version
orca status --json
```

En caso de reiniciar el equipo, iniciar el motor si está detenido:

```bash
colima start
docker compose up -d --wait
```

Evitar `docker compose down -v` salvo que quieras eliminar explícitamente los datos de esta prueba.

## Qué queda para el inicio del desarrollo

No faltan herramientas base identificadas en el PDF. NestJS, Next.js, React, ORM, parser CSV, JWT y librerías de pruebas son **dependencias locales del futuro proyecto**: instalarlas al crear los workspaces y registrar versiones en package.json/lockfile. No se instalaron globalmente ni se generó el proyecto porque esta etapa es de análisis y preparación.

Quedan pendientes la fecha de entrega, aclaraciones del PDF, elección del ORM, política de importación/autenticación, decisión del puerto de API, inicializar Git y crear el repositorio público. No se validaron llamadas facturables a modelos ni límites de suscripción; la verificación de agentes cubre presencia del CLI y estado de autenticación.

Referencia del runtime usado: [Colima](https://github.com/abiosoft/colima). Instalación de CLI: [NestJS](https://docs.nestjs.com/first-steps).
