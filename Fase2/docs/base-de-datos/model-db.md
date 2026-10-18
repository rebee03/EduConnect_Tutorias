# Base de Datos EduConnect
`[HU-023]` Diseño e implementación de la Base de Datos  
`[HU-024]` Diagrama Entidad-Relación (DER)

Motor: PostgreSQL  
Enfoque: Tabla base `usuarios` (compartida por los tres roles del sistema: Estudiante, Tutor y Administrador) complementada con tablas de extensión para atributos exclusivos de cada perfil. Esta arquitectura optimiza el modelo relacional, previene la dispersión de valores nulos redundantes, asegura la integridad referencial y cumple rigurosamente con la Tercera Forma Normal (3FN).

---

## Diccionario de Datos — Entidades del Sistema

### 1. usuarios
Tabla base y núcleo de autenticación para Estudiante, Tutor y Administrador. Contiene la información demográfica, credenciales y estado operativo transversal a cualquier persona registrada.

| Campo | Tipo | Restricciones | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | SERIAL | PK | Identificador numérico único autoincremental del usuario. |
| `nombre` | VARCHAR(100) | NOT NULL | Nombre(s) de pila del usuario. |
| `apellido` | VARCHAR(100) | NOT NULL | Apellido(s) del usuario. |
| `carnet_id` | VARCHAR(50) | UNIQUE, NOT NULL | Carnet universitario o identificación institucional única. |
| `correo` | VARCHAR(150) | UNIQUE, NOT NULL | Dirección de correo electrónico único para login y notificaciones. |
| `contrasena_hash` | VARCHAR(255) | NOT NULL | Hash criptográfico de la contraseña principal de acceso. |
| `telefono` | VARCHAR(20) | NULL | Número telefónico de contacto. |
| `direccion` | VARCHAR(255) | NULL | Dirección física de residencia. |
| `fecha_nacimiento` | DATE | NULL | Fecha de nacimiento para validaciones etarias. |
| `genero` | VARCHAR(20) | NULL | Identidad de género del usuario. |
| `foto_url` | VARCHAR(255) | NULL | Ruta o enlace a la foto de perfil en el servidor. |
| `documento_pdf_url` | VARCHAR(255) | NULL | Ruta al documento PDF probatorio (Carnet Estudiante o CV de Tutor). |
| `rol` | VARCHAR(20) | NOT NULL, CHECK (`estudiante`, `tutor`, `administrador`) | Rol funcional asignado en el sistema. |
| `estado_aprobacion` | VARCHAR(20) | NOT NULL, DEFAULT `'pendiente'`, CHECK (`pendiente`, `aprobado`, `rechazado`, `inactivo`) | Estado en el flujo de moderación y auditoría de cuentas. |
| `fecha_registro` | TIMESTAMP | NOT NULL, DEFAULT `NOW()` | Marca de tiempo exacta del registro inicial. |
| `token_recuperacion` | VARCHAR(255) | NULL | Token criptográfico temporal para restablecimiento de contraseña. |
| `token_expiracion` | TIMESTAMP | NULL | Límite temporal de validez del token de recuperación. |

*Referencia a historias de usuario:* `[HU-001]`, `[HU-002]`, `[HU-003]`, `[HU-013]`, `[HU-019]`, `[HU-032]`, `[HU-036]`, `[HU-037]`, `[HU-046]`.

---

### 2. tutores
Extiende la tabla base `usuarios` para almacenar el perfil pedagógico, credenciales académicas y ubicación de atención del Tutor (relación 1 a 1).

| Campo | Tipo | Restricciones | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | SERIAL | PK | Identificador único del perfil del tutor. |
| `usuario_id` | INTEGER | FK → `usuarios(id)`, UNIQUE, NOT NULL (ON DELETE CASCADE) | Llave foránea vinculada unívocamente al registro base del usuario. |
| `numero_identificacion_tutor` | VARCHAR(50) | UNIQUE, NOT NULL | Código o acreditación docente profesional. |
| `especialidad` | VARCHAR(100) | NOT NULL | Rama de especialidad docente o área temática principal de enseñanza. |
| `direccion_tutoria` | VARCHAR(255) | NOT NULL | Ubicación física de impartición o enlace/modalidad de sala virtual. |
| `anio_inicio_tutorias` | INTEGER | NULL | Año en el que inició su trayectoria de impartición de tutorías. |
| `universidad_graduacion` | VARCHAR(150) | NULL | Casa de estudios superiores de donde egresó o cursa grado académico. |

*Referencia a historias de usuario:* `[HU-002]`, `[HU-006]`, `[HU-007]`, `[HU-019]`, `[HU-036]`.

---

### 3. administradores
Extiende la tabla base `usuarios` resguardando el segundo factor de autenticación (2FA) para el rol Administrador (relación 1 a 1).

| Campo | Tipo | Restricciones | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | SERIAL | PK | Identificador único del perfil administrativo. |
| `usuario_id` | INTEGER | FK → `usuarios(id)`, UNIQUE, NOT NULL (ON DELETE CASCADE) | Llave foránea vinculada unívocamente al usuario administrador. |
| `password_2fa_hash` | VARCHAR(255) | NOT NULL | Hash del segundo factor de autenticación generado mediante archivo clave institucional (`auth2-ayd1.txt`). |

*Referencia a historias de usuario:* `[HU-004]`, `[HU-005]`.

---

### 4. horarios_tutor
Matriz semanal de disponibilidad de atención de cada tutor, permitiendo configurar franjas horarias parametrizadas (relación 1 a N con `tutores`).

| Campo | Tipo | Restricciones | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | SERIAL | PK | Identificador único del bloque de disponibilidad horaria. |
| `tutor_id` | INTEGER | FK → `tutores(id)`, NOT NULL (ON DELETE CASCADE) | Tutor al que pertenece la franja horaria disponible. |
| `dia_semana` | VARCHAR(15) | NOT NULL, CHECK (`lunes`...`domingo`) | Día específico de la semana en el cual se brinda atención. |
| `hora_inicio` | TIME | NOT NULL | Hora de inicio del bloque de disponibilidad. |
| `hora_fin` | TIME | NOT NULL, CHECK (`hora_fin > hora_inicio`) | Hora de finalización del bloque (garantiza coherencia temporal). |

*Referencia a historias de usuario:* `[HU-008]`, `[HU-017]`.

---

### 5. sesiones
Entidad transaccional central de agendamiento y coordinación de tutorías entre Estudiantes y Tutores (relación N a 1 con `usuarios` y N a 1 con `tutores`).

| Campo | Tipo | Restricciones | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | SERIAL | PK | Identificador único de la sesión de tutoría. |
| `estudiante_id` | INTEGER | FK → `usuarios(id)`, NOT NULL (ON DELETE RESTRICT) | Usuario con rol estudiante que reservó la sesión. |
| `tutor_id` | INTEGER | FK → `tutores(id)`, NOT NULL (ON DELETE RESTRICT) | Tutor profesional responsable de atender la sesión. |
| `fecha` | DATE | NOT NULL | Fecha de calendario agendada para la reunión pedagógica. |
| `hora` | TIME | NOT NULL | Hora precisa de inicio pactada para la tutoría. |
| `materia` | VARCHAR(100) | NOT NULL | Asignatura académica solicitada por el estudiante. |
| `motivo` | TEXT | NOT NULL | Descripción de temas o dudas previas formuladas por el alumno. |
| `estado` | VARCHAR(30) | NOT NULL, DEFAULT `'pendiente'`, CHECK (`pendiente`, `atendida`, `cancelada_estudiante`, `cancelada_tutor`) | Estado dentro del ciclo de vida de la tutoría. |
| `resumen` | TEXT | NULL | Síntesis o anotaciones finales registradas al concluir la sesión. |
| `fecha_creacion` | TIMESTAMP | NOT NULL, DEFAULT `NOW()` | Marca de tiempo de la solicitud de reserva en la plataforma. |

*Referencia a historias de usuario:* `[HU-009]`, `[HU-010]`, `[HU-011]`, `[HU-012]`, `[HU-014]`, `[HU-015]`, `[HU-016]`, `[HU-018]`.

---

### 6. planes_estudio
Instrumento pedagógico formal generado por el tutor al marcar una sesión como `'atendida'`, documentando las dificultades cognoscitivas identificadas (relación 1 a 1 con `sesiones`).

| Campo | Tipo | Restricciones | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | SERIAL | PK | Identificador único del plan de estudio formativo. |
| `sesion_id` | INTEGER | FK → `sesiones(id)`, UNIQUE, NOT NULL (ON DELETE CASCADE) | Sesión atendida que originó el diagnóstico formativo. |
| `dificultades` | TEXT | NOT NULL | Diagnóstico estructurado de deficiencias o retos del estudiante. |
| `fecha_creacion` | TIMESTAMP | NOT NULL, DEFAULT `NOW()` | Fecha y hora en la que se formuló y persistió el plan. |

*Referencia a historias de usuario:* `[HU-043]`.

---

### 7. recursos_recomendados
Conjunto de materiales de apoyo didáctico asignados por el tutor dentro de un plan de estudio (relación 1 a N con `planes_estudio`).

| Campo | Tipo | Restricciones | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | SERIAL | PK | Identificador único del recurso didáctico recomendado. |
| `plan_estudio_id` | INTEGER | FK → `planes_estudio(id)`, NOT NULL (ON DELETE CASCADE) | Plan de estudio al que se adjunta este recurso de refuerzo. |
| `nombre` | VARCHAR(150) | NOT NULL | Título o nombre descriptivo del material pedagógico. |
| `tipo` | VARCHAR(20) | NOT NULL, CHECK (`Texto`, `Video`, `PDF`, `Enlace`) | Formato o categoría didáctica del recurso. |
| `descripcion` | TEXT | NOT NULL | URL, guía de lectura o instrucciones de estudio para el alumno. |

*Referencia a historias de usuario:* `[HU-043]`.

---

### 8. calificaciones_sesion
Evaluación del desempeño pedagógico y puntualidad del Tutor emitida por el Estudiante tras completarse la tutoría (relación 1 a 1 con `sesiones`).

| Campo | Tipo | Restricciones | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | SERIAL | PK | Identificador único de la reseña al tutor. |
| `sesion_id` | INTEGER | FK → `sesiones(id)`, UNIQUE, NOT NULL (ON DELETE CASCADE) | Sesión evaluada por el alumno. |
| `estrellas` | SMALLINT | NOT NULL, CHECK (`estrellas >= 0 AND estrellas <= 5`) | Puntuación cuantitativa en escala de 0 a 5 estrellas. |
| `comentario` | TEXT | NULL | Opinión cualitativa o retroalimentación sobre la calidad docente. |
| `fecha_creacion` | TIMESTAMP | NOT NULL, DEFAULT `NOW()` | Fecha y hora de envío de la evaluación. |

*Referencia a historias de usuario:* `[HU-020]`, `[HU-044]`.

---

### 9. reportes_tutores
Denuncia disciplinaria formal emitida por un Estudiante en contra de un Tutor debido a faltas graves, incumplimiento o conducta impropia (relación 1 a 1 con `sesiones`).

| Campo | Tipo | Restricciones | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | SERIAL | PK | Identificador único del expediente de reporte hacia el tutor. |
| `sesion_id` | INTEGER | FK → `sesiones(id)`, UNIQUE, NOT NULL (ON DELETE CASCADE) | Sesión específica en donde aconteció la falta reportada. |
| `estudiante_id` | INTEGER | FK → `usuarios(id)`, NOT NULL (ON DELETE RESTRICT) | Estudiante que formula y suscribe la denuncia. |
| `tutor_id` | INTEGER | FK → `tutores(id)`, NOT NULL (ON DELETE RESTRICT) | Tutor denunciado objeto de investigación. |
| `categoria` | VARCHAR(100) | NOT NULL, CHECK (`Ética y profesionalismo`, `Negligencia académica`, `Abuso y conducta inapropiada`, `Falsificación de información`, `Incumplimiento de horario o asistencia`) | Tipificación reglamentaria de la infracción alegada. |
| `motivo_detalle` | TEXT | NOT NULL | Exposición circunstanciada de los hechos denunciados. |
| `estado` | VARCHAR(30) | NOT NULL, DEFAULT `'pendiente'`, CHECK (`pendiente`, `en_revision`, `resuelto`, `desestimado`) | Estado procesal administrativo del expediente. |
| `resolucion_admin` | TEXT | NULL | Dictamen o motivación emitida por el administrador. |
| `accion_tomada` | VARCHAR(50) | NULL | Medida disciplinaria adoptada (ej. `Baja del usuario`, `Apercibimiento`). |
| `administrador_id` | INTEGER | FK → `usuarios(id)`, NULL (ON DELETE SET NULL) | Administrador que emitió el dictamen vinculante. |
| `fecha_resolucion` | TIMESTAMP | NULL | Fecha de resolución y cierre del expediente. |
| `fecha_creacion` | TIMESTAMP | NOT NULL, DEFAULT `NOW()` | Fecha y hora de formulación de la denuncia. |

*Referencia a historias de usuario:* `[HU-021]`, `[HU-047]`.

---

### 10. calificaciones_estudiante
Evaluación simétrica emitida por el Tutor hacia el Estudiante tras la conclusión de la tutoría, documentando la actitud, puntualidad y compromiso del alumno (relación 1 a 1 con `sesiones`).

| Campo | Tipo | Restricciones | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | SERIAL | PK | Identificador único de la calificación al estudiante. |
| `sesion_id` | INTEGER | FK → `sesiones(id)`, UNIQUE, NOT NULL (ON DELETE CASCADE) | Sesión evaluada por el tutor. |
| `estudiante_id` | INTEGER | FK → `usuarios(id)`, NOT NULL (ON DELETE RESTRICT) | Estudiante evaluado en la sesión. |
| `tutor_id` | INTEGER | FK → `tutores(id)`, NOT NULL (ON DELETE RESTRICT) | Tutor que asigna la evaluación de conducta académica. |
| `estrellas` | SMALLINT | NOT NULL, CHECK (`estrellas >= 0 AND estrellas <= 5`) | Puntuación en escala de 0 a 5 estrellas. |
| `comentario` | TEXT | NULL | Retroalimentación cualitativa sobre la participación del estudiante. |
| `fecha_creacion` | TIMESTAMP | NOT NULL, DEFAULT `NOW()` | Fecha y hora de registro de la evaluación. |

*Referencia a historias de usuario:* `[HU-044]`.

---

### 11. reportes_estudiantes
Denuncia disciplinaria formal interpuesta por un Tutor en contra de un Estudiante por conductas indebidas o violaciones reglamentarias durante una sesión (relación 1 a 1 con `sesiones`).

| Campo | Tipo | Restricciones | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | SERIAL | PK | Identificador único del expediente disciplinario contra el estudiante. |
| `sesion_id` | INTEGER | FK → `sesiones(id)`, UNIQUE, NOT NULL (ON DELETE CASCADE) | Sesión atendida en donde ocurrió la falta reportada. |
| `estudiante_id` | INTEGER | FK → `usuarios(id)`, NOT NULL (ON DELETE RESTRICT) | Estudiante infractor denunciado. |
| `tutor_id` | INTEGER | FK → `tutores(id)`, NOT NULL (ON DELETE RESTRICT) | Tutor que suscribe la acusación disciplinaria. |
| `categoria` | VARCHAR(100) | NOT NULL, CHECK (`Conducta inapropiada`, `Falsificación de documentos`, `Agresión verbal o física`, `Robo o daño a las instalaciones`) | Tipificación de la falta disciplinaria cometida. |
| `motivo_detalle` | TEXT | NOT NULL | Relato fáctico y pruebas de la conducta denunciada. |
| `estado` | VARCHAR(30) | NOT NULL, DEFAULT `'pendiente'`, CHECK (`pendiente`, `en_revision`, `resuelto`, `desestimado`) | Estado del proceso de gobernanza administrativa. |
| `resolucion_admin` | TEXT | NULL | Fundamentación jurídica o reglamentaria del administrador. |
| `accion_tomada` | VARCHAR(50) | NULL | Sanción aplicada (ej. `Baja definitiva`, `Suspensión temporal`, `Desestimada`). |
| `administrador_id` | INTEGER | FK → `usuarios(id)`, NULL (ON DELETE SET NULL) | Administrador responsable del fallo administrativo. |
| `fecha_resolucion` | TIMESTAMP | NULL | Fecha y hora de expedición de la resolución. |
| `fecha_creacion` | TIMESTAMP | NOT NULL, DEFAULT `NOW()` | Fecha y hora de creación de la denuncia. |

*Referencia a historias de usuario:* `[HU-045]`, `[HU-047]`.

---

## Relaciones del Modelo Relacional

### Resumen de Cardinalidades

```
┌─────────────────────────────────────────────────────────────────────────┐
│                           usuarios (Base)                               │
└────┬─────────────────────┬────────────────────────┬─────────────────────┘
     │ 1:1                 │ 1:1                    │ 1:N (como estudiante)
     ▼                     ▼                        ▼
┌──────────────┐     ┌────────────────┐      ┌────────────────────────────┐
│   tutores    │     │ administradores│      │          sesiones          │
└──────┬───────┘     └────────────────┘      └──────────────┬─────────────┘
       │ 1:N                                                │
       ├───────────────────────────────── 1:N (como tutor) ─┤
       │                                                    │
       ▼                                                    │
┌────────────────┐                                          │
│ horarios_tutor │                                          │
└────────────────┘                                          │
       ┌────────────────────────────────────────────────────┴───────────────────────────┐
       │ 1:1                       │ 1:1                       │ 1:1                    │ 1:1
       ▼                           ▼                           ▼                        ▼
┌────────────────┐       ┌────────────────────┐      ┌──────────────────┐     ┌──────────────────────┐
│ planes_estudio │       │calificaciones_sesion│     │ reportes_tutores │     │calificac._estudiante │
└──────┬─────────┘       └────────────────────┘      └──────────────────┘     └──────────────────────┘
       │ 1:N                                                                            ▲
       ▼                                                                                │ 1:1
┌──────────────────────┐                                                      ┌──────────────────────┐
│recursos_recomendados │                                                      │ reportes_estudiantes │
└──────────────────────┘                                                      └──────────────────────┘
```

### Detalle de Cardinalidad y Políticas de Integridad Referencial

1. **`usuarios` (1) ─── (1) `tutores`**:
   - **Cardinalidad:** 1 a 1 exclusiva. Todo tutor posee obligatoriamente un registro en `usuarios`.
   - **Llave:** `tutores.usuario_id` → `usuarios(id)`.
   - **Acción referencial:** `ON DELETE CASCADE`. Si el usuario es suprimido del sistema, su extensión docente se elimina de manera automática y consistente.
2. **`usuarios` (1) ─── (1) `administradores`**:
   - **Cardinalidad:** 1 a 1 exclusiva.
   - **Llave:** `administradores.usuario_id` → `usuarios(id)`.
   - **Acción referencial:** `ON DELETE CASCADE`.
3. **`tutores` (1) ─── (N) `horarios_tutor`**:
   - **Cardinalidad:** 1 a N. Cada tutor define múltiples franjas de disponibilidad semanal (días y horas).
   - **Llave:** `horarios_tutor.tutor_id` → `tutores(id)`.
   - **Acción referencial:** `ON DELETE CASCADE`.
4. **`usuarios` (1, como Estudiante) ─── (N) `sesiones`**:
   - **Cardinalidad:** 1 a N. Un estudiante puede agendar múltiples sesiones académicas.
   - **Llave:** `sesiones.estudiante_id` → `usuarios(id)`.
   - **Acción referencial:** `ON DELETE RESTRICT`. Prohíbe la eliminación física de un estudiante si este cuenta con historial de tutorías registradas, preservando la trazabilidad académica.
5. **`tutores` (1) ─── (N) `sesiones`**:
   - **Cardinalidad:** 1 a N. Un tutor imparte múltiples tutorías a lo largo del tiempo.
   - **Llave:** `sesiones.tutor_id` → `tutores(id)`.
   - **Acción referencial:** `ON DELETE RESTRICT`. Protege el historial de atención del tutor.
6. **`sesiones` (1) ─── (1) `planes_estudio`**:
   - **Cardinalidad:** 1 a 1. Una sesión atendida genera exactamente un diagnóstico estructurado.
   - **Llave:** `planes_estudio.sesion_id` → `sesiones(id)` con restricción `UNIQUE`.
   - **Acción referencial:** `ON DELETE CASCADE`.
7. **`planes_estudio` (1) ─── (N) `recursos_recomendados`**:
   - **Cardinalidad:** 1 a N. Un plan de estudio incorpora múltiples materiales de apoyo didáctico.
   - **Llave:** `recursos_recomendados.plan_estudio_id` → `planes_estudio(id)`.
   - **Acción referencial:** `ON DELETE CASCADE`.
8. **`sesiones` (1) ─── (1) `calificaciones_sesion`**:
   - **Cardinalidad:** 1 a 1. Un estudiante califica una sola vez cada sesión recibida.
   - **Llave:** `calificaciones_sesion.sesion_id` → `sesiones(id)` con restricción `UNIQUE`.
   - **Acción referencial:** `ON DELETE CASCADE`.
9. **`sesiones` (1) ─── (1) `reportes_tutores`**:
   - **Cardinalidad:** 1 a 1 por sesión.
   - **Llaves:** `reportes_tutores.sesion_id` → `sesiones(id)`, `estudiante_id` → `usuarios(id)`, `tutor_id` → `tutores(id)` y `administrador_id` → `usuarios(id)`.
   - **Acción referencial:** `ON DELETE CASCADE` para la sesión; `ON DELETE RESTRICT` para las partes involucradas (estudiante/tutor); `ON DELETE SET NULL` para el administrador dictaminador.
10. **`sesiones` (1) ─── (1) `calificaciones_estudiante`**:
    - **Cardinalidad:** 1 a 1. El tutor evalúa el desempeño del alumno una sola vez por sesión.
    - **Llaves:** `calificaciones_estudiante.sesion_id` → `sesiones(id)`, `estudiante_id` → `usuarios(id)` y `tutor_id` → `tutores(id)`.
    - **Acción referencial:** `ON DELETE CASCADE` para la sesión; `ON DELETE RESTRICT` para los actores.
11. **`sesiones` (1) ─── (1) `reportes_estudiantes`**:
    - **Cardinalidad:** 1 a 1 por sesión.
    - **Llaves:** `reportes_estudiantes.sesion_id` → `sesiones(id)`, `estudiante_id` → `usuarios(id)`, `tutor_id` → `tutores(id)` y `administrador_id` → `usuarios(id)`.
    - **Acción referencial:** `ON DELETE CASCADE` para la sesión; `ON DELETE RESTRICT` para los actores involucrados; `ON DELETE SET NULL` para el administrador auditor.

---

## Diagrama Entidad-Relación

El siguiente diagrama formal de Entidad-Relación (DER) bajo notación física y relacional modela la totalidad de tablas, llaves primarias (`PK`), llaves foráneas (`FK`), restricciones de no nulidad (`NN`) y cardinalidades implementadas en PostgreSQL para EduConnect.

![Diagrama Entidad-Relación](./imgs/DER.png)



---

## Notas de Normalización (3FN)

El diseño del esquema de base de datos fue estructurado siguiendo rigurosamente los principios de normalización relacional:

1. **Eliminación de redundancia y grupos repetitivos (1FN):**
   - Todos los atributos contienen valores atómicos indivisibles.
   - No existen listas ni cadenas compuestas en una celda (ej. los horarios semanales no se almacenan como texto delimitado en el tutor, sino en tuplas atómicas independientes dentro de `horarios_tutor`; los recursos didácticos se desglosan en tuplas individuales dentro de `recursos_recomendados`).
2. **Dependencia funcional completa sobre la llave primaria (2FN):**
   - Todas las tablas poseen una llave primaria simple autoincremental (`id SERIAL`), eliminando por completo el riesgo de dependencias parciales que ocurren en llaves primarias compuestas.
   - Todos los atributos no clave dependen en su totalidad de la llave primaria de la tabla.
3. **Ausencia de dependencias transitivas (3FN):**
   - Ningún atributo no clave depende transitivamente de otro atributo no clave.
   - Los datos exclusivos de Tutor (ej. `especialidad`, `numero_identificacion_tutor`) y Administrador (`password_2fa_hash`) residen en tablas de extensión separadas con relación 1:1, evitando columnas `NULL` artificiales en `usuarios` cuando el rol es Estudiante.
   - En las tablas de evaluación (`calificaciones_sesion`, `calificaciones_estudiante`) y reportes disciplinarios (`reportes_tutores`, `reportes_estudiantes`), no se replican datos demográficos del estudiante ni del tutor (nombres, correos, especialidades); únicamente se referencian sus identificadores foráneos.

---

## Validación de Normalización — 3FN por Tabla

A continuación se presenta la justificación técnica exhaustiva que demuestra el cumplimiento de la Primera (1FN), Segunda (2FN) y Tercera (3FN) Forma Normal para cada una de las 11 tablas del sistema.

### 1. usuarios

| Forma Normal | ¿Cumple? | Justificación Técnica |
| :--- | :---: | :--- |
| **1FN** | **Sí** | Cada campo almacena un valor indivisible y unívoco. Existen restricciones formales de tipo y unicidad (`carnet_id`, `correo`). La tabla cuenta con llave primaria única `id`. |
| **2FN** | **Sí** | La clave primaria es simple (`id`). Al no haber llaves primarias compuestas, no existen atributos que dependan de una fracción de la llave. Todos los campos (nombre, apellido, correo, hash, estado, tokens) dependen íntegramente de `id`. |
| **3FN** | **Sí** | No existen dependencias funcionales entre atributos no clave. Atributos como `rol`, `estado_aprobacion` y `token_expiracion` describen de manera directa el ciclo de vida del usuario identificado por `id`, sin intermediarios. |

---

### 2. tutores

| Forma Normal | ¿Cumple? | Justificación Técnica |
| :--- | :---: | :--- |
| **1FN** | **Sí** | Atributos atómicos; no existen agrupaciones multivaluadas. Posee llave primaria `id`. |
| **2FN** | **Sí** | Clave primaria simple (`id`). Los atributos `especialidad`, `direccion_tutoria`, `anio_inicio_tutorias` y `universidad_graduacion` dependen al 100% de la identidad de la entidad `tutores`. |
| **3FN** | **Sí** | Todos los atributos describen directamente las competencias pedagógicas del tutor. Separar esta entidad de `usuarios` evita dependencias transitivas y la proliferación de nulos en estudiantes o administradores. |

---

### 3. administradores

| Forma Normal | ¿Cumple? | Justificación Técnica |
| :--- | :---: | :--- |
| **1FN** | **Sí** | Atributos estrictamente atómicos. Posee clave primaria simple `id`. |
| **2FN** | **Sí** | El atributo `password_2fa_hash` depende de forma completa y directa de la llave primaria `id`. |
| **3FN** | **Sí** | No existe ningún atributo no clave secundario. La relación 1:1 con `usuarios` garantiza aislamiento y máxima seguridad en el secreto criptográfico del segundo factor. |

---

### 4. horarios_tutor

| Forma Normal | ¿Cumple? | Justificación Técnica |
| :--- | :---: | :--- |
| **1FN** | **Sí** | Cada fila modela un único intervalo cronológico indivisible (`dia_semana`, `hora_inicio`, `hora_fin`). Resuelve la violación de 1FN que se provocaría si se agregaran horarios como arreglos o listas en la tabla `tutores`. |
| **2FN** | **Sí** | La clave primaria es simple (`id`). Todos los datos de la franja horaria dependen directamente del identificador del bloque. |
| **3FN** | **Sí** | No hay dependencias transitivas: `hora_inicio` y `hora_fin` dependen de la entidad horaria y no determinan transitivamente ningún otro dato fuera de la fila. |

---

### 5. sesiones

| Forma Normal | ¿Cumple? | Justificación Técnica |
| :--- | :---: | :--- |
| **1FN** | **Sí** | Valores totalmente escalares; `materia` y `motivo` son textos descriptivos individuales. Posee llave primaria `id`. |
| **2FN** | **Sí** | La clave primaria es simple (`id`). Cada atributo (`fecha`, `hora`, `estado`, `resumen`) depende de la sesión específica y no de una llave compuesta. |
| **3FN** | **Sí** | No existe redundancia: los datos del estudiante y del tutor se obtienen mediante sus llaves foráneas (`estudiante_id`, `tutor_id`), evitando duplicar nombres o correos en `sesiones`. El `estado` y el `resumen` corresponden intrínsecamente a la sesión. |

---

### 6. planes_estudio

| Forma Normal | ¿Cumple? | Justificación Técnica |
| :--- | :---: | :--- |
| **1FN** | **Sí** | Los atributos `dificultades` y `fecha_creacion` son atómicos y escalares. Posee llave primaria `id`. |
| **2FN** | **Sí** | Clave primaria simple (`id`). Los datos pedagógicos dependen en su totalidad del registro del plan generado para la tutoría. |
| **3FN** | **Sí** | No existen dependencias transitivas; el diagnóstico registrado en `dificultades` califica únicamente el resultado de la sesión vinculada (`sesion_id`), sin dispersión hacia entidades externas. |

---

### 7. recursos_recomendados

| Forma Normal | ¿Cumple? | Justificación Técnica |
| :--- | :---: | :--- |
| **1FN** | **Sí** | Cada recurso sugerido (un libro, enlace o video) se almacena como una fila independiente. Esto previene almacenar listas multivaluadas dentro del plan de estudio. |
| **2FN** | **Sí** | Clave primaria simple (`id`). Los campos `nombre`, `tipo` y `descripcion` dependen funcionalmente del recurso individual. |
| **3FN** | **Sí** | `tipo` y `descripcion` detallan de manera directa las características del recurso recomendado, sin dependencias funcionales ocultas con el `plan_estudio_id`. |

---

### 8. calificaciones_sesion

| Forma Normal | ¿Cumple? | Justificación Técnica |
| :--- | :---: | :--- |
| **1FN** | **Sí** | Los valores de `estrellas` (numérico entero acotado) y `comentario` (texto) son atómicos. Posee clave primaria `id`. |
| **2FN** | **Sí** | Clave primaria simple (`id`). La calificación depende en su totalidad del identificador de la evaluación registrada. |
| **3FN** | **Sí** | No se duplican atributos del tutor evaluado; la calificación pertenece a la sesión (`sesion_id`). No existen atributos no clave determinando a otros atributos no clave. |

---

### 9. reportes_tutores

| Forma Normal | ¿Cumple? | Justificación Técnica |
| :--- | :---: | :--- |
| **1FN** | **Sí** | Todos los atributos son atómicos y tipificados mediante `CHECK`. Posee llave primaria `id`. |
| **2FN** | **Sí** | Clave primaria simple (`id`). Todos los atributos del expediente (motivo, resolución, estado, fechas) dependen exclusivamente del reporte. |
| **3FN** | **Sí** | Los involucrados se referencian por identificadores foráneos (`estudiante_id`, `tutor_id`, `administrador_id`), sin almacenar nombres o información de contacto redundante. Los dictámenes emitidos (`resolucion_admin`, `accion_tomada`) describen el desenlace del proceso disciplinario. |

---

### 10. calificaciones_estudiante

| Forma Normal | ¿Cumple? | Justificación Técnica |
| :--- | :---: | :--- |
| **1FN** | **Sí** | Estructura escalar atómica para la puntuación en estrellas y el comentario cualitativo docente. Posee llave primaria `id`. |
| **2FN** | **Sí** | Clave primaria simple (`id`). Los campos dependen completamente del registro evaluativo. |
| **3FN** | **Sí** | Cumple 3FN al evitar redundancia demográfica del estudiante y referenciar directamente a la sesión atendida. No existen dependencias transitivas entre no primos. |

---

### 11. reportes_estudiantes

| Forma Normal | ¿Cumple? | Justificación Técnica |
| :--- | :---: | :--- |
| **1FN** | **Sí** | Campos atómicos clasificados por categorías formalmente tipificadas. Posee llave primaria `id`. |
| **2FN** | **Sí** | Clave primaria simple (`id`). El expediente disciplinario completo depende funcionalmente del registro acusatorio. |
| **3FN** | **Sí** | Toda la auditoría se gestiona por IDs relacionales (`estudiante_id`, `tutor_id`, `administrador_id`), manteniendo la independencia del expediente y garantizando que el veredicto pertenezca exclusivamente a la denuncia formulada. |

---

## Funcionamiento del Sistema (Resumen Operativo)

### 1. Gestión de Identidades y Autenticación Unificada
La tabla `usuarios` representa la columna vertebral del acceso en EduConnect:
- **Roles:** El atributo `rol` discrimina de forma estricta los privilegios entre `'estudiante'`, `'tutor'` y `'administrador'`.
- **Flujo de Moderación:** Todo registro nace con `estado_aprobacion = 'pendiente'`. El administrador debe auditar el expediente digital (carnet o CV en formato PDF respaldado en `documento_pdf_url`) y dictaminar su paso a `'aprobado'` o `'rechazado'`.
- **Recuperación Segura:** Los campos `token_recuperacion` y `token_expiracion` implementan flujos temporales de restablecimiento de contraseña vía correo electrónico con expiración garantizada.

### 2. Especialización de Perfiles y Seguridad 2FA
El modelo implementa el patrón de herencia relacional por extensión 1 a 1:
- **Estudiantes:** Almacenan su expediente completo en `usuarios` sin requerir tablas accesorias innecesarias.
- **Tutores:** Cuentan con un perfil complementario en `tutores` que resguarda especialidad, universidad de egreso y acreditación docente.
- **Administradores:** Resguardan en `administradores` el hash de un segundo factor criptográfico (`password_2fa_hash`), derivado del archivo institucional `auth2-ayd1.txt`, asegurando una barrera infranqueable ante intentos de intrusión no autorizados.

### 3. Matriz de Disponibilidad y Agendamiento Transaccional
- **Disponibilidad:** Mediante `horarios_tutor`, cada tutor aprobado define de forma recurrente los días de la semana y rangos de horas en que se encuentra apto para brindar asesoría. Una restricción check `hora_fin > hora_inicio` bloquea en el motor de base de datos incongruencias cronológicas.
- **Ciclo de Vida de las Sesiones:** Cuando un estudiante reserva una cita, se genera un registro en `sesiones` en estado `'pendiente'`. Este registro transita formalmente hacia `'atendida'` o puede ser cancelado oportunamente (`'cancelada_estudiante'` o `'cancelada_tutor'`).

### 4. Seguimiento Pedagógico y Recursos Didácticos
- **Planes de Estudio:** Al atender una sesión (`[HU-043]`), el tutor formula obligatoriamente un plan de estudio en `planes_estudio`, diagnosticando las debilidades observadas en el alumno.
- **Material de Apoyo:** A través de `recursos_recomendados`, el tutor adjunta múltiples herramientas didácticas categorizadas (`Texto`, `Video`, `PDF`, `Enlace`), permitiendo al estudiante continuar su autoformación y facilitando la emisión automatizada de constancias de tutoría con validez académica.

### 5. Mecanismo de Evaluación Bidireccional
La plataforma asegura la excelencia pedagógica mediante retroalimentación de doble vía:
- **Estudiante hacia Tutor:** La tabla `calificaciones_sesion` almacena la valoración del alumno (0 a 5 estrellas) y comentarios sobre la pedagogía y puntualidad docente.
- **Tutor hacia Estudiante:** De forma simétrica, la tabla `calificaciones_estudiante` (`[HU-044]`) permite al tutor asentar el desempeño y actitud académica del estudiante tras la tutoría, alimentando los reportes globales de rendimiento.

### 6. Régimen Disciplinario y Gobernanza Administrativa
EduConnect incorpora canales formales de denuncia institucional protegidos contra abusos:
- **Denuncias de Estudiantes contra Tutores (`reportes_tutores`):** Permite procesar faltas por ética, negligencia académica, abuso o incumplimiento horario.
- **Denuncias de Tutores contra Estudiantes (`reportes_estudiantes`):** Permite acusar conductas inapropiadas, agresión, fraude documental o daños.
- **Resolución Administrativa Vinculante:** El Administrador revisa los expedientes en su panel de control (`[HU-047]`), emite una fundamentación en `resolucion_admin`, tipifica la sanción en `accion_tomada` (como la baja definitiva o temporal del usuario) y firma digitalmente el expediente (`administrador_id`).

### 7. Reglas de Integridad Referencial y Rendimiento
- **Propagación en Cascada (`ON DELETE CASCADE`):** Si un perfil administrativo o docente es dado de baja a nivel de cuenta, sus horarios, segundo factor de autenticación, planes de estudio y recursos asociados se purgan en cascada, evitando registros huérfanos o basura residual.
- **Protección Histórica (`ON DELETE RESTRICT`):** Las sesiones, evaluaciones y reportes disciplinarios utilizan borrado restringido sobre los usuarios involucrados. Ningún usuario con historial de tutorías o expedientes disciplinarios puede ser borrado físicamente de la base de datos; el sistema exige marcar su estado como `'inactivo'`, preservando la inmutabilidad y valor probatorio del historial académico.
- **Indexación Estratégica B-Tree:** Para asegurar tiempos de respuesta en milisegundos en ambientes de producción concurrentes, se implementaron índices especializados sobre los campos de mayor frecuencia de búsqueda y filtrado:
  - `idx_usuarios_rol` y `idx_usuarios_estado_aprobacion` para auditoría administrativa.
  - `idx_usuarios_token` para validación instantánea en restablecimiento de contraseñas.
  - `idx_sesiones_estudiante`, `idx_sesiones_tutor` y `idx_sesiones_estado` para consultas y calendarios de tutorías en tiempo real.
  - `idx_horarios_tutor` para renderizado dinámico de disponibilidad docente.
  - `idx_reportes_tutores_estado` y `idx_reportes_estudiantes_estado` para la gestión rápida de la bandeja de moderación disciplinaria.
