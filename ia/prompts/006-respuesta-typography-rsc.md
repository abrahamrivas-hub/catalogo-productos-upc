# 006 · Respuesta a Codex: Typography en Server Component

- Fecha: 2026-12-03 (UTC-6)
- Autor: coordinador (Claude)
- Herramienta: Orca → codex (respuesta a msg_ec2f6166b669, dispatch ctx_968b91ac22d7)
- Contexto: Fase 0, revisión del prompt 005

## Pregunta del worker

Apliqué los dos cambios en 6bad511 y 84ef8c5; pnpm lint pasó en ambas apps, pero pnpm build falla en Web al prerenderizar / con Element type is invalid ... got: undefined, porque Typography.Title mediante la API pública no se puede resolver desde este Server Component (la documentación oficial de antd ya advertía esa limitación). ¿Autorizas añadir "use client" al inicio de apps/web/src/app/page.tsx en un commit de corrección adicional para usar el import público solicitado y obtener build verde, o prefieres otra solución?

## Prompt

No pongas "use client" en page.tsx: la convención web #9 lo reserva para hojas. Crea apps/web/src/components/under-construction.tsx con "use client", que exporte UnderConstruction y use Result y Typography.Title desde "antd" (API pública). page.tsx sigue como Server Component: <main><UnderConstruction /></main>. Un commit: fix(web): mover la portada en construcción a un componente cliente. Luego pnpm build y pnpm lint en verde y reporta con worker_done la salida real y los hashes.

## Resultado

Commit `3a93998`: `src/components/under-construction.tsx` como hoja cliente; `page.tsx` sigue como Server Component.
`pnpm build` y `pnpm lint` en verde (reporte del worker y verificación del coordinador tras el merge).

## Revisión

Descartado lo propuesto por Codex (`"use client"` en `page.tsx`) porque contradice la convención web #9;
se aplicó la alternativa del coordinador.
