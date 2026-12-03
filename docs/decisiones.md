# Decisiones

Supuestos y decisiones del proyecto. Solo cuenta lo que está **Aprobado** por el
candidato; lo demás es una propuesta y no se implementa. El README resume esta
página en su sección «Supuestos y decisiones».

| #   | Tema                                           | Requisito literal del PDF                         | Propuesta                                                    | Estado     |
| --- | ---------------------------------------------- | ------------------------------------------------- | ------------------------------------------------------------ | ---------- |
| D0a | Gestor de paquetes                             | npm o pnpm                                        | pnpm workspaces                                              | Aprobado   |
| D0b | Librería de UI                                 | libre                                             | Ant Design v6                                                | Aprobado   |
| D0c | ORM                                            | libre                                             | Prisma                                                       | Aprobado 2026-12-03 |
| D1  | Contraseñas                                    | legibles desde la base de datos                   | hash bcrypt; soporte resetea                                 | Pendiente  |
| D2  | Secreto JWT                                    | el Front lo envía en `X-Jwt-Secret` y la API firma con él | la API firma solo con su secreto de servidor          | Pendiente  |
| D3  | Expiración del token                           | no expira                                         | expiración configurable                                      | Pendiente  |
| D4  | Login                                          | GET con credenciales en la URL                    | mantener GET; no registrar query strings                     | Pendiente  |
| D5  | Mensaje de login fallido                       | indicar si el usuario no existe o la clave falla  | mensaje genérico                                             | Pendiente  |
| D6  | Errores inesperados                            | detalle técnico completo en la respuesta          | mensaje genérico; detalle solo en logs                       | Pendiente  |
| D7  | Carga                                          | endpoint sin token permitido                      | comando CLI                                                  | Pendiente  |
| D8  | Token en mutaciones                            | en el body (`token`)                              | aceptar Bearer y `body.token`                                | Pendiente  |
| D9  | Eliminar                                       | `GET /products/:id/delete`                        | `DELETE /products/:id` con confirmación                      | Pendiente  |
| D10 | Campos de auditoría                            | los envía el Front                                | los asigna el servidor                                       | Pendiente  |
| D11 | UPC duplicado                                  | el Front baja todo el listado y compara           | UNIQUE en BD → 409; el Front puede pre-validar               | Pendiente  |
| D12 | Tipo del UPC                                   | campo numérico                                    | texto de 12 dígitos (`010433218194` existe)                  | Pendiente  |
| D13 | CORS                                           | cualquier origen                                  | solo el origen del Front                                     | Pendiente  |
| D14 | Filas inválidas del CSV                        | cargar todas tal como vienen                      | staging con estado y motivo; solo válidas al catálogo        | Pendiente  |

El detalle de cada contradicción y de las anomalías del CSV está en
`ia/planes/001-plan-y-reglas.md`. Al aprobar, cambiar el estado aquí, anotar la
fecha y registrar la decisión en `ia/README.md`.
