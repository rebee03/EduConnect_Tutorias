# Validación de Normalización — 3FN
`[HU-023]` Diseño e implementación de la Base de Datos — EduConnect

Este documento analiza las 5 tablas del esquema contra la Primera (1FN),
Segunda (2FN) y Tercera (3FN) Forma Normal.

---

## 1. usuarios

| Forma Normal | ¿Cumple? | Justificación |
| :--- | :--- | :--- |
| 1FN | Si | Todos los atributos son atómicos (un solo valor por celda). No hay campos repetidos ni listas dentro de una columna (ej. no se guarda "correo1, correo2" en una sola celda). Existe una llave primaria (`id`). |
| 2FN | Si | La llave primaria es simple (`id`, no compuesta), por lo que no puede existir dependencia parcial. Todos los atributos (nombre, correo, rol, etc.) dependen completamente de `id`. |
| 3FN | Si | No hay dependencias transitivas: ningún atributo no clave depende de otro atributo no clave. `rol` y `estado_aprobacion` describen directamente al usuario, no a otro atributo. |

---

## 2. tutores

| Forma Normal | ¿Cumple? | Justificación |
| :--- | :--- | :--- |
| 1FN | Si | Atributos atómicos, llave primaria `id` definida. |
| 2FN | Si | Llave simple; todos los campos (`especialidad`, `direccion_tutoria`, etc.) dependen completamente de `id`, no de una parte de una llave compuesta. |
| 3FN | Si | `especialidad` y `direccion_tutoria` describen al tutor directamente, no a `usuario_id` de forma indirecta. No hay dependencia transitiva. Separar esta tabla de `usuarios` es justamente lo que evita que estos campos existan (como NULL) para Estudiantes y Administradores, mejorando la normalización general del esquema. |

---

## 3. administradores

| Forma Normal | ¿Cumple? | Justificación |
| :--- | :--- | :--- |
| 1FN | Si | Atributos atómicos, llave primaria `id`. |
| 2FN | Si | Llave simple; `password_2fa_hash` depende completamente de `id`. |
| 3FN | Si | No hay atributos no clave adicionales que puedan generar dependencia transitiva; es la tabla más simple del esquema. |

---

## 4. horarios_tutor

| Forma Normal | ¿Cumple? | Justificación |
| :--- | :--- | :--- |
| 1FN | Si | Cada fila representa un único bloque de horario (un día, una hora de inicio, una hora de fin). Esto es justamente lo que evita la violación de 1FN que existiría si se guardaran varios días/horarios en una sola celda de `tutores` (ej. "Lunes 8-10, Miércoles 14-16"). |
| 2FN | Si | Llave simple (`id`); `dia_semana`, `hora_inicio` y `hora_fin` dependen completamente de la llave, no de `tutor_id` únicamente en un sentido parcial. |
| 3FN | Si | No hay dependencias transitivas: el horario no depende de ningún otro atributo no clave, solo de la fila misma. |

---

## 5. sesiones

| Forma Normal | ¿Cumple? | Justificación |
| :--- | :--- | :--- |
| 1FN | Si | Atributos atómicos; `materia` y `motivo` son campos de texto simples (no listas). Llave primaria `id`. |
| 2FN | Si | Llave simple; todos los atributos (`fecha`, `hora`, `estado`, `resumen`, etc.) dependen completamente de `id`, no de una combinación parcial de llaves. |
| 3FN | Si | No hay dependencia transitiva entre atributos no clave: `estado` y `resumen` describen a la sesión directamente. `estudiante_id` y `tutor_id` son llaves foráneas, no generan redundancia porque no se repiten datos del estudiante/tutor (nombre, correo, etc.) dentro de `sesiones`. |

---

## Conclusión general

El esquema completo (`usuarios`, `tutores`, `administradores`, `horarios_tutor`,
`sesiones`) cumple con la Tercera Forma Normal:

- **No hay redundancia de datos entre tablas**: la información de un tutor
  (nombre, correo) vive únicamente en `usuarios`; `sesiones` solo la referencia
  por `estudiante_id` / `tutor_id`, evitando duplicados y posibles
  inconsistencias si un usuario actualiza sus datos.
- **No hay grupos repetitivos**: los horarios múltiples de un tutor se
  modelaron como filas separadas en `horarios_tutor`, no como columnas
  repetidas en `tutores`.
- **No hay dependencias transitivas**: cada atributo no clave depende
  únicamente de la llave primaria de su propia tabla.
