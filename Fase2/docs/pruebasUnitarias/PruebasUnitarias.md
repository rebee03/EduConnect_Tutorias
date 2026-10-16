# Documentación de Pruebas Unitarias — Backend EduConnect 

**Ubicación de los tests:** `Fase2/backend/tests/` y `Fase2/backend/src/tests/`
**Framework:** Jest 29 sobre Node.js
**Estado de la suite:** 10 suites, 110 pruebas, todas aprobadas

---

## 1. Objetivo y alcance

Este documento describe las pruebas unitarias del backend de EduConnect: qué valida cada una, con qué datos se ejecuta y cuál es el resultado esperado y obtenido. Las pruebas cubren la lógica de negocio de los servicios y utilidades, sin depender de infraestructura externa.

Módulos cubiertos:

- Calificaciones entre estudiantes y tutores
- Reportes de estudiantes y de tutores, con su resolución administrativa
- Plan de estudio estructurado y sus recursos recomendados
- Validaciones de programación de sesiones
- Validadores de horarios del tutor
- Detección de traslapes de horario
- Administración de usuarios
- Reportes analíticos

## 2. Estrategia de aislamiento

Las pruebas **no usan base de datos real, red ni servicio de correo**. La capa de acceso a datos se reemplaza con mocks de Jest:

```js
jest.mock('../src/config/db');                                  // db.query pasa a ser un mock
jest.mock('../src/services/notificacionesCuenta.service');      // envío de correo (solo reporteTutor)
```

Técnicas utilizadas en la suite:

| Técnica | Uso |
|---|---|
| **Mock de `db.query`** | Se encadenan respuestas con `mockResolvedValueOnce(...)`, una por cada consulta que hace el servicio, en el orden en que las ejecuta |
| **Mock de dependencia externa** | Se reemplaza `enviarCorreoBaja` y se verifica con qué argumentos fue invocado |
| **Verificación de interacciones** | `toHaveBeenNthCalledWith`, `toHaveBeenLastCalledWith`, `toHaveBeenCalledTimes`, para comprobar `BEGIN`, `COMMIT` y `ROLLBACK` |
| **Funciones puras** | Validadores y utilidades de horarios se prueban directamente, sin mocks |
| **Patrón Arrange-Act-Assert** | Preparar datos y mocks, ejecutar la función, validar el resultado |

Como los tests no necesitan base de datos, la etapa **Test** del pipeline de CI/CD se ejecuta sin levantar servicios adicionales.

## 3. Cómo ejecutar las pruebas

Desde `Fase2/backend`:

```bash
npm install                 # instala dependencias (Jest viene en devDependencies)
npm test                    # ejecuta las 10 suites
npm test -- tests/overlap.helpers.test.js --verbose     # una suite, con el nombre de cada prueba
```

Resultado esperado de la ejecución completa:

```
Test Suites: 10 passed, 10 total
Tests:       110 passed, 110 total
Snapshots:   0 total
```

### Ejecución automática en el pipeline

En GitHub Actions, la etapa **Test** ejecuta `npm test -- --ci` después de la etapa Build. Si alguna prueba falla, la etapa Deploy no se ejecuta (ver la sección 9).

## 4. Convención de identificadores

Varias suites reutilizan los mismos números de caso (`TC-01`, `TC-REP-01`). Para evitar ambigüedad, este documento identifica cada prueba con un **prefijo de suite**:

| Prefijo | Suite | Archivo |
|---|---|---|
| `CAL` | calificacion.service | `tests/calificacion.service.test.js` |
| `CEST` | calificacionEstudiante.service | `tests/calificacionEstudiante.service.test.js` |
| `REPE` | reporteEstudiante.service | `tests/reporteEstudiante.service.test.js` |
| `REPT` | reporteTutor.service | `tests/reporteTutor.service.test.js` |
| `PLAN` | plan.estudio.service | `tests/plan.estudio.service.test.js` |
| `SES` | student.session.service | `tests/student.session.service.test.js` |
| `HOR` | tutor.schedule.service (validadores) | `tests/tutor.schedule.service.test.js` |
| `OVL` | overlap.helpers | `tests/overlap.helpers.test.js` |
| `ADM` | admin.service | `src/tests/admin.service.test.js` |
| `RPT` | reportes.service | `src/tests/reportes.service.test.js` |

Cuando la prueba ya tiene un identificador en el código, el número se conserva (por ejemplo `CAL-08` corresponde a `TC-08` de `calificacion.service`). En las suites sin identificador se numera en el orden en que aparecen las pruebas. `C` indica la prueba de constantes de la suite.

## 5. Resumen por suite

| Suite | Módulo | Pruebas | Estado |
|---|---|---|---|
| calificacion.service | Calificación de tutores por estudiantes y estadísticas | 13 | PASS |
| calificacionEstudiante.service | Calificación de estudiantes por tutores (HU-044) | 12 | PASS |
| reporteEstudiante.service | Reportes de estudiantes por tutores (HU-045) | 11 | PASS |
| reporteTutor.service | Reportes de tutores por estudiantes y resolución admin | 16 | PASS |
| plan.estudio.service | Plan de estudio estructurado (HU-039 / HU-043) | 7 | PASS |
| student.session.service | Validaciones de programación de sesión | 6 | PASS |
| tutor.schedule.service | Validadores de horarios del tutor | 25 | PASS |
| overlap.helpers | Detección de traslapes de horario | 10 | PASS |
| admin.service | Administración de usuarios | 5 | PASS |
| reportes.service | Reportes analíticos | 5 | PASS |
| **Total** | | **110** | **PASS** |

---

## 6. Detalle de casos de prueba

Cada caso indica la descripción, la entrada, las técnicas, los datos de prueba (lo que devuelve cada mock) y el resultado. En **Resultado esperado** se muestra la línea de la prueba tal como la imprime Jest con `--verbose`; la captura de **Resultado obtenido** corresponde a la ejecución completa de la suite.

---

### 6.1 calificacion.service — Calificación del tutor por el estudiante

**Archivo:** `tests/calificacion.service.test.js`
**Comando:**
```bash
npm test -- tests/calificacion.service.test.js --verbose
```

#### CAL-01 — Registro exitoso con 5 estrellas y comentario

**Descripción:** Valida que un estudiante dueño de una sesión atendida, sin calificación previa, puede registrar una calificación válida y recibe un `201`.

**Entrada:** `registrarCalificacion(10, 1, 5, 'Excelente tutoría y explicación.')`
(sesionId = 10, estudianteId = 1, estrellas = 5, comentario)

**Técnicas utilizadas:**
- Mock de `db.query` con tres respuestas encadenadas
- Patrón Arrange-Act-Assert

**Datos de prueba:**
- `db.query` 1.ª llamada → sesión `{ id: 10, estudiante_id: 1, tutor_id: 2, estado: 'atendida' }`
- `db.query` 2.ª llamada → `{ rows: [] }` (no existe calificación previa)
- `db.query` 3.ª llamada → fila insertada con `estrellas: 5` y el comentario enviado

**Resultado esperado:**
```
PASS  tests/calificacion.service.test.js
  calificacion.service - Pruebas de Registro y Estadísticas
    registrarCalificacion - Validaciones de Estrellas y Comentarios
      ✓ TC-01: debe registrar exitosamente una calificación de 5 estrellas con comentario
```
Validaciones: `ok = true`, `statusCode = 201`, `data.estrellas = 5`, `data.comentario` igual al enviado.

**Resultado obtenido:**
![Suite calificacion.service](imgs/suite-calificacion.png)

#### CAL-03 — Rechaza estrellas por encima del máximo

**Descripción:** Valida que el servicio rechaza una calificación mayor a 5 antes de consultar la base de datos.

**Entrada:** `registrarCalificacion(10, 1, 6, 'Comentario')`

**Técnicas utilizadas:**
- Validación de entrada sin acceso a datos: no se configura ningún mock de `db.query`, porque la función debe rechazar antes de consultar

**Datos de prueba:** ninguno (sin mocks de base de datos)

**Resultado esperado:**
```
PASS  tests/calificacion.service.test.js
  calificacion.service - Pruebas de Registro y Estadísticas
    registrarCalificacion - Validaciones de Estrellas y Comentarios
      ✓ TC-03: debe fallar si las estrellas superan el máximo permitido (> 5)
```
Validaciones: `ok = false`, `statusCode = 400`, mensaje de error que contiene "entre 0 y 5".

**Resultado obtenido:** ver captura de la suite en CAL-01.

#### CAL-08 — Rechaza si el estudiante no es el dueño de la sesión

**Descripción:** Valida que un estudiante no puede calificar una sesión que pertenece a otro, devolviendo `403`.

**Entrada:** `registrarCalificacion(10, 1, 5, 'Excelente')`

**Técnicas utilizadas:**
- Mock de `db.query` con una única respuesta

**Datos de prueba:**
- `db.query` 1.ª llamada → sesión `{ id: 10, estudiante_id: 2, tutor_id: 1, estado: 'atendida' }`
- El estudiante que califica es el 1, pero la sesión pertenece al 2

**Resultado esperado:**
```
PASS  tests/calificacion.service.test.js
  calificacion.service - Pruebas de Registro y Estadísticas
    registrarCalificacion - Reglas de Negocio y Restricciones de Estado
      ✓ TC-08: debe fallar con 403 si el estudiante que califica no es el dueño de la sesión
```
Validaciones: `ok = false`, `statusCode = 403`, mensaje que contiene "no tienes permiso".

**Resultado obtenido:** ver captura de la suite en CAL-01.

#### CAL-12 — Rechaza una sesión ya calificada

**Descripción:** Valida que una sesión solo puede calificarse una vez; un segundo intento devuelve `409`.

**Entrada:** `registrarCalificacion(10, 1, 5, 'Segunda calificación')`

**Técnicas utilizadas:**
- Mock de `db.query` con dos respuestas encadenadas

**Datos de prueba:**
- `db.query` 1.ª llamada → sesión atendida del estudiante 1
- `db.query` 2.ª llamada → `{ rows: [{ id: 1, sesion_id: 10 }] }` (la calificación ya existe)

**Resultado esperado:**
```
PASS  tests/calificacion.service.test.js
  calificacion.service - Pruebas de Registro y Estadísticas
    registrarCalificacion - Reglas de Negocio y Restricciones de Estado
      ✓ TC-12: debe fallar con 409 si la sesión ya fue calificada previamente
```
Validaciones: `ok = false`, `statusCode = 409`, mensaje que contiene "ya ha sido calificada".

**Resultado obtenido:** ver captura de la suite en CAL-01.

#### CAL-13 — Estadísticas del tutor

**Descripción:** Valida que `obtenerEstadisticasTutor` devuelve el promedio, el total de calificaciones, la distribución por estrellas y las últimas reseñas.

**Entrada:** `obtenerEstadisticasTutor(1)` (tutorId = 1)

**Técnicas utilizadas:**
- Mock de `db.query` con dos respuestas: el resumen agregado y el listado de reseñas

**Datos de prueba:**
- 1.ª llamada → `total_calificaciones: 4`, `calificacion_promedio: 4.5`, `sesiones_atendidas: 5`, `estrellas_5: 2`, `estrellas_4: 2`, el resto en 0
- 2.ª llamada → dos reseñas (5 estrellas de Ana y 4 estrellas de Luis)

**Resultado esperado:**
```
PASS  tests/calificacion.service.test.js
  calificacion.service - Pruebas de Registro y Estadísticas
    obtenerEstadisticasTutor - Métricas Globales del Tutor
      ✓ TC-13 (Criterio 3): debe calcular correctamente el promedio, conteo y distribución de estrellas
```
Validaciones: `ok = true`, promedio `4.5`, total `4`, `distribucion.estrellas_5 = 2`, `distribucion.estrellas_4 = 2`, `ultimas_resenas` con 2 elementos.

**Resultado obtenido:** ver captura de la suite en CAL-01.

---

### 6.2 calificacionEstudiante.service — Calificación del estudiante por el tutor (HU-044)

**Archivo:** `tests/calificacionEstudiante.service.test.js`
**Comando:**
```bash
npm test -- tests/calificacionEstudiante.service.test.js --verbose
```

#### CEST-01 — Registro exitoso con 5 estrellas y comentario

**Descripción:** Valida que el tutor dueño de una sesión atendida puede calificar al estudiante.

**Entrada:** `registrarCalificacionEstudiante(10, 2, 5, 'Estudiante muy participativo.')`
(sesionId = 10, tutorId = 2, estrellas = 5, comentario)

**Técnicas utilizadas:**
- Mock de `db.query` con tres respuestas encadenadas
- Patrón Arrange-Act-Assert

**Datos de prueba:**
- 1.ª llamada → sesión `{ id: 10, estudiante_id: 1, tutor_id: 2, estado: 'atendida' }`
- 2.ª llamada → `{ rows: [] }` (sin calificación previa)
- 3.ª llamada → fila insertada con `estrellas: 5`

**Resultado esperado:**
```
PASS  tests/calificacionEstudiante.service.test.js
  calificacionEstudiante.service - Pruebas de Registro
    registrarCalificacionEstudiante - Validaciones de Estrellas y Comentarios
      ✓ TC-01: debe registrar exitosamente una calificación de 5 estrellas con comentario
```
Validaciones: `ok = true`, `statusCode = 201`, `data.estrellas = 5`, comentario igual al enviado.

**Resultado obtenido:**
![Suite calificacionEstudiante.service](imgs/suite-calificacionEstudiante.png)

#### CEST-08 — Rechaza si el tutor no es el dueño de la sesión

**Descripción:** Valida que un tutor no puede calificar una sesión que atendió otro tutor.

**Entrada:** `registrarCalificacionEstudiante(10, 99, 5, 'Excelente')`

**Técnicas utilizadas:**
- Mock de `db.query` con una única respuesta

**Datos de prueba:**
- 1.ª llamada → sesión con `tutor_id: 2`; quien califica es el tutor 99

**Resultado esperado:**
```
PASS  tests/calificacionEstudiante.service.test.js
  calificacionEstudiante.service - Pruebas de Registro
    registrarCalificacionEstudiante - Reglas de Negocio y Restricciones de Estado
      ✓ TC-08: debe fallar con 403 si el tutor que califica no es el dueño de la sesión
```
Validaciones: `ok = false`, `statusCode = 403`, mensaje que contiene "no tienes permiso".

**Resultado obtenido:** ver captura de la suite en CEST-01.

---

### 6.3 reporteEstudiante.service — Reporte de estudiantes por tutores (HU-045)

**Archivo:** `tests/reporteEstudiante.service.test.js`
**Comando:**
```bash
npm test -- tests/reporteEstudiante.service.test.js --verbose
```

#### REPE-01 — Registro exitoso de un reporte

**Descripción:** Valida que un tutor puede reportar a un estudiante de una sesión atendida, y que el reporte queda en estado `pendiente`.

**Entrada:**
`registrarReporteEstudiante(10, 2, 'Conducta inapropiada', 'El estudiante interrumpió la sesión repetidamente de forma irrespetuosa.')`
(sesionId = 10, tutorId = 2, categoría, motivo)

**Técnicas utilizadas:**
- Mock de `db.query` con tres respuestas encadenadas

**Datos de prueba:**
- 1.ª llamada → sesión atendida del tutor 2
- 2.ª llamada → `{ rows: [] }` (sin reporte previo)
- 3.ª llamada → reporte insertado con `id: 1` y `estado: 'pendiente'`

**Resultado esperado:**
```
PASS  tests/reporteEstudiante.service.test.js
  reporteEstudiante.service - Pruebas Unitarias de Reportes de Estudiantes
    registrarReporteEstudiante - Validaciones y Almacenamiento
      ✓ TC-REP-01: Debe registrar exitosamente un reporte para una sesión atendida
```
Validaciones: `ok = true`, `statusCode = 201`, `data.id = 1`, `data.estado = 'pendiente'`, `data.categoria = 'Conducta inapropiada'`.

**Resultado obtenido:**
![Suite reporteEstudiante.service](imgs/suite-reporteEstudiante.png)

#### REPE-04 — Rechaza un motivo demasiado corto

**Descripción:** Valida que la explicación del motivo debe tener al menos 15 caracteres.

**Entrada:** `registrarReporteEstudiante(10, 2, 'Conducta inapropiada', 'Muy corto')`

**Técnicas utilizadas:**
- Validación de entrada sin acceso a datos (no hay mocks de `db.query`)

**Datos de prueba:** el motivo tiene 9 caracteres

**Resultado esperado:**
```
PASS  tests/reporteEstudiante.service.test.js
  reporteEstudiante.service - Pruebas Unitarias de Reportes de Estudiantes
    registrarReporteEstudiante - Validaciones y Almacenamiento
      ✓ TC-REP-04: Debe fallar con 400 si la explicación del motivo tiene menos de 15 caracteres
```
Validaciones: `ok = false`, `statusCode = 400`, mensaje que contiene "al menos 15 caracteres".

**Resultado obtenido:** ver captura de la suite en REPE-01.

#### REPE-10 — Rechaza un segundo reporte sobre la misma sesión

**Descripción:** Valida que una sesión solo admite un reporte; el segundo intento devuelve `409`.

**Entrada:**
`registrarReporteEstudiante(10, 2, 'Robo o daño a las instalaciones', 'Segundo reporte sobre la misma sesión atendida.')`

**Técnicas utilizadas:**
- Mock de `db.query` con dos respuestas encadenadas

**Datos de prueba:**
- 1.ª llamada → sesión atendida del tutor 2
- 2.ª llamada → `{ rows: [{ id: 1, sesion_id: 10 }] }` (ya existe un reporte)

**Resultado esperado:**
```
PASS  tests/reporteEstudiante.service.test.js
  reporteEstudiante.service - Pruebas Unitarias de Reportes de Estudiantes
    registrarReporteEstudiante - Validaciones y Almacenamiento
      ✓ TC-REP-10: Debe fallar con 409 si la sesión ya cuenta con un reporte previo
```
Validaciones: `ok = false`, `statusCode = 409`, mensaje que contiene "ya cuenta con un reporte".

**Resultado obtenido:** ver captura de la suite en REPE-01.

---

### 6.4 reporteTutor.service — Reporte de tutores y resolución administrativa

**Archivo:** `tests/reporteTutor.service.test.js`
**Comando:**
```bash
npm test -- tests/reporteTutor.service.test.js --verbose
```

#### REPT-14 — Resolver un reporte con advertencia (sin baja)

**Descripción:** Valida que el administrador puede resolver un reporte con una advertencia sin dar de baja al tutor y sin enviar correo de baja.

**Entrada:**
```js
resolverReporteTutor({
  reporteId: 1,
  administradorId: 99,
  nuevoEstado: 'resuelto',
  resolucionAdmin: 'Se envió un llamado de atención formal al tutor.',
  accion: 'advertencia'
})
```

**Técnicas utilizadas:**
- Mock de `db.query` con dos respuestas
- Mock del módulo `notificacionesCuenta.service` para verificar que **no** se invoca el envío de correo

**Datos de prueba:**
- 1.ª llamada → reporte `{ id: 1, tutor_id: 2, tutor_usuario_id: 15, tutor_estado: 'aprobado' }`
- 2.ª llamada → reporte actualizado a `resuelto` con `accion_tomada: 'advertencia'`

**Resultado esperado:**
```
PASS  tests/reporteTutor.service.test.js
  reporteTutor.service - Pruebas Unitarias de Reportes de Tutores
    resolverReporteTutor - Acciones Administrativas
      ✓ TC-REP-14: Debe resolver un reporte sin dar de baja al tutor si la acción es "advertencia"
```
Validaciones: `ok = true`, `statusCode = 200`, `data.reporte.estado = 'resuelto'`, `data.tutor_dado_de_baja = false`, `enviarCorreoBaja` no fue llamado.

**Resultado obtenido:**
![Suite reporteTutor.service](imgs/suite-reporteTutor.png)

#### REPT-15 — Resolver un reporte dando de baja al tutor

**Descripción:** Valida que con la acción `dar_de_baja` el tutor pasa a estado inactivo y se invoca el envío del correo de baja con la resolución del administrador.

**Entrada:**
```js
resolverReporteTutor({
  reporteId: 1,
  administradorId: 99,
  nuevoEstado: 'resuelto',
  resolucionAdmin: 'Conducta grave constatada. Se procede con la baja definitiva.',
  accion: 'dar_de_baja'
})
```

**Técnicas utilizadas:**
- Mock de `db.query` con tres respuestas encadenadas
- Mock de `enviarCorreoBaja` y verificación de sus argumentos con `toHaveBeenCalledWith` y `expect.objectContaining`

**Datos de prueba:**
- 1.ª llamada → reporte con datos del tutor (`Carlos Gómez`, `carlos@tutor.edu`)
- 2.ª llamada → usuario actualizado a `estado_aprobacion: 'inactivo'`
- 3.ª llamada → reporte actualizado a `resuelto` con `accion_tomada: 'dar_de_baja'`
- `enviarCorreoBaja` → `{ ok: true }`

**Resultado esperado:**
```
PASS  tests/reporteTutor.service.test.js
  reporteTutor.service - Pruebas Unitarias de Reportes de Tutores
    resolverReporteTutor - Acciones Administrativas
      ✓ TC-REP-15: Debe dar de baja al tutor e invocar el envío de correo de baja cuando accion="dar_de_baja"
```
Validaciones: `ok = true`, `statusCode = 200`, `data.tutor_dado_de_baja = true`, y `enviarCorreoBaja` fue llamado con un objeto que incluye `correo: 'carlos@tutor.edu'` y con el texto de la resolución.

**Resultado obtenido:** ver captura de la suite en REPT-14.

---

### 6.5 plan.estudio.service — Plan de estudio estructurado (HU-039 / HU-043)

**Archivo:** `tests/plan.estudio.service.test.js`
**Comando:**
```bash
npm test -- tests/plan.estudio.service.test.js --verbose
```

#### PLAN-03 — Registro del plan en una sola transacción

**Descripción:** Valida que el resumen, el plan de estudio y sus recursos se guardan de forma atómica: `BEGIN`, las operaciones y `COMMIT`.

**Entrada:**
```js
registrarPlanEstudio(
  10, 5,
  'Buen avance en el tema.',
  'No identifica el caso base.',
  [{ nombre: 'Video recursión', tipo: 'Video', descripcion: 'Repaso visual.' }]
)
```

**Técnicas utilizadas:**
- Mock de `db.query` con cinco respuestas, una por cada sentencia de la transacción
- Verificación de interacciones con `toHaveBeenNthCalledWith` y `toHaveBeenLastCalledWith`

**Datos de prueba:**
1. `BEGIN` → `{}`
2. `UPDATE sesiones` → `{ rowCount: 1, rows: [{ id: 10 }] }`
3. `INSERT planes_estudio` → `{ rows: [{ id: 99 }] }`
4. `INSERT recursos_recomendados` → un recurso de tipo `Video`
5. `COMMIT` → `{}`

**Resultado esperado:**
```
PASS  tests/plan.estudio.service.test.js
  plan.estudio.service
    ✓ registrarPlanEstudio debe guardar el resumen, el plan y sus recursos en una sola transacción
```
Validaciones: `ok = true`, `data.plan_estudio_id = 99`, `data.recursos` con 1 elemento, primera llamada `BEGIN` y última llamada `COMMIT`.

**Resultado obtenido:**
![Suite plan.estudio.service](imgs/suite-plan-estudio.png)

#### PLAN-04 — ROLLBACK si la sesión no pertenece al tutor

**Descripción:** Valida que, si la sesión no corresponde al tutor, la transacción se revierte y no se crea el plan.

**Entrada:**
```js
registrarPlanEstudio(
  10, 999, 'Resumen', 'Dificultad X',
  [{ nombre: 'Guía', tipo: 'PDF', descripcion: 'Lectura complementaria.' }]
)
```

**Técnicas utilizadas:**
- Mock de `db.query` con tres respuestas
- Verificación del número de llamadas con `toHaveBeenCalledTimes`

**Datos de prueba:**
1. `BEGIN` → `{}`
2. `UPDATE sesiones` → `{ rowCount: 0, rows: [] }` (ninguna fila coincide con el tutor)
3. `ROLLBACK` → `{}`

**Resultado esperado:**
```
PASS  tests/plan.estudio.service.test.js
  plan.estudio.service
    ✓ registrarPlanEstudio debe hacer ROLLBACK y no crear el plan si la sesión no pertenece al tutor
```
Validaciones: `ok = false`, `notFound = true`, `db.query` llamado exactamente 3 veces, última llamada `ROLLBACK`.

**Resultado obtenido:** ver captura de la suite en PLAN-03.

---

### 6.6 student.session.service — Validaciones de programación de sesión

**Archivo:** `tests/student.session.service.test.js`
**Comando:**
```bash
npm test -- tests/student.session.service.test.js --verbose
```

La función `validarProgramacionSesion(tutorId, estudianteId, fecha, horaInicio, horaFin, materia, motivo)` aplica cuatro validaciones en orden y devuelve en `validacionFallida` el número de la primera que no se cumple.

#### SES-02 — Validación 2: hora fuera del rango de atención

**Descripción:** Valida que no se puede programar una sesión fuera del horario de atención del tutor.

**Entrada:** `validarProgramacionSesion(5, 8, '2026-09-15', '14:00', '15:00', 'Cálculo', 'Dudas')`

**Técnicas utilizadas:**
- Mock de `db.query` con una única respuesta: el horario del tutor

**Datos de prueba:**
- 1.ª llamada → `{ rows: [{ hora_inicio: '08:00:00', hora_fin: '12:00:00' }] }`
- La sesión pedida (14:00 a 15:00) queda fuera del horario 08:00 a 12:00

**Resultado esperado:**
```
PASS  tests/student.session.service.test.js
  validarProgramacionSesion - Validaciones de programación
    ✓ debe fallar validación 2 si la hora está fuera del rango de atención
```
Validaciones: `ok = false`, `validacionFallida = 2`.

**Hallazgo:** esta prueba detectó un defecto real. La comprobación del rango no se ejecutaba, de modo que se permitía agendar fuera del horario del tutor. Corregido en el commit `<hash-commit>`, con una verificación de que la sesión completa quede dentro del horario del tutor.

**Resultado obtenido:**
![Suite student.session.service](imgs/suite-student-session.png)

#### SES-04 — Validación 3: sesión activa con el mismo tutor

**Descripción:** Valida que un estudiante no puede agendar una nueva sesión con un tutor con el que ya tiene una sesión pendiente.

**Entrada:** `validarProgramacionSesion(5, 8, '2026-09-15', '14:00', '15:00', 'Cálculo', 'Dudas')`

**Técnicas utilizadas:**
- Mock de `db.query` con tres respuestas encadenadas, en el orden de las consultas del servicio

**Datos de prueba:**
- 1.ª llamada → horario del tutor `08:00:00` a `17:00:00`
- 2.ª llamada → `{ rows: [] }` (no hay sesiones en conflicto de hora)
- 3.ª llamada → `{ rows: [{ id: 99 }] }` (ya existe una sesión pendiente con ese tutor)

**Resultado esperado:**
```
PASS  tests/student.session.service.test.js
  validarProgramacionSesion - Validaciones de programación
    ✓ debe fallar validación 3 si ya tiene una sesión activa con ese tutor
```
Validaciones: `ok = false`, `validacionFallida = 3`, mensaje que contiene "sesión activa".

**Resultado obtenido:** ver captura de la suite en SES-02.

---

### 6.7 tutor.schedule.service — Validadores de horarios del tutor

**Archivo:** `tests/tutor.schedule.service.test.js`
**Comando:**
```bash
npm test -- tests/tutor.schedule.service.test.js --verbose
```

Son funciones puras: no requieren mocks.

#### HOR-06 — Array de días vacío

**Descripción:** Valida que un horario sin ningún día seleccionado se considera inválido.

**Entrada:** `isValidDaysOfWeek([])`

**Técnicas utilizadas:**
- Prueba de función pura, sin mocks
- Caso límite (array vacío)

**Datos de prueba:** `[]`

**Resultado esperado:**
```
PASS  tests/tutor.schedule.service.test.js
  Schedule Validators
    isValidDaysOfWeek
      ✓ debe retornar false para array vacío
```
Validación: el resultado es `false`.

**Hallazgo:** esta prueba detectó un defecto real. `[].every(...)` devuelve `true` en un array vacío, por lo que la función aceptaba horarios sin días. Corregido en el commit `<hash-commit>`, agregando la comprobación `dias.length === 0`.

**Resultado obtenido:**
![Suite tutor.schedule.service](imgs/suite-tutor-schedule.png)

#### HOR-11 — Rango de horas válido

**Descripción:** Valida que `isTimeRangeValid` acepta rangos donde la hora de inicio es menor a la de fin.

**Entrada:**
- `isTimeRangeValid('08:00', '17:00')`
- `isTimeRangeValid('09:30', '16:45')`
- `isTimeRangeValid('00:00', '23:59')`

**Técnicas utilizadas:**
- Prueba de función pura con varios valores, incluidos los extremos del día

**Datos de prueba:** tres pares de horas en formato `HH:MM`

**Resultado esperado:**
```
PASS  tests/tutor.schedule.service.test.js
  Schedule Validators
    isTimeRangeValid
      ✓ debe retornar true si inicio < fin
```
Validación: los tres resultados son `true`.

**Resultado obtenido:** ver captura de la suite en HOR-06.

#### HOR-17 — Hora fuera del rango

**Descripción:** Valida que `timeIsInRange` rechaza horas fuera del rango, probando los valores inmediatamente anterior y posterior a los límites.

**Entrada:**
- `timeIsInRange('07:59', '08:00', '17:00')`
- `timeIsInRange('17:01', '08:00', '17:00')`

**Técnicas utilizadas:**
- Análisis de valores límite

**Datos de prueba:** rango 08:00 a 17:00, con horas a un minuto de cada extremo

**Resultado esperado:**
```
PASS  tests/tutor.schedule.service.test.js
  Schedule Validators
    timeIsInRange
      ✓ debe retornar false si la hora está fuera del rango
```
Validación: ambos resultados son `false`.

**Resultado obtenido:** ver captura de la suite en HOR-06.

---

### 6.8 overlap.helpers — Detección de traslapes

**Archivo:** `tests/overlap.helpers.test.js`
**Comando:**
```bash
npm test -- tests/overlap.helpers.test.js --verbose
```

`haySolapamiento(inicioA, finA, inicioB, finB)` indica si dos rangos horarios se cruzan. Es una función pura, sin mocks.

#### OVL-02 — Traslape parcial al inicio

**Descripción:** Valida que dos rangos que se cruzan parcialmente se detectan como traslape.

**Entrada:** `haySolapamiento('08:00', '12:00', '10:00', '14:00')`

**Técnicas utilizadas:**
- Prueba de función pura

**Datos de prueba:** rango A de 08:00 a 12:00 y rango B de 10:00 a 14:00 (se cruzan de 10:00 a 12:00)

**Resultado esperado:**
```
PASS  tests/overlap.helpers.test.js
  haySolapamiento - Detección de traslapes
    ✓ debe retornar true para traslape parcial al inicio
```
Validación: el resultado es `true`.

**Resultado obtenido:**
![Suite overlap.helpers](imgs/suite-overlap.png)

#### OVL-05 — Horarios consecutivos

**Descripción:** Valida que dos sesiones pegadas, donde una termina cuando empieza la otra, no se consideran traslape.

**Entrada:** `haySolapamiento('08:00', '10:00', '10:00', '12:00')`

**Técnicas utilizadas:**
- Prueba de función pura
- Caso límite (los rangos se tocan en un único instante)

**Datos de prueba:** rango A de 08:00 a 10:00 y rango B de 10:00 a 12:00

**Resultado esperado:**
```
PASS  tests/overlap.helpers.test.js
  haySolapamiento - Detección de traslapes
    ✓ debe retornar false para horarios consecutivos
```
Validación: el resultado es `false`.

**Resultado obtenido:** ver captura de la suite en OVL-02.

#### OVL-09 — Traslape de un minuto

**Descripción:** Valida que se detecta un traslape mínimo de un minuto.

**Entrada:** `haySolapamiento('08:00', '10:01', '10:00', '12:00')`

**Técnicas utilizadas:**
- Prueba de función pura
- Caso límite (traslape mínimo)

**Datos de prueba:** rango A de 08:00 a 10:01 y rango B de 10:00 a 12:00

**Resultado esperado:**
```
PASS  tests/overlap.helpers.test.js
  haySolapamiento - Detección de traslapes
    ✓ debe retornar true para traslape de 1 minuto
```
Validación: el resultado es `true`.

**Resultado obtenido:** ver captura de la suite en OVL-02.

---

## 7. Inventario completo de pruebas

Todas las pruebas de esta sección se encuentran en estado **PASS**.

### 7.1 calificacion.service (13)

| ID | Qué valida | Resultado esperado |
|---|---|---|
| CAL-01 | Registro exitoso con 5 estrellas y comentario | `201` |
| CAL-02 | Registro exitoso con 0 estrellas y sin comentario | `201`, comentario `null` |
| CAL-03 | Estrellas mayores a 5 | `400` |
| CAL-04 | Estrellas negativas | `400` |
| CAL-05 | Estrellas que no son un número entero (4.5) | `400` |
| CAL-06 | Comentario de más de 500 caracteres | `400` |
| CAL-07 | Sesión inexistente | `404` |
| CAL-08 | El estudiante no es el dueño de la sesión | `403` |
| CAL-09 | Sesión en estado pendiente (activa) | `400` |
| CAL-10 | Sesión cancelada por el estudiante | `400` |
| CAL-11 | Sesión cancelada por el tutor | `400` |
| CAL-12 | Sesión ya calificada previamente | `409` |
| CAL-13 | Estadísticas del tutor: promedio, conteo y distribución de estrellas | `ok = true` con los valores calculados |

### 7.2 calificacionEstudiante.service (12)

| ID | Qué valida | Resultado esperado |
|---|---|---|
| CEST-01 | Registro exitoso con 5 estrellas y comentario | `201` |
| CEST-02 | Registro exitoso con 0 estrellas y sin comentario | `201`, comentario `null` |
| CEST-03 | Estrellas mayores a 5 | `400` |
| CEST-04 | Estrellas negativas | `400` |
| CEST-05 | Estrellas que no son un número entero | `400` |
| CEST-06 | Comentario de más de 500 caracteres | `400` |
| CEST-07 | Sesión inexistente | `404` |
| CEST-08 | El tutor no es el dueño de la sesión | `403` |
| CEST-09 | Sesión en estado pendiente (activa) | `400` |
| CEST-10 | Sesión cancelada por el estudiante | `400` |
| CEST-11 | Sesión cancelada por el tutor | `400` |
| CEST-12 | Sesión ya calificada previamente | `409` |

### 7.3 reporteEstudiante.service (11)

| ID | Qué valida | Resultado esperado |
|---|---|---|
| REPE-C | Las categorías predefinidas incluyen las exigidas por la HU-045 | Categorías presentes |
| REPE-01 | Registro exitoso de un reporte en una sesión atendida | `201`, estado `pendiente` |
| REPE-02 | `sesion_id` inválido | `400` |
| REPE-03 | Categoría fuera de la lista predefinida | `400` |
| REPE-04 | Motivo con menos de 15 caracteres | `400` |
| REPE-05 | Motivo con más de 2000 caracteres | `400` |
| REPE-06 | Sesión inexistente | `404` |
| REPE-07 | El tutor autenticado no es el dueño de la sesión | `403` |
| REPE-08 | Sesión en estado pendiente (activa) | `400` |
| REPE-09 | Sesión cancelada por estudiante o tutor | `400` |
| REPE-10 | Sesión que ya cuenta con un reporte | `409` |

### 7.4 reporteTutor.service (16)

| ID | Qué valida | Resultado esperado |
|---|---|---|
| REPT-C | Las categorías predefinidas incluyen las requeridas | Categorías presentes |
| REPT-01 | Registro exitoso de un reporte en una sesión atendida | `201`, estado `pendiente` |
| REPT-02 | `sesion_id` inválido | `400` |
| REPT-03 | Categoría fuera de la lista predefinida | `400` |
| REPT-04 | Motivo con menos de 15 caracteres | `400` |
| REPT-05 | Motivo con más de 2000 caracteres | `400` |
| REPT-06 | Sesión inexistente | `404` |
| REPT-07 | El usuario autenticado no es el estudiante de la sesión | `403` |
| REPT-08 | Sesión en estado pendiente (activa) | `400` |
| REPT-09 | Sesión cancelada por estudiante o tutor | `400` |
| REPT-10 | Sesión ya reportada previamente | `409` |
| REPT-11 | Lista de reportes para el administrador, filtrada por estado | `200`, 1 reporte |
| REPT-12 | Detalle de un reporte por ID | `200` |
| REPT-13 | Consulta de un reporte inexistente | `404` |
| REPT-14 | Resolver con "advertencia" sin dar de baja ni enviar correo | `200`, `tutor_dado_de_baja = false` |
| REPT-15 | Resolver con "dar_de_baja": baja del tutor y envío de correo | `200`, `tutor_dado_de_baja = true` |

### 7.5 plan.estudio.service (7)

| ID | Qué valida | Resultado esperado |
|---|---|---|
| PLAN-01 | `validarRecursos` con un array vacío | `ok = false` |
| PLAN-02 | `validarRecursos` con un tipo de recurso no permitido | `ok = false` |
| PLAN-03 | Registro del plan en una sola transacción (BEGIN ... COMMIT) | `ok = true`, plan 99 |
| PLAN-04 | ROLLBACK si la sesión no pertenece al tutor | `ok = false`, `notFound` |
| PLAN-05 | Detalle de una sesión sin plan de estudio registrado | `ok = false`, `notFound` |
| PLAN-06 | Lista formateada de planes de estudio del estudiante | `ok = true`, 1 plan |
| PLAN-07 | Último plan del estudiante cuando no existen planes | `ok = false`, `notFound` |

### 7.6 student.session.service (6)

| ID | Qué valida | Resultado esperado |
|---|---|---|
| SES-01 | Validación 1: el tutor no atiende ese día | `validacionFallida = 1` |
| SES-02 | Validación 2: hora fuera del rango de atención | `validacionFallida = 2` |
| SES-03 | Validación 2: ya hay otra sesión en ese horario | `validacionFallida = 2` |
| SES-04 | Validación 3: ya tiene una sesión activa con ese tutor | `validacionFallida = 3` |
| SES-05 | Validación 4: traslape con otra tutoría del mismo día | `validacionFallida = 4` |
| SES-06 | Todas las validaciones se cumplen | `ok = true` |

### 7.7 tutor.schedule.service — validadores (25)

| ID | Función | Qué valida | Resultado esperado |
|---|---|---|---|
| HOR-01 | `isValidDaysOfWeek` | Días válidos | `true` |
| HOR-02 | `isValidDaysOfWeek` | Un día inválido en la lista | `false` |
| HOR-03 | `isValidDaysOfWeek` | Valor que no es un array | `false` |
| HOR-04 | `isValidDaysOfWeek` | Los 7 días de la semana | `true` |
| HOR-05 | `isValidDaysOfWeek` | Ignora mayúsculas | `true` |
| HOR-06 | `isValidDaysOfWeek` | Array vacío | `false` |
| HOR-07 | `isValidTimeFormat` | Formato válido `HH:MM` | `true` |
| HOR-08 | `isValidTimeFormat` | Formato inválido (`8:00`, `25:00`, `08-00`, `invalid`) | `false` |
| HOR-09 | `isValidTimeFormat` | Valor que no es string | `false` |
| HOR-10 | `isValidTimeFormat` | Minutos inválidos (`08:60`, `08:99`) | `false` |
| HOR-11 | `isTimeRangeValid` | Inicio menor que fin | `true` |
| HOR-12 | `isTimeRangeValid` | Inicio mayor o igual que fin | `false` |
| HOR-13 | `isTimeRangeValid` | Alguna hora con formato inválido | `false` |
| HOR-14 | `formatTimeToSQL` | Convierte `HH:MM` a `HH:MM:00` | `08:00:00`, `17:30:00`, `23:59:00` |
| HOR-15 | `formatTimeToSQL` | Formato inválido | `null` |
| HOR-16 | `timeIsInRange` | Hora dentro del rango, con extremos inclusivos | `true` |
| HOR-17 | `timeIsInRange` | Hora fuera del rango (`07:59`, `17:01`) | `false` |
| HOR-18 | `timeIsInRange` | Alguna hora con formato inválido | `false` |
| HOR-19 | `normalizeDayName` | Convierte a minúsculas | `lunes`, `martes` |
| HOR-20 | `normalizeDayName` | Remueve tildes | `miercoles` |
| HOR-21 | `normalizeDayName` | Remueve espacios | `lunes` |
| HOR-22 | `normalizeDayName` | Valor que no es string | cadena vacía |
| HOR-23 | `getDayOfWeekFromDate` | Día correcto a partir de un string de fecha | `sabado`, `lunes` |
| HOR-24 | `getDayOfWeekFromDate` | Día correcto a partir de un objeto `Date` | `sabado` |
| HOR-25 | `getDayOfWeekFromDate` | Tipo inválido | `null` |

### 7.8 overlap.helpers (10)

| ID | Qué valida | Resultado esperado |
|---|---|---|
| OVL-01 | Traslape total | `true` |
| OVL-02 | Traslape parcial al inicio | `true` |
| OVL-03 | Traslape parcial al final | `true` |
| OVL-04 | Horarios sin traslape | `false` |
| OVL-05 | Horarios consecutivos | `false` |
| OVL-06 | B completamente dentro de A | `true` |
| OVL-07 | A completamente dentro de B | `true` |
| OVL-08 | A completamente después de B | `false` |
| OVL-09 | Traslape de un minuto | `true` |
| OVL-10 | Mismo horario exacto | `true` |

### 7.9 admin.service (5)

Archivo: `src/tests/admin.service.test.js`

| ID | Qué valida |
|---|---|
| ADM-01 | `buscarUsuarios` por nombre: devuelve solo los usuarios que coinciden |
| ADM-02 | `actualizarPerfil`: ignora los cambios de email, que no es editable |
| ADM-03 | `buscarUsuarios` con paginación: devuelve solo los registros del rango offset/limit |
| ADM-04 | `buscarUsuarios` con filtro por estado: devuelve solo usuarios aprobados |
| ADM-05 | `actualizarPerfil`: devuelve error si se intenta editar a un administrador |

Comando: `npm test -- src/tests/admin.service.test.js --verbose`

![Suite admin.service](imgs/suite-admin.png)

### 7.10 reportes.service (5)

Archivo: `src/tests/reportes.service.test.js`

| ID | Qué valida |
|---|---|
| RPT-01 | `calcularEficienciaTutorias`: tasa de asistencia correcta |
| RPT-02 | `obtenerDatosEstudiantes`: filtra los estudiantes registrados dentro del rango de fechas |
| RPT-03 | `obtenerDatosTutores`: devuelve los datos con el formato correcto |
| RPT-04 | `analizarRegistros`: tasa de rechazo correcta |
| RPT-05 | `analizarRegistros`: embudo de conversión de registros correcto |

Comando: `npm test -- src/tests/reportes.service.test.js --verbose`

![Suite reportes.service](imgs/suite-reportes.png)

---

## 8. Ejecución general

Comando, desde `Fase2/backend`:

```bash
npm test
```

Resultado esperado:

```
Test Suites: 10 passed, 10 total
Tests:       110 passed, 110 total
Snapshots:   0 total
```

**Resultado obtenido:**
![Ejecución general de la suite](imgs/ejecucion-general.png)

### Defectos detectados por la suite

| Prueba | Defecto | Corrección |
|---|---|---|
| HOR-06 | `isValidDaysOfWeek([])` devolvía `true` porque `[].every(...)` es verdadero en un array vacío | Se agregó la comprobación de longitud mayor a 0, commit `<hash-commit>` |
| SES-02 | La comprobación del rango de atención del tutor nunca se ejecutaba, y se podía agendar fuera de su horario | Se reemplazó por una verificación de que la sesión quede dentro del horario del tutor, commit `<hash-commit>` |

---

## 9. Caso de demostración: fallo intencional en el pipeline

Este caso **no forma parte de las 110 pruebas** del proyecto. Es una prueba temporal que se agregó y luego se eliminó, para verificar que el pipeline de CI/CD se detiene cuando las pruebas fallan y no ejecuta el despliegue.

### Caso de Prueba

**Descripción:** Prueba que siempre falla, para comprobar que una prueba fallida en la etapa **Test** impide que se ejecute la etapa **Deploy**.

**Archivo temporal:** `tests/fallo-intencional.test.js`

```js
test('fallo intencional para evidencia del pipeline', () => {
  expect(1).toBe(2);
});
```

**Técnicas utilizadas:** aserción deliberadamente incorrecta en Jest.

**Procedimiento:**
1. Se agregó el archivo y se hizo push a la rama de trabajo.
2. Se observó la ejecución en la pestaña **Actions** de GitHub.
3. Se eliminó el archivo en un commit posterior (`<hash-commit>`) y el pipeline volvió a ejecutarse en verde.

### Resultado esperado

| Etapa | Estado |
|---|---|
| Build | Exitoso |
| Test | Fallido |
| Deploy | Omitido (no se ejecuta) |

### Resultado obtenido

Prueba fallida en la ejecución local:

![Fallo local](imgs/fallo-local.png)

Pipeline con la etapa Test fallida y Deploy omitido:

![Pipeline con Test fallido](./imgs/pipeline-fallo.png)

Pipeline en verde tras eliminar la prueba:

![Pipeline en verde](./imgs/pipeline-ok.png)