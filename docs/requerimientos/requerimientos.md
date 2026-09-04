# Requerimientos Funcionales y No Funcionales — EduConnect

---

## Requerimientos Funcionales (RF)

### Módulo: Registro y Autenticación

| ID | Requerimiento | HU relacionada |
| :--- | :--- | :--- |
| RF-001 | El sistema debe permitir el registro de estudiantes solicitando nombre, apellido, carnet, correo, contraseña, teléfono, dirección, fecha de nacimiento, género y fotografía (opcional). | HU-001 |
| RF-002 | El sistema debe permitir el registro de tutores solicitando datos personales y profesionales (especialidad, dirección de tutoría, número de identificación, universidad de graduación, año de inicio de tutorías) y fotografía obligatoria. | HU-002 |
| RF-003 | El sistema debe validar que la contraseña tenga mínimo 8 caracteres, incluyendo mayúscula, minúscula y número. | HU-001, HU-002 |
| RF-004 | El sistema debe almacenar las contraseñas únicamente en forma encriptada. | HU-001, HU-002 |
| RF-005 | El sistema debe impedir el inicio de sesión de usuarios cuyo estado sea "pendiente de aprobación". | HU-003 |
| RF-006 | El sistema debe permitir el inicio de sesión de estudiantes y tutores mediante correo y contraseña. | HU-003 |
| RF-007 | El sistema debe implementar un segundo factor de autenticación para el rol Administrador mediante la carga de un archivo con contraseña encriptada. | HU-004, HU-005 |
| RF-008 | El sistema debe permitir al administrador aprobar o rechazar el registro de nuevos estudiantes y tutores. | HU-001/002/003 |

### Módulo: Estudiante

| ID | Requerimiento | HU relacionada |
| :--- | :--- | :--- |
| RF-009 | El sistema debe mostrar en la página principal del estudiante la lista de tutores aprobados disponibles. | HU-006 |
| RF-010 | El sistema debe permitir filtrar tutores por materia, experiencia, sexo, edad y universidad. | HU-007 |
| RF-011 | El sistema debe mostrar los horarios de disponibilidad de un tutor, filtrando por fecha. | HU-008 |
| RF-012 | El sistema debe permitir programar una sesión de tutoría, validando disponibilidad del tutor y evitando traslapes de horario. | HU-009 |
| RF-013 | El sistema debe permitir al estudiante visualizar sus sesiones activas. | HU-010 |
| RF-014 | El sistema debe permitir al estudiante cancelar una sesión programada. | HU-011 |
| RF-015 | El sistema debe mostrar al estudiante su historial de sesiones atendidas y canceladas. | HU-012 |
| RF-016 | El sistema debe permitir al estudiante visualizar y actualizar los datos de su perfil. | HU-013 |

### Módulo: Tutor

| ID | Requerimiento | HU relacionada |
| :--- | :--- | :--- |
| RF-017 | El sistema debe mostrar al tutor sus sesiones pendientes ordenadas por fecha más próxima. | HU-014 |
| RF-018 | El sistema debe permitir al tutor marcar una sesión como atendida y registrar un resumen de la tutoría. | HU-015 |
| RF-019 | El sistema debe permitir al tutor cancelar una sesión programada y notificar automáticamente al estudiante por correo electrónico. | HU-016 |
| RF-020 | El sistema debe permitir al tutor configurar y actualizar sus días y horario de atención. | HU-017 |
| RF-021 | El sistema debe mostrar al tutor su historial completo de sesiones. | HU-018 |
| RF-022 | El sistema debe permitir al tutor gestionar los datos de su perfil profesional. | HU-019 |

### Módulo: Administrador

| ID | Requerimiento | HU relacionada |
| :--- | :--- | :--- |
| RF-023 | El sistema debe mostrar un dashboard con métricas generales: total de estudiantes registrados, tutores aprobados y sesiones activas del mes. | HU-020 |
| RF-024 | El sistema debe permitir generar y exportar reportes de sesiones en formato PDF y Excel, filtrados por rango de fechas. | HU-021 |
| RF-025 | El sistema debe mostrar estadísticas de rendimiento por tutor (sesiones atendidas, canceladas, calificación promedio). | HU-022 |

---

## Requerimientos No Funcionales (RNF)

### Seguridad

| ID | Requerimiento |
| :--- | :--- |
| RNF-001 | Las contraseñas deben almacenarse únicamente en forma encriptada (bcrypt, costo mínimo 10). |
| RNF-002 | El sistema debe implementar autenticación de dos factores para el rol Administrador. |
| RNF-003 | El sistema no debe exponer información sensible (contraseñas, hashes, tokens) en logs ni en respuestas de la API. |

### Rendimiento

| ID | Requerimiento |
| :--- | :--- |
| RNF-004 | Las consultas de búsqueda y filtrado de tutores deben responder en menos de 2 segundos bajo condiciones normales de uso. |
| RNF-005 | El sistema debe soportar al menos 50 usuarios concurrentes sin degradación perceptible del servicio. |

### Usabilidad

| ID | Requerimiento |
| :--- | :--- |
| RNF-006 | La interfaz debe ser responsiva, funcionando correctamente en dispositivos móviles y de escritorio. |
| RNF-007 | Los mensajes de error deben ser claros y específicos, indicando al usuario la causa y, cuando aplique, una posible solución. |

### Disponibilidad

| ID | Requerimiento |
| :--- | :--- |
| RNF-008 | El sistema debe desplegarse mediante contenedores Docker, garantizando un entorno reproducible en cualquier máquina con Docker instalado. |
| RNF-009 | La base de datos debe persistir los datos entre reinicios del contenedor mediante volúmenes Docker. |

### Mantenibilidad

| ID | Requerimiento |
| :--- | :--- |
| RNF-010 | El desarrollo debe seguir el flujo Gitflow, con ramas `feature/` por tarea y convención de commits (`feat`, `fix`, `docs`, etc.) para mantener trazabilidad del proyecto. |
| RNF-011 | El sistema debe contar con documentación técnica y de usuario actualizada (Manual Técnico, Manual de Usuario, README) accesible desde la raíz del repositorio. |

---

