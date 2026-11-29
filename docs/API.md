# Documentación de los servicios – API Parqueadero Ibago SAS

Aprendiz: Diego Fernando Ramirez Ortiz · Base URL: `http://localhost:3000` · Formato: JSON
Autenticación: `Authorization: Bearer <token>` (todos los servicios excepto `/api/auth/*`).
Roles: **admin** (gestiona tarifas, espacios y reportes de recaudo) y **operario** (ingresos, salidas y consultas).
Errores: siempre `{"error":"mensaje"}`. **401** sin token/token inválido · **403** sin permisos de rol.

## 1. Autenticación
### POST /api/auth/registro
Body: `{"nombre":"Diego Ramirez","email":"admin@ibago.com","password":"123456","rol":"admin"}` (`rol` opcional: admin | operario, por defecto operario)
Respuestas: **201** usuario creado · **400** datos faltantes/rol inválido · **409** email repetido.

### POST /api/auth/login
Body: `{"email":"admin@ibago.com","password":"123456"}`
Respuestas: **200** `{"token":"...","rol":"admin"}` · **401** credenciales incorrectas.

## 2. Tipos de vehículo y tarifas
Datos iniciales: Carro $4.000/h, Moto $2.000/h, Bicicleta $1.000/h.
| Método | Ruta | Descripción | Rol | Códigos |
|---|---|---|---|---|
| GET | /api/tipos-vehiculo | Listar | todos | 200 |
| GET | /api/tipos-vehiculo/:id | Consultar | todos | 200, 404 |
| POST | /api/tipos-vehiculo | Crear `{"nombre","tarifa_hora"}` | admin | 201, 400, 403, 409 |
| PUT | /api/tipos-vehiculo/:id | Actualizar tarifa | admin | 200, 400, 403, 404, 409 |
| DELETE | /api/tipos-vehiculo/:id | Eliminar | admin | 204, 403, 404, 409 |

## 3. Espacios (celdas)
| Método | Ruta | Descripción | Rol | Códigos |
|---|---|---|---|---|
| GET | /api/espacios?estado=libre | Listar / filtrar por estado | todos | 200 |
| GET | /api/espacios/:id | Consultar | todos | 200, 404 |
| POST | /api/espacios | Crear `{"codigo":"A-01","tipo_vehiculo_id":1}` | admin | 201, 400, 403, 409 |
| PUT | /api/espacios/:id | Actualizar | admin | 200, 400, 403, 404, 409 |
| DELETE | /api/espacios/:id | Eliminar | admin | 204, 403, 404, 409 |

## 4. Vehículos
| Método | Ruta | Descripción | Códigos |
|---|---|---|---|
| GET | /api/vehiculos?placa=ABC | Listar / buscar por placa | 200 |
| GET | /api/vehiculos/:id | Consultar | 200, 404 |
| POST | /api/vehiculos | Crear `{"placa","tipo_vehiculo_id","propietario","telefono"}` | 201, 400, 409 |
| PUT | /api/vehiculos/:id | Actualizar | 200, 400, 404, 409 |
| DELETE | /api/vehiculos/:id | Eliminar | 204, 404, 409 |

## 5. Registros de parqueo (ingreso / salida)
| Método | Ruta | Descripción | Códigos |
|---|---|---|---|
| POST | /api/registros/ingreso | Registrar ingreso `{"placa","tipo_vehiculo_id","espacio_id"(opcional)}`. Crea el vehículo si no existe y ocupa el espacio. | 201, 400, 409 |
| PUT | /api/registros/:id/salida | Registrar salida y calcular cobro. Horas = minutos/60 redondeado hacia arriba (mínimo 1); valor = horas × tarifa. Libera el espacio. | 200, 404 |
| GET | /api/registros?estado=activo&placa=ABC | Listar / filtrar | 200 |
| GET | /api/registros/activos | Vehículos dentro del parqueadero | 200 |
| GET | /api/registros/:id | Consultar | 200, 404 |
| DELETE | /api/registros/:id | Eliminar (libera el espacio si estaba activo) | 204, 404 |

Respuesta de salida: `{"id":1,"fecha_ingreso":"...","fecha_salida":"...","horas":2,"tarifa_hora":4000,"valor":8000}`

## 6. Reportes
| Método | Ruta | Descripción | Rol |
|---|---|---|---|
| GET | /api/reportes/recaudo?fecha=2026-11-28 | Vehículos atendidos y total recaudado del día | admin |
| GET | /api/reportes/ocupacion | Espacios libres/ocupados y vehículos dentro | todos |
