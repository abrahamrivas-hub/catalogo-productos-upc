# Decisiones

Supuestos y decisiones del proyecto. Solo cuenta lo que está **Aprobado** por el
candidato; lo demás es una propuesta y no se implementa. El README resume esta
página en su sección «Supuestos y decisiones».

| #   | Tema                                           | Requisito literal del PDF                         | Propuesta                                                    | Estado     |
| --- | ---------------------------------------------- | ------------------------------------------------- | ------------------------------------------------------------ | ---------- |
| D0a | Gestor de paquetes                             | npm o pnpm                                        | pnpm workspaces                                              | Aprobado   |
| D0b | Librería de UI                                 | libre                                             | Ant Design v6                                                | Aprobado   |
| D0c | ORM                                            | libre                                             | Prisma                                                       | Aprobado 2026-12-03 |
| D1  | Contraseñas                                    | legibles desde la base de datos                   | hash bcrypt; soporte resetea | Aprobado 2026-12-03 |
| D2  | Secreto JWT                                    | el Front lo envía en `X-Jwt-Secret` y la API firma con él | la API firma solo con su secreto de servidor          | Aprobado 2026-12-03 |
| D3  | Expiración del token                           | no expira                                         | expiración configurable; `JWT_EXPIRES_IN=8h` | Aprobado 2026-12-03 |
| D4  | Login                                          | GET con credenciales en la URL                    | mantener GET; no registrar query strings                     | Aprobado 2026-12-03 |
| D5  | Mensaje de login fallido                       | indicar si el usuario no existe o la clave falla  | mensaje genérico                                             | Aprobado 2026-12-03 |
| D6  | Errores inesperados                            | detalle técnico completo en la respuesta          | mensaje genérico; detalle solo en logs                       | Aprobado 2026-12-03 |
| D7  | Carga                                          | endpoint sin token permitido                      | comando CLI `pnpm db:load` con `--dry-run` | Aprobado 2026-12-03 |
| D8  | Token en mutaciones                            | en el body (`token`)                              | aceptar Bearer y `body.token`                                | Aprobado 2026-12-03 |
| D9  | Eliminar                                       | `GET /products/:id/delete`                        | `DELETE /products/:id` con confirmación                      | Aprobado 2026-12-03 |
| D10 | Campos de auditoría                            | los envía el Front                                | los asigna el servidor                                       | Aprobado 2026-12-03 |
| D11 | UPC duplicado                                  | el Front baja todo el listado y compara           | UNIQUE en BD → 409; el Front puede pre-validar               | Aprobado 2026-12-03 |
| D12 | Tipo del UPC                                   | campo numérico                                    | texto de 12 dígitos (`010433218194` existe) | Aprobado 2026-12-03 |
| D13 | CORS                                           | cualquier origen                                  | solo el origen del Front                                     | Aprobado 2026-12-03 |
| D14 | Filas inválidas del CSV                        | cargar todas tal como vienen                      | staging con estado y motivo; solo válidas al catálogo; ante UPC repetido gana el primer registro; se normaliza trim y mayúsculas en códigos; descripción vacía permitida | Aprobado 2026-12-03 |

## Cómo se aplica D14 en la carga

- Cada registro del CSV (número de registro, no el `Id`) va a staging con su texto original, campos
  normalizados, estado y motivos. El archivo nunca se modifica.
- Normalización: `trim` en todos los campos; códigos de categoría y subcategoría en mayúsculas.
- Válido para el catálogo: UPC `^\d{12}$` tras el trim (sin rellenar ni corregir), categoría y subcategoría
  presentes, la subcategoría empieza por `<categoría>-`, fechas ISO 8601 UTC reales, modificación no anterior
  al alta y exactamente nueve columnas. La descripción puede estar vacía.
- UPC repetido: gana el primer registro válido en orden del archivo; los siguientes quedan como duplicado
  exacto o conflicto. El `Id` del CSV se guarda como `source_id`, sin unicidad.
- Repetir la carga no duplica staging ni productos y el reporte cuadra los 120 registros.

El detalle de cada contradicción y de las anomalías del CSV está en
`ia/planes/001-plan-y-reglas.md`. Al aprobar, cambiar el estado aquí, anotar la
fecha y registrar la decisión en `ia/README.md`.
