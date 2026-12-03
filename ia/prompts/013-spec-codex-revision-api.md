# 013 · Spec a Codex: revisión cruzada de la API

- Fecha: 2026-12-03 (UTC-6)
- Autor: coordinador (Claude)
- Herramienta: Orca → codex
- Contexto: HU-02, HU-03, HU-04 API; derivado del prompt 010

## Prompt

Tarea: revisión cruzada (solo lectura) de la API que implementó el coordinador para HU-02, HU-03 y HU-04. NO edites archivos, NO hagas commits, NO cambies de rama ni hagas checkout: el checkout está en uso y tiene servidores corriendo.

Qué revisar: `git diff dev...feat/api-auth-productos -- apps/api docs` en /Users/abrahamrivas/catalogo-productos-upc (rama `feat/api-auth-productos`). Compáralo con docs/architecture.md (sección «Contrato HTTP», cerrada), docs/decisiones.md (D2, D3, D4, D5, D6, D8, D9, D10, D11, D13 aprobadas) y docs/conventions.md (sección API).

Prioridades: autorización (que `manager` reciba 403 en toda mutación y que ninguna ruta protegida quede sin `JwtAuthGuard`), verificación del JWT (algoritmo fijo, secreto solo del servidor, expiración), forma de error del contrato en todos los casos incluido el 500, 409 por UPC duplicado al crear y al editar, 404 frente a 400 en ids, la validación de que la subcategoría pertenece a la categoría, auditoría asignada por el servidor, CORS, migraciones (índice en `products.subcategory_code` y `source_id` nulo) y comentarios fuera de la regla de AGENTS.md.

Puedes ejecutar comandos de lectura y pruebas sin efectos: `pnpm --filter api build`, `pnpm --filter api lint`, `pnpm --filter api test` y `curl` contra la API en http://localhost:3002 (admin@prueba.local / Admin123!, manager@prueba.local / Manager123!). Si creas un producto de prueba con curl, elimínalo al terminar; no modifiques ni borres productos del CSV. No toques Docker ni el puerto 3000.

Reporte con worker_done: lista de hallazgos ordenada por gravedad (bloqueante, importante, menor), cada uno con archivo:línea, el escenario concreto que falla y la corrección propuesta. Si no encuentras bloqueantes, dilo explícitamente. Incluye la salida real de lo que ejecutaste.

## Resultado

Pendiente.

## Revisión

Pendiente.
