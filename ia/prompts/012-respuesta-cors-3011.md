# 012 · Respuesta a Codex: CORS para probar la web en 3011

- Fecha: 2026-12-03 (UTC-6)
- Autor: coordinador (Claude)
- Herramienta: Orca → codex (respuesta a msg_6d1b5b043291, dispatch ctx_abb65e7aee0b)
- Contexto: HU-03/04 Front, derivado del prompt 011

## Pregunta del worker

Front implementado con 5 commits; build y lint verdes. Para probar en navegador desde 3011 la API de 3002 responde Access-Control-Allow-Origin: http://localhost:3001: ¿puedes habilitar temporalmente CORS_ORIGIN=http://localhost:3011 para la prueba, o prefieres que reporte navegador bloqueado y valide API con curl? Confirma también que conservas el registro textual del despacho en ia/prompts, ya que mis rutas permitidas excluyen ia/.

## Prompt

Listo: la API en http://localhost:3002 ya acepta los orígenes http://localhost:3001 y http://localhost:3011 (CORS_ORIGIN admite una lista separada por comas; no cambies nada de CORS en tu rama). Ya tiene login, products (GET, GET :id, POST, PATCH, DELETE) y categories según el contrato. Prueba en navegador desde 3011 el recorrido completo con admin@prueba.local / Admin123! y manager@prueba.local / Manager123!: login, listado, detalle, eliminar como admin (crea antes un producto de prueba con curl y elimina ese, no uno del CSV), manager sin botones de eliminar, logout y 401 con token alterado en localStorage. Sí: el registro textual de tu spec y de esta respuesta en ia/prompts lo llevo yo; tú no toques ia/. Cuando termines, reporta con worker_done.

## Resultado

Pendiente.

## Revisión

Pendiente.

## Seguimiento (msg_3526207d52c4)

Codex avisó que la API en 3002 dejó de escuchar. Causa: un `pnpm build` en el checkout principal borró `apps/api/dist` con el modo watch corriendo. Se reinició la API y se avisó al revisor (prompt 013) que no compile en ese checkout. Respuesta: «La API en http://localhost:3002 ya responde de nuevo (health 200, login 200), con CORS para 3001 y 3011. Se cayó porque un pnpm build en el checkout principal borró dist mientras corría en modo watch. Continúa con el recorrido admin/manager y los borrados de productos temporales, y si vuelve a caerse repórtalo en lugar de esperar.»
