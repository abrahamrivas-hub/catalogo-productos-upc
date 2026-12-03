# Project structure

Qué es cada carpeta y qué, a propósito, no está aquí.

---

```
apps/
  api/                       NestJS
    src/
      auth/                  login, JWT, guards, decorador @Roles
      products/              controlador, servicio, dto/
      categories/            categorías y subcategorías, solo lectura
      load/                  carga del CSV: parser, validación, upsert, reporte
      health/                /health (extra HU-E2)
      common/                filtro de excepciones, utilidades de fecha
      database/              conexión, entidades/esquema, migraciones (según ORM)
    test/                    pruebas Jest
  web/                       Next.js + Ant Design v6
    src/
      app/                   login, products, products/[id], products/new, products/[id]/edit
      components/            componentes de UI reutilizables
      lib/api.ts             único cliente HTTP
      lib/session.ts         token y rol en localStorage, logout
      theme/                 tema de antd (tokens) y providers
data/productos.csv           original de la empresa, nunca se edita
docs/                        índice y seis documentos
ia/
  README.md                  bitácora: herramientas, aceptado/modificado/descartado
  prompts/                   cada prompt del candidato y los enviados a agentes
  planes/                    planes y diseños generados
docker-compose.yml           PostgreSQL 16 entregado (y extensiones propias)
pnpm-workspace.yaml          packages: apps/*
package.json                 scripts de la raíz (db:up, db:load, dev, build, lint, test)
.env / .env.example          solo valores demo; .env se versiona porque lo pide el PDF
```

## Lo que no va aquí

- **El PDF de la prueba**: es de la empresa y el repositorio es público.
- `node_modules/`, `dist/`, `.next/`, `coverage/`, `.DS_Store`.
- Lockfiles que no sean el `pnpm-lock.yaml` de la raíz.
- Credenciales personales o secretos reales.
- Un `packages/` compartido: dos apps no lo justifican. Si hace falta compartir
  tipos del contrato, se decide con el coordinador.
