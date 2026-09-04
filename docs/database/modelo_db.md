# Diseño de Entidades — Base de Datos EduConnect
`[HU-023]` Diseño e implementación de la Base de Datos

Motor: PostgreSQL
Enfoque: tabla base `usuarios` (común a los 3 roles) + tablas de extensión para
datos exclusivos de Tutor y Administrador. Evita columnas nulas innecesarias y
cumple 3FN.

---

## 1. usuarios
Tabla base para Estudiante, Tutor y Administrador (los tres comparten estos campos).

| Campo | Tipo | Restricciones |
| :--- | :--- | :--- |
| id | SERIAL | PK |
| nombre | VARCHAR(100) | NOT NULL |
| apellido | VARCHAR(100) | NOT NULL |
| carnet_id | VARCHAR(50) | UNIQUE, NOT NULL |
| correo | VARCHAR(150) | UNIQUE, NOT NULL |
| contrasena_hash | VARCHAR(255) | NOT NULL (encriptada) |
| telefono | VARCHAR(20) | NULL |
| direccion | VARCHAR(255) | NULL |
| fecha_nacimiento | DATE | NULL |
| genero | VARCHAR(20) | NULL |
| foto_url | VARCHAR(255) | NULL |
| rol | VARCHAR(20) | NOT NULL — `estudiante` / `tutor` / `administrador` |
| estado_aprobacion | VARCHAR(20) | NOT NULL, DEFAULT `pendiente` — `pendiente` / `aprobado` / `rechazado` |
| fecha_registro | TIMESTAMP | NOT NULL, DEFAULT NOW() |

Referencia a historias: HU-001, HU-002, HU-003, HU-013, HU-019.

---

## 2. tutores
Extiende `usuarios` con datos exclusivos del rol Tutor (relación 1 a 1).

| Campo | Tipo | Restricciones |
| :--- | :--- | :--- |
| id | SERIAL | PK |
| usuario_id | INTEGER | FK → usuarios(id), UNIQUE, NOT NULL |
| numero_identificacion_tutor | VARCHAR(50) | UNIQUE, NOT NULL |
| especialidad | VARCHAR(100) | NOT NULL |
| direccion_tutoria | VARCHAR(255) | NOT NULL — física u online |
| anio_inicio_tutorias | INTEGER | NULL |
| universidad_graduacion | VARCHAR(150) | NULL |

Referencia a historias: HU-002, HU-006, HU-007, HU-019.

---

## 3. administradores
Extiende `usuarios` con el segundo factor de autenticación (relación 1 a 1).

| Campo | Tipo | Restricciones |
| :--- | :--- | :--- |
| id | SERIAL | PK |
| usuario_id | INTEGER | FK → usuarios(id), UNIQUE, NOT NULL |
| password_2fa_hash | VARCHAR(255) | NOT NULL (encriptada, distinta a contrasena_hash) |

Referencia a historias: HU-004, HU-005.

---

## 4. horarios_tutor
Días y rango horario de atención de cada tutor (relación 1 a N con `tutores`).

| Campo | Tipo | Restricciones |
| :--- | :--- | :--- |
| id | SERIAL | PK |
| tutor_id | INTEGER | FK → tutores(id), NOT NULL |
| dia_semana | VARCHAR(15) | NOT NULL — `lunes`...`domingo` |
| hora_inicio | TIME | NOT NULL |
| hora_fin | TIME | NOT NULL |

Referencia a historias: HU-008, HU-017.

---

## 5. sesiones
Sesiones de tutoría programadas entre un Estudiante y un Tutor.

| Campo | Tipo | Restricciones |
| :--- | :--- | :--- |
| id | SERIAL | PK |
| estudiante_id | INTEGER | FK → usuarios(id), NOT NULL |
| tutor_id | INTEGER | FK → tutores(id), NOT NULL |
| fecha | DATE | NOT NULL |
| hora | TIME | NOT NULL |
| materia | VARCHAR(100) | NOT NULL |
| motivo | TEXT | NOT NULL |
| estado | VARCHAR(30) | NOT NULL, DEFAULT `pendiente` — `pendiente` / `atendida` / `cancelada_estudiante` / `cancelada_tutor` |
| resumen | TEXT | NULL — se llena al marcar como atendida |
| fecha_creacion | TIMESTAMP | NOT NULL, DEFAULT NOW() |

Referencia a historias: HU-009, HU-010, HU-011, HU-012, HU-014, HU-015, HU-016, HU-018.

---

## Relaciones (resumen)

```
usuarios (1) ───< tutores (1)
usuarios (1) ───< administradores (1)
tutores  (1) ───< horarios_tutor (N)
usuarios (1, como estudiante) ───< sesiones (N)
tutores  (1) ───< sesiones (N)
```

## Diagrama Entidad-Relación

Diagrama UML de Entidad-Relación (DER) que representa las tablas y relaciones de la base de datos EduConnect.

![](./img/DER_UML.png)

Diagrama de Entidad-Relacion realizado con Oracle SQL Developer Data Modeler y exportado en formato PNG. Se muestran las llaves primarias (PK), llaves foráneas (FK) y los tipos de relaciones (1 a 1, 1 a N).

![](./img/DER.png)



## Notas de normalización (3FN)
- No hay atributos repetidos ni grupos multivaluados: `horarios_tutor` es una
  tabla aparte precisamente para permitir múltiples días/horarios por tutor.
- Los datos exclusivos de Tutor y Administrador se separaron en tablas de
  extensión para no dejar columnas NULL en `usuarios` cuando el rol es
  Estudiante.
- Todo atributo depende únicamente de la llave primaria de su tabla (no hay
  dependencias transitivas: ej. `especialidad` depende de `tutores.id`, no de
  `usuarios.id` directamente).

### Validación de Normalización — 3FN
`[HU-023]` Diseño e implementación de la Base de Datos — EduConnect

Este documento analiza las 5 tablas del esquema contra la Primera (1FN),
Segunda (2FN) y Tercera (3FN) Forma Normal.

---

#### 1. usuarios

| Forma Normal | ¿Cumple? | Justificación |
| :--- | :--- | :--- |
| 1FN | Si | Todos los atributos son atómicos (un solo valor por celda). No hay campos repetidos ni listas dentro de una columna (ej. no se guarda "correo1, correo2" en una sola celda). Existe una llave primaria (`id`). |
| 2FN | Si | La llave primaria es simple (`id`, no compuesta), por lo que no puede existir dependencia parcial. Todos los atributos (nombre, correo, rol, etc.) dependen completamente de `id`. |
| 3FN | Si | No hay dependencias transitivas: ningún atributo no clave depende de otro atributo no clave. `rol` y `estado_aprobacion` describen directamente al usuario, no a otro atributo. |

---

#### 2. tutores

| Forma Normal | ¿Cumple? | Justificación |
| :--- | :--- | :--- |
| 1FN | Si | Atributos atómicos, llave primaria `id` definida. |
| 2FN | Si | Llave simple; todos los campos (`especialidad`, `direccion_tutoria`, etc.) dependen completamente de `id`, no de una parte de una llave compuesta. |
| 3FN | Si | `especialidad` y `direccion_tutoria` describen al tutor directamente, no a `usuario_id` de forma indirecta. No hay dependencia transitiva. Separar esta tabla de `usuarios` es justamente lo que evita que estos campos existan (como NULL) para Estudiantes y Administradores, mejorando la normalización general del esquema. |

---

#### 3. administradores

| Forma Normal | ¿Cumple? | Justificación |
| :--- | :--- | :--- |
| 1FN | Si | Atributos atómicos, llave primaria `id`. |
| 2FN | Si | Llave simple; `password_2fa_hash` depende completamente de `id`. |
| 3FN | Si | No hay atributos no clave adicionales que puedan generar dependencia transitiva; es la tabla más simple del esquema. |

---

#### 4. horarios_tutor

| Forma Normal | ¿Cumple? | Justificación |
| :--- | :--- | :--- |
| 1FN | Si | Cada fila representa un único bloque de horario (un día, una hora de inicio, una hora de fin). Esto es justamente lo que evita la violación de 1FN que existiría si se guardaran varios días/horarios en una sola celda de `tutores` (ej. "Lunes 8-10, Miércoles 14-16"). |
| 2FN | Si | Llave simple (`id`); `dia_semana`, `hora_inicio` y `hora_fin` dependen completamente de la llave, no de `tutor_id` únicamente en un sentido parcial. |
| 3FN | Si | No hay dependencias transitivas: el horario no depende de ningún otro atributo no clave, solo de la fila misma. |

---

#### 5. sesiones

| Forma Normal | ¿Cumple? | Justificación |
| :--- | :--- | :--- |
| 1FN | Si | Atributos atómicos; `materia` y `motivo` son campos de texto simples (no listas). Llave primaria `id`. |
| 2FN | Si | Llave simple; todos los atributos (`fecha`, `hora`, `estado`, `resumen`, etc.) dependen completamente de `id`, no de una combinación parcial de llaves. |
| 3FN | Si | No hay dependencia transitiva entre atributos no clave: `estado` y `resumen` describen a la sesión directamente. `estudiante_id` y `tutor_id` son llaves foráneas, no generan redundancia porque no se repiten datos del estudiante/tutor (nombre, correo, etc.) dentro de `sesiones`. |



# Funcionamiento del sistema (resumen)

### 1. Gestión de Identidades (El sistema de Usuarios)

La tabla `usuarios` es el corazón del sistema. **Todas las personas** que interactúan con la plataforma (sean estudiantes, tutores o administradores) deben registrarse primero aquí.

* **El Rol:** El campo `rol` define qué puede hacer esa persona.
* **El Estado de Aprobación:** Tienes un flujo de moderación integrado. Cuando alguien se registra (por ejemplo, un tutor), su `estado_aprobacion` es **'pendiente'**. No podrá dar clases hasta que un administrador cambie su estado a **'aprobado'**.

### 2. Perfiles Específicos (Relaciones 1 a 1)

Para evitar que la tabla `usuarios` se llene de columnas vacías (por ejemplo, un estudiante no necesita un "número de identificación de tutor"), utilizaste un excelente patrón de diseño:

* **Los Estudiantes:** Solo existen en la tabla `usuarios`. Toda su información (carnet, correo, etc.) está allí.
* **Los Tutores:** Tienen un registro en `usuarios` (para su login y datos básicos) **y además** un registro en la tabla `tutores`, unidos por el `usuario_id`. Aquí se guarda su especialidad, universidad, etc.
* **Los Administradores:** Igual que los tutores, tienen su propia tabla para guardar datos ultrasensibles, como el `password_2fa_hash` para autenticación de dos pasos.

### 3. Disponibilidad (Horarios de los Tutores)

Una vez que un tutor es aprobado, debe decir en qué momentos puede dar clases.

* Para eso sirve la tabla `horarios_tutor`.
* Un tutor puede tener múltiples registros aquí (ej. Lunes de 14:00 a 16:00, Miércoles de 08:00 a 10:00).
* **Validación automática:** La base de datos inteligentemente impide que el tutor cometa errores lógicos, como poner una hora de fin anterior a la de inicio (gracias a `hora_fin > hora_inicio`).

### 4. La Operación Principal (Las Sesiones)

Esta es la tabla donde ocurre el negocio de EduConnect. Cuando un estudiante quiere una tutoría, se crea un registro en la tabla `sesiones`.

* **Conexión:** La sesión une a un estudiante (usando su ID de la tabla `usuarios`) con un tutor (usando su ID de la tabla `tutores`).
* **El ciclo de vida de la sesión:** Toda sesión nace con estado **'pendiente'**. Dependiendo de lo que ocurra, el sistema puede actualizarla a **'atendida'**, **'cancelada_estudiante'** o **'cancelada_tutor'**.
* **Retroalimentación:** Una vez terminada la clase, el tutor puede escribir notas en el campo `resumen`.

### 5. Reglas de Integridad (La protección de tus datos)

La base de datos está programada para protegerse sola ante errores humanos:

* **Borrado en Cascada (`CASCADE`):** Si un administrador elimina a un usuario problemático de la base de datos, automáticamente se borrará su perfil de tutor, de administrador y sus horarios. No quedarán "datos fantasma".
* **Protección del Historial (`RESTRICT`):** Por el contrario, en la tabla `sesiones` se usó `ON DELETE RESTRICT`. Esto significa que **nadie puede borrar a un estudiante o a un tutor si ya han tenido sesiones**. Esto es vital para el historial académico y financiero; el sistema te obligará a desactivarlos en lugar de borrarlos, preservando el registro de las tutorías pasadas.
* **Velocidad (Índices):** Al final del script se agregaron índices (`INDEX`). Esto asegura que cuando la aplicación busque "todas las sesiones pendientes de un tutor", la base de datos entregue la información en milisegundos, sin importar si se tiene 10 o 100,000 registros.
