# Product Backlog — EduConnect

Este documento contiene las historias de usuario para el desarrollo de la plataforma EduConnect, organizadas por fases y corregidas en base a los resultados de la auditoría de calidad.
Cada historia describe una funcionalidad desde la perspectiva del usuario final y cumple estrictamente con los criterios INVEST, formato, dependencias lógicas y diseño técnico.

---

## Formato Estándar de la Historia de Usuario

| Campo | Detalle |
| :--- | :--- |
| **ID** | `[HU-00X]` |
| **TÍTULO** | `[Nombre corto y descriptivo de la funcionalidad]` |
| **DESCRIPCIÓN** | Como `[tipo de usuario]`,<br>quiero `[acción o funcionalidad que necesita]`,<br>para `[beneficio u objetivo que busca lograr]`. |
| **CRITERIOS DE ACEPTACIÓN** | 1. `[Condición específica]`<br>2. `[Condición específica]`<br>3. `[Condición específica]` |
| **PRIORIDAD** | `[🔴 ALTA / 🟠 MEDIA / 🟢 BAJA]` |
| **ESTIMACIÓN** | Pendiente – se definirá en el primer Sprint Planning |
| **DEPENDENCIAS** | `[Ninguna / HU-00X]` |
| **MÓDULO** | `[Módulo correspondiente]` |

---

## Módulo 1: Módulo de Registro y Autenticación

### HU-001
| Campo | Detalle |
| :--- | :--- |
| **ID** | HU-001 |
| **TÍTULO** | Registro de Estudiante |
| **DESCRIPCIÓN** | Como estudiante no registrado,<br>quiero completar un formulario de registro con mis datos personales y credenciales,<br>para poder solicitar acceso a la plataforma EduConnect. |
| **CRITERIOS DE ACEPTACIÓN** | 1. El formulario solicita: nombre, apellido, carnet (ID universitario), género, dirección, teléfono, fecha de nacimiento, correo electrónico, contraseña y fotografía (opcional).<br>2. El sistema valida que la contraseña tenga mínimo 8 caracteres e incluya al menos una minúscula, una mayúscula y un número; si no cumple, muestra un mensaje de error específico.<br>3. El sistema valida que el correo y el carnet no estén duplicados en la base de datos antes de crear el registro.<br>4. La contraseña se almacena encriptada en la base de datos (nunca en texto plano).<br>5. Al completarse el registro, el estado del usuario queda como "Pendiente de aprobación" y no puede iniciar sesión hasta ser aprobado por un administrador. |
| **PRIORIDAD** | 🔴 ALTA |
| **ESTIMACIÓN** | Pendiente – se definirá en el primer Sprint Planning |
| **DEPENDENCIAS** | Ninguna |
| **MÓDULO** | Registro y Autenticación |

---

### HU-002
| Campo | Detalle |
| :--- | :--- |
| **ID** | HU-002 |
| **TÍTULO** | Registro de Tutor |
| **DESCRIPCIÓN** | Como tutor no registrado,<br>quiero completar un formulario de registro con mis datos personales, profesionales y credenciales,<br>para poder ofrecer sesiones de tutoría en la plataforma. |
| **CRITERIOS DE ACEPTACIÓN** | 1. El formulario solicita: nombre, apellido, carnet o ID, fecha de nacimiento, género, dirección, teléfono, fotografía (obligatoria), número de identificación de tutor, especialidad, dirección de tutoría (física u online), correo electrónico, año de inicio de tutorías, universidad de graduación y contraseña.<br>2. El sistema no permite completar el registro si la fotografía no fue adjuntada, ya que es obligatoria para este rol.<br>3. La contraseña se valida con las mismas reglas de seguridad (mínimo 8 caracteres, mayúscula, minúscula y número) y se almacena encriptada.<br>4. El sistema valida que el correo y el número de identificación de tutor no estén duplicados en la base de datos.<br>5. Al completarse el registro, el estado del usuario queda como "Pendiente de aprobación" y no puede iniciar sesión hasta ser aprobado por un administrador. |
| **PRIORIDAD** | 🔴 ALTA |
| **ESTIMACIÓN** | Pendiente – se definirá en el primer Sprint Planning |
| **DEPENDENCIAS** | Ninguna |
| **MÓDULO** | Registro y Autenticación |

---

### HU-003
| Campo | Detalle |
| :--- | :--- |
| **ID** | HU-003 |
| **TÍTULO** | Inicio de sesión de Estudiante y Tutor |
| **DESCRIPCIÓN** | Como estudiante o tutor registrado,<br>quiero iniciar sesión con mi correo electrónico y contraseña,<br>para acceder a las funcionalidades correspondientes a mi rol en la plataforma. |
| **CRITERIOS DE ACEPTACIÓN** | 1. El sistema valida el correo y la contraseña ingresados contra los datos almacenados (la contraseña se compara en su forma encriptada).<br>2. Si el usuario aún no ha sido aprobado por un administrador, el sistema impide el inicio de sesión y muestra un mensaje indicando que la cuenta está pendiente de aprobación.<br>3. Si las credenciales son incorrectas, el sistema muestra un mensaje de error específico indicando el problema (correo no encontrado o contraseña incorrecta).<br>4. La pantalla de inicio de sesión incluye un enlace visible a "Registrarse" para usuarios que aún no tienen cuenta.<br>5. Al iniciar sesión exitosamente, el usuario es redirigido a la página principal correspondiente a su rol (Estudiante o Tutor). |
| **PRIORIDAD** | 🔴 ALTA |
| **ESTIMACIÓN** | Pendiente – se definirá en el primer Sprint Planning |
| **DEPENDENCIAS** | HU-001, HU-002 |
| **MÓDULO** | Registro y Autenticación |

---

### HU-004
| Campo | Detalle |
| :--- | :--- |
| **ID** | HU-004 |
| **TÍTULO** | Inicio de sesión del Administrador (primer factor) |
| **DESCRIPCIÓN** | Como administrador,<br>quiero iniciar sesión con un usuario y contraseña predeterminados,<br>para comenzar el proceso de autenticación de dos factores y acceder posteriormente al panel administrativo. |
| **CRITERIOS DE ACEPTACIÓN** | 1. El sistema valida el usuario y la contraseña predeterminados del administrador contra la base de datos.<br>2. Si la validación es exitosa, el sistema redirige automáticamente a la pantalla de segunda autenticación (2FA).<br>3. Si las credenciales son incorrectas, el sistema muestra un mensaje de error y no permite avanzar al segundo factor de autenticación. |
| **PRIORIDAD** | 🔴 ALTA |
| **ESTIMACIÓN** | Pendiente – se definirá en el primer Sprint Planning |
| **DEPENDENCIAS** | Ninguna |
| **MÓDULO** | Registro y Autenticación |

---

### HU-005
| Campo | Detalle |
| :--- | :--- |
| **ID** | HU-005 |
| **TÍTULO** | Segunda autenticación del Administrador (2FA con archivo) |
| **DESCRIPCIÓN** | Como administrador,<br>quiero subir un archivo `auth2-ayd1.txt` que contiene una contraseña encriptada como segundo factor de autenticación,<br>para garantizar un acceso seguro al panel principal del sistema. |
| **CRITERIOS DE ACEPTACIÓN** | 1. La pantalla de segunda autenticación permite subir el archivo `auth2-ayd1.txt`.<br>2. El sistema compara la contraseña encriptada contenida en el archivo contra la contraseña encriptada de segundo factor almacenada en la base de datos.<br>3. La contraseña del primer factor (login) y la del segundo factor (archivo) son diferentes entre sí, tal como lo exige el enunciado.<br>4. Solo si ambas validaciones (usuario/contraseña y archivo) son exitosas, el administrador obtiene acceso a la página principal del panel.<br>5. Si el archivo no es válido o la contraseña no coincide, el sistema muestra un mensaje de error y deniega el acceso. |
| **PRIORIDAD** | 🔴 ALTA |
| **ESTIMACIÓN** | Pendiente – se definirá en el primer Sprint Planning |
| **DEPENDENCIAS** | HU-004 |
| **MÓDULO** | Registro y Autenticación |

---

## Módulo 2: Módulo Estudiante

### HU-006
| Campo | Detalle |
| :--- | :--- |
| **ID** | HU-006 |
| **TÍTULO** | Visualización de tutores disponibles en página principal |
| **DESCRIPCIÓN** | Como estudiante,<br>quiero visualizar en mi página principal la lista de tutores registrados en la plataforma,<br>para conocer rápidamente quiénes están disponibles para brindarme tutoría. |
| **CRITERIOS DE ACEPTACIÓN** | 1. El sistema muestra el nombre completo, especialidad, dirección de tutoría y fotografía de cada tutor aprobado.<br>2. La lista excluye a los tutores con los cuales el estudiante ya tiene una sesión activa.<br>3. Solo se muestran tutores que han sido aprobados por el administrador. |
| **PRIORIDAD** | 🔴 ALTA |
| **ESTIMACIÓN** | Pendiente – se definirá en el primer Sprint Planning |
| **DEPENDENCIAS** | Ninguna |
| **MÓDULO** | Proceso Núcleo – Módulo Estudiante |

---

### HU-007
| Campo | Detalle |
| :--- | :--- |
| **ID** | HU-007 |
| **TÍTULO** | Búsqueda avanzada de tutores |
| **DESCRIPCIÓN** | Como estudiante,<br>quiero filtrar a los tutores por materia, años de experiencia, sexo, edad y universidad,<br>para encontrar de forma rápida y precisa al tutor que mejor se ajuste a mis necesidades. |
| **CRITERIOS DE ACEPTACIÓN** | 1. El sistema permite aplicar uno o varios filtros de forma simultánea (materia, experiencia, sexo, edad, universidad).<br>2. Los resultados muestran únicamente tutores que cumplen con todos los criterios seleccionados.<br>3. La información desplegada en los resultados es la misma que se muestra en la página principal (nombre, especialidad, dirección, foto). |
| **PRIORIDAD** | 🔴 ALTA |
| **ESTIMACIÓN** | Pendiente – se definirá en el primer Sprint Planning |
| **DEPENDENCIAS** | HU-006 |
| **MÓDULO** | Proceso Núcleo – Módulo Estudiante |

---

### HU-008
| Campo | Detalle |
| :--- | :--- |
| **ID** | HU-008 |
| **TÍTULO** | Consulta de horarios y disponibilidad del tutor |
| **DESCRIPCIÓN** | Como estudiante,<br>quiero visualizar los días y horarios de atención de un tutor, filtrando por fecha,<br>para saber en qué momentos puedo agendar una sesión con él. |
| **CRITERIOS DE ACEPTACIÓN** | 1. Al seleccionar un tutor, el sistema muestra los días y el rango de horario en que atiende.<br>2. El estudiante puede filtrar por una fecha específica y visualizar los horarios ocupados y disponibles de ese día.<br>3. Si el tutor no atiende en la fecha seleccionada, el sistema lo indica claramente al estudiante. |
| **PRIORIDAD** | 🔴 ALTA |
| **ESTIMACIÓN** | Pendiente – se definirá en el primer Sprint Planning |
| **DEPENDENCIAS** | HU-006, HU-017 |
| **MÓDULO** | Proceso Núcleo – Módulo Estudiante |

---

### HU-009
| Campo | Detalle |
| :--- | :--- |
| **ID** | HU-009 |
| **TÍTULO** | Programación de sesión de tutoría |
| **DESCRIPCIÓN** | Como estudiante,<br>quiero programar una sesión de tutoría con un tutor indicando fecha, hora, materia y motivo,<br>para recibir apoyo académico en el tema que necesito. |
| **CRITERIOS DE ACEPTACIÓN** | 1. El sistema valida que la fecha seleccionada esté dentro de los días que atiende el tutor.<br>2. El sistema valida que el horario esté disponible y no genere traslapes con otras sesiones del tutor o del estudiante.<br>3. Un estudiante no puede tener más de una sesión activa con el mismo tutor, ni dos sesiones el mismo día a la misma hora.<br>4. Si alguna validación falla, el sistema muestra un mensaje claro indicando el motivo por el cual no se puede generar la sesión. |
| **PRIORIDAD** | 🔴 ALTA |
| **ESTIMACIÓN** | Pendiente – se definirá en el primer Sprint Planning |
| **DEPENDENCIAS** | HU-008 |
| **MÓDULO** | Proceso Núcleo – Módulo Estudiante |

---

### HU-010
| Campo | Detalle |
| :--- | :--- |
| **ID** | HU-010 |
| **TÍTULO** | Visualización de sesiones activas |
| **DESCRIPCIÓN** | Como estudiante,<br>quiero visualizar la lista de sesiones que he programado y que aún no han sido atendidas,<br>para llevar control de mis próximas tutorías. |
| **CRITERIOS DE ACEPTACIÓN** | 1. El sistema muestra fecha, hora, nombre del tutor, materia, dirección de tutoría y motivo de cada sesión activa.<br>2. Solo se listan las sesiones que no han sido atendidas ni canceladas.<br>3. La información se actualiza automáticamente al programar o cancelar una sesión. |
| **PRIORIDAD** | 🟠 MEDIA |
| **ESTIMACIÓN** | Pendiente – se definirá en el primer Sprint Planning |
| **DEPENDENCIAS** | HU-009 |
| **MÓDULO** | Proceso Núcleo – Módulo Estudiante |

---

### HU-011
| Campo | Detalle |
| :--- | :--- |
| **ID** | HU-011 |
| **TÍTULO** | Cancelación de sesión por parte del estudiante |
| **DESCRIPCIÓN** | Como estudiante,<br>quiero cancelar una sesión de tutoría que ya he programado,<br>para liberar el horario cuando ya no pueda asistir. |
| **CRITERIOS DE ACEPTACIÓN** | 1. El sistema solicita una confirmación antes de cancelar la sesión.<br>2. Al confirmar, la sesión desaparece de la lista de sesiones activas y su estado cambia a "Cancelada por el estudiante".<br>3. El horario cancelado queda nuevamente disponible para que otros estudiantes puedan reservarlo. |
| **PRIORIDAD** | 🟠 MEDIA |
| **ESTIMACIÓN** | Pendiente – se definirá en el primer Sprint Planning |
| **DEPENDENCIAS** | HU-010 |
| **MÓDULO** | Proceso Núcleo – Módulo Estudiante |

---

### HU-012
| Campo | Detalle |
| :--- | :--- |
| **ID** | HU-012 |
| **TÍTULO** | Historial de sesiones del estudiante |
| **DESCRIPCIÓN** | Como estudiante,<br>quiero consultar el historial de mis sesiones atendidas y canceladas,<br>para llevar un control de las tutorías que he recibido a lo largo del tiempo. |
| **CRITERIOS DE ACEPTACIÓN** | 1. El sistema muestra fecha, tutor, materia, dirección, motivo y estado (Atendido / Cancelado por estudiante / Cancelado por tutor) de cada sesión pasada.<br>2. En las sesiones atendidas se muestra el resumen registrado por el tutor.<br>3. Las sesiones se presentan ordenadas cronológicamente, permitiendo distinguir visualmente cada estado. |
| **PRIORIDAD** | 🟠 MEDIA |
| **ESTIMACIÓN** | Pendiente – se definirá en el primer Sprint Planning |
| **DEPENDENCIAS** | HU-011, HU-016 |
| **MÓDULO** | Proceso Núcleo – Módulo Estudiante |

---

### HU-013
| Campo | Detalle |
| :--- | :--- |
| **ID** | HU-013 |
| **TÍTULO** | Visualización y actualización de perfil del estudiante |
| **DESCRIPCIÓN** | Como estudiante,<br>quiero visualizar y actualizar los datos de mi perfil,<br>para mantener mi información personal correcta y actualizada dentro de la plataforma. |
| **CRITERIOS DE ACEPTACIÓN** | 1. El sistema muestra todos los datos registrados del estudiante en una vista clara.<br>2. El estudiante puede modificar cualquier campo de su perfil, excepto el correo electrónico.<br>3. Si el estudiante actualiza su contraseña, esta se almacena nuevamente encriptada en la base de datos. |
| **PRIORIDAD** | 🟢 BAJA |
| **ESTIMACIÓN** | Pendiente – se definirá en el primer Sprint Planning |
| **DEPENDENCIAS** | HU-001 |
| **MÓDULO** | Proceso Núcleo – Módulo Estudiante |

---

## Módulo 3: Módulo Tutor

### HU-014
| Campo | Detalle |
| :--- | :--- |
| **ID** | HU-014 |
| **TÍTULO** | Visualización de sesiones pendientes del tutor |
| **DESCRIPCIÓN** | Como tutor,<br>quiero visualizar todas las sesiones que tengo pendientes por atender ordenadas por fecha más próxima,<br>para planificar mi agenda de tutorías y atender a los estudiantes de forma organizada. |
| **CRITERIOS DE ACEPTACIÓN** | 1. Al iniciar sesión, el tutor es redirigido a una vista que lista todas sus sesiones pendientes ordenadas por fecha ascendente (la más próxima primero).<br>2. Cada sesión muestra como mínimo: fecha, hora, nombre completo del estudiante, materia seleccionada para la tutoría y motivo de la sesión.<br>3. Si el tutor no tiene sesiones pendientes, el sistema muestra un mensaje informativo indicando que no hay sesiones por atender. |
| **PRIORIDAD** | 🔴 ALTA |
| **ESTIMACIÓN** | Pendiente – se definirá en el primer Sprint Planning |
| **DEPENDENCIAS** | HU-002, HU-003 |
| **MÓDULO** | Módulo Tutor |

---

### HU-015
| Campo | Detalle |
| :--- | :--- |
| **ID** | HU-015 |
| **TÍTULO** | Registro de atención y resumen de sesión |
| **DESCRIPCIÓN** | Como tutor,<br>quiero marcar una sesión como atendida y registrar un resumen de la tutoría realizada,<br>para llevar un control del progreso académico del estudiante y proveer retroalimentación estructurada. |
| **CRITERIOS DE ACEPTACIÓN** | 1. El tutor puede presionar un botón "Atender" en cualquier sesión de su lista de pendientes, lo que despliega un formulario para ingresar el resumen de la sesión (recomendaciones y observaciones).<br>2. Al confirmar el resumen, el estado de la sesión cambia a "Atendido" y desaparece de la lista de sesiones pendientes.<br>3. El resumen registrado queda asociado a la sesión y es visible para el estudiante en su historial de sesiones. |
| **PRIORIDAD** | 🔴 ALTA |
| **ESTIMACIÓN** | Pendiente – se definirá en el primer Sprint Planning |
| **DEPENDENCIAS** | HU-014 |
| **MÓDULO** | Módulo Tutor |

---

### HU-016
| Campo | Detalle |
| :--- | :--- |
| **ID** | HU-016 |
| **TÍTULO** | Cancelación de sesión con notificación al estudiante |
| **DESCRIPCIÓN** | Como tutor,<br>quiero poder cancelar una sesión programada con un estudiante y que el sistema notifique automáticamente al estudiante por correo electrónico,<br>para comunicar de forma oportuna cualquier inconveniente que impida realizar la tutoría. |
| **CRITERIOS DE ACEPTACIÓN** | 1. El tutor puede cancelar cualquier sesión desde su lista de sesiones pendientes; al hacerlo, la sesión desaparece de dicha lista.<br>2. El sistema envía automáticamente un correo electrónico al estudiante afectado con la siguiente información mínima: fecha y hora de la sesión cancelada, materia, nombre del tutor, motivo de la cancelación y un mensaje de disculpa.<br>3. La sesión cancelada queda registrada en el historial de ambos usuarios con el estado "Cancelado por tutor". |
| **PRIORIDAD** | 🔴 ALTA |
| **ESTIMACIÓN** | Pendiente – se definirá en el primer Sprint Planning |
| **DEPENDENCIAS** | HU-014 |
| **MÓDULO** | Módulo Tutor |

---

### HU-017
| Campo | Detalle |
| :--- | :--- |
| **ID** | HU-017 |
| **TÍTULO** | Configuración y actualización de horarios de atención |
| **DESCRIPCIÓN** | Como tutor,<br>quiero establecer y poder modificar los días y el horario en que estaré disponible para dar tutorías,<br>para que los estudiantes conozcan mi disponibilidad real y puedan programar sesiones dentro de mis horarios activos. |
| **CRITERIOS DE ACEPTACIÓN** | 1. El tutor puede seleccionar los días de la semana en que atenderá y definir un rango horario único que aplica a todos esos días.<br>2. El tutor puede modificar sus días u horario en cualquier momento; si existen sesiones activas fuera del nuevo rango horario propuesto, el sistema impide la actualización y muestra un mensaje indicando que deben reprogramarse o cancelarse primero.<br>3. Los horarios actualizados se reflejan de inmediato en la vista de disponibilidad que consultan los estudiantes. |
| **PRIORIDAD** | 🔴 ALTA |
| **ESTIMACIÓN** | Pendiente – se definirá en el primer Sprint Planning |
| **DEPENDENCIAS** | HU-002 |
| **MÓDULO** | Módulo Tutor |

---

### HU-018
| Campo | Detalle |
| :--- | :--- |
| **ID** | HU-018 |
| **TÍTULO** | Historial de sesiones del tutor |
| **DESCRIPCIÓN** | Como tutor,<br>quiero consultar el historial completo de mis sesiones atendidas y canceladas,<br>para llevar un registro preciso de mi actividad pasada en la plataforma. |
| **CRITERIOS DE ACEPTACIÓN** | 1. El tutor puede acceder a una vista de historial que lista todas sus sesiones pasadas (atendidas, canceladas por él o por el estudiante).<br>2. Se muestra como mínimo: fecha, hora, nombre del estudiante, materia y estado de la sesión.<br>3. Las sesiones se presentan ordenadas cronológicamente para facilitar su auditoría y seguimiento. |
| **PRIORIDAD** | 🟠 MEDIA |
| **ESTIMACIÓN** | Pendiente – se definirá en el primer Sprint Planning |
| **DEPENDENCIAS** | HU-015, HU-016 |
| **MÓDULO** | Módulo Tutor |

---

### HU-019
| Campo | Detalle |
| :--- | :--- |
| **ID** | HU-019 |
| **TÍTULO** | Gestión de perfil del tutor |
| **DESCRIPCIÓN** | Como tutor,<br>quiero mantener actualizada la información de mi perfil profesional,<br>para asegurar que los estudiantes vean datos precisos y actualizados sobre mí. |
| **CRITERIOS DE ACEPTACIÓN** | 1. El tutor puede ver y editar cualquier campo de su perfil (nombre, especialidad, dirección de tutoría, teléfono, fotografía), con excepción del correo electrónico.<br>2. Los cambios en el perfil se guardan correctamente en la base de datos.<br>3. Los cambios se reflejan de inmediato en la información pública visible para los estudiantes. |
| **PRIORIDAD** | 🟠 MEDIA |
| **ESTIMACIÓN** | Pendiente – se definirá en el primer Sprint Planning |
| **DEPENDENCIAS** | HU-002 |
| **MÓDULO** | Módulo Tutor |

---

## Módulo 4: Módulo Administrador

### HU-020
| Campo | Detalle |
| :--- | :--- |
| **ID** | HU-020 |
| **TÍTULO** | Dashboard general del administrador |
| **DESCRIPCIÓN** | Como administrador,<br>quiero visualizar un panel central con métricas generales del sistema,<br>para monitorear el uso global de la plataforma EduConnect. |
| **CRITERIOS DE ACEPTACIÓN** | 1. El panel muestra el total de estudiantes registrados, el total de tutores aprobados y el número de sesiones activas en el mes actual.<br>2. La información se actualiza en tiempo real cada vez que el administrador ingresa o recarga el panel.<br>3. El diseño del dashboard es responsivo y permite visualizar las métricas correctamente tanto en dispositivos móviles como de escritorio. |
| **PRIORIDAD** | 🟠 MEDIA |
| **ESTIMACIÓN** | Pendiente – se definirá en el primer Sprint Planning |
| **DEPENDENCIAS** | HU-004, HU-005 |
| **MÓDULO** | Reportes, Panel Administrativo y Métricas |

---

### HU-021
| Campo | Detalle |
| :--- | :--- |
| **ID** | HU-021 |
| **TÍTULO** | Generación y exportación de reportes |
| **DESCRIPCIÓN** | Como administrador,<br>quiero generar y exportar reportes de sesiones de tutoría en formato PDF y Excel,<br>para llevar un control detallado y mantener respaldos de la actividad académica. |
| **CRITERIOS DE ACEPTACIÓN** | 1. El sistema incluye un formulario con filtros de rango de fechas (fecha inicio y fecha fin) para acotar la información del reporte.<br>2. Al generar el reporte, el sistema muestra una tabla de previsualización con los datos obtenidos.<br>3. Existen dos botones claramente visibles para exportar los resultados: "Descargar PDF" y "Descargar Excel", los cuales generan el archivo correspondiente con el formato correcto. |
| **PRIORIDAD** | 🟠 MEDIA |
| **ESTIMACIÓN** | Pendiente – se definirá en el primer Sprint Planning |
| **DEPENDENCIAS** | HU-020 |
| **MÓDULO** | Reportes, Panel Administrativo y Métricas |

---

### HU-022
| Campo | Detalle |
| :--- | :--- |
| **ID** | HU-022 |
| **TÍTULO** | Estadísticas de rendimiento por tutor |
| **DESCRIPCIÓN** | Como administrador,<br>quiero visualizar métricas y estadísticas del desempeño de cada tutor,<br>para evaluar la calidad de las tutorías impartidas en la plataforma. |
| **CRITERIOS DE ACEPTACIÓN** | 1. El sistema muestra indicadores clave por tutor, tales como el número total de sesiones atendidas, sesiones canceladas y calificaciones promedio (si aplica).<br>2. El administrador puede filtrar el rendimiento por tutor individual o por rangos de fechas específicos.<br>3. Los datos estadísticos se presentan en tablas y gráficos claros para facilitar la toma de decisiones. |
| **PRIORIDAD** | 🟢 BAJA |
| **ESTIMACIÓN** | Pendiente – se definirá en el primer Sprint Planning |
| **DEPENDENCIAS** | HU-020 |
| **MÓDULO** | Reportes, Panel Administrativo y Métricas |
 
### HU-023
| Campo | Detalle |
| :--- | :--- |
| **ID** | HU-023 |
| **TÍTULO** | Diseño e implementación de la Base de Datos |
| **DESCRIPCIÓN** | Como equipo de desarrollo,<br>quiero contar con una base de datos relacional (PostgreSQL) correctamente diseñada e implementada,<br>para que todos los módulos del sistema puedan almacenar y consultar información de forma consistente y confiable. |
| **CRITERIOS DE ACEPTACIÓN** | 1. El esquema cubre todas las entidades necesarias para los módulos de Registro/Autenticación, Estudiante, Tutor y Administrador (usuarios, tutores, sesiones, horarios, etc.).<br>2. Las tablas cumplen al menos con la Tercera Forma Normal (3FN), evitando redundancia de datos.<br>3. La base de datos se despliega y persiste mediante un contenedor Docker (docker-compose) documentado.<br>4. Se definen correctamente las llaves primarias y foráneas entre las tablas relacionadas, reflejando las dependencias funcionales del sistema (ej. Sesión depende de Estudiante y Tutor). |
| **PRIORIDAD** | 🔴 ALTA |
| **ESTIMACIÓN** | Pendiente – se definirá en el primer Sprint Planning |
| **DEPENDENCIAS** | Ninguna |
| **MÓDULO** | Base de Datos & DER |
 
---
 
### HU-024
| Campo | Detalle |
| :--- | :--- |
| **ID** | HU-024 |
| **TÍTULO** | Diagrama Entidad-Relación (DER) |
| **DESCRIPCIÓN** | Como equipo de desarrollo,<br>quiero contar con un Diagrama Entidad-Relación normalizado y documentado,<br>para tener una referencia visual clara de la estructura de datos antes y durante la implementación. |
| **CRITERIOS DE ACEPTACIÓN** | 1. El DER incluye todas las entidades, atributos, tipos de datos y relaciones (cardinalidad) del sistema.<br>2. El diagrama refleja fielmente el esquema implementado en la base de datos.<br>3. Se entrega en un formato estándar (notación Crow's Foot u otra reconocida) e incluido en la documentación del proyecto. |
| **PRIORIDAD** | 🔴 ALTA |
| **ESTIMACIÓN** | Pendiente – se definirá en el primer Sprint Planning |
| **DEPENDENCIAS** | HU-023 |
| **MÓDULO** | Base de Datos & DER |
 
---
 
### HU-025
| Campo | Detalle |
| :--- | :--- |
| **ID** | HU-025 |
| **TÍTULO** | Scripts de inicialización y datos de prueba (Seeders) |
| **DESCRIPCIÓN** | Como equipo de desarrollo,<br>quiero contar con scripts SQL de inicialización y carga de datos de prueba (seeders),<br>para levantar un entorno de desarrollo funcional con datos representativos sin captura manual. |
| **CRITERIOS DE ACEPTACIÓN** | 1. Existe un script que crea todas las tablas del esquema desde cero.<br>2. Existe un seeder que inserta datos de prueba realistas para cada rol (Estudiantes, Tutores, Administrador) y sesiones de ejemplo.<br>3. Los scripts se ejecutan automáticamente al levantar el contenedor Docker de la base de datos.<br>4. Los datos de prueba permiten validar los flujos principales (login, búsqueda de tutores, programación de sesiones) sin registrar usuarios manualmente. |
| **PRIORIDAD** | 🟠 MEDIA |
| **ESTIMACIÓN** | Pendiente – se definirá en el primer Sprint Planning |
| **DEPENDENCIAS** | HU-023 |
| **MÓDULO** | Base de Datos & DER |
 
---
 
### HU-026
| Campo | Detalle |
| :--- | :--- |
| **ID** | HU-026 |
| **TÍTULO** | Requerimientos Funcionales y No Funcionales |
| **DESCRIPCIÓN** | Como equipo de proyecto,<br>quiero contar con un documento de Requerimientos Funcionales y No Funcionales en Markdown,<br>para tener una referencia formal y compartida de qué debe hacer el sistema y bajo qué condiciones de calidad. |
| **CRITERIOS DE ACEPTACIÓN** | 1. El documento lista los requerimientos funcionales agrupados por módulo (Registro/Autenticación, Estudiante, Tutor, Administrador).<br>2. Incluye requerimientos no funcionales (seguridad, rendimiento, usabilidad, disponibilidad) con criterios medibles cuando sea posible.<br>3. Cada requerimiento tiene un identificador único (RF-001, RNF-001, etc.) para poder referenciarlo desde otras partes de la documentación. |
| **PRIORIDAD** | 🔴 ALTA |
| **ESTIMACIÓN** | Pendiente – se definirá en el primer Sprint Planning |
| **DEPENDENCIAS** | Ninguna |
| **MÓDULO** | Documentación / Requerimientos |
 
---
 
### HU-027
| Campo | Detalle |
| :--- | :--- |
| **ID** | HU-027 |
| **TÍTULO** | Diagrama de Casos de Uso |
| **DESCRIPCIÓN** | Como equipo de proyecto,<br>quiero contar con el Diagrama de Casos de Uso del sistema (CUN Core, primera descomposición y CUN expandidos),<br>para visualizar claramente las interacciones entre los actores y las funcionalidades del sistema. |
| **CRITERIOS DE ACEPTACIÓN** | 1. El CUN Core identifica los actores principales (Estudiante, Tutor, Administrador) y sus casos de uso de alto nivel.<br>2. Se realiza la primera descomposición de los casos de uso complejos, y los casos críticos (registro, login, programación de sesión) cuentan con su CUN expandido (flujo normal, flujos alternos y excepciones).<br>3. El diagrama es coherente con las historias de usuario ya definidas en el Product Backlog. |
| **PRIORIDAD** | 🔴 ALTA |
| **ESTIMACIÓN** | Pendiente – se definirá en el primer Sprint Planning |
| **DEPENDENCIAS** | HU-026 |
| **MÓDULO** | Documentación / Casos de Uso |
 
---
 
## Sprint 2 — Documentación Markdown
 
### HU-028
| Campo | Detalle |
| :--- | :--- |
| **ID** | HU-028 |
| **TÍTULO** | Manual Técnico |
| **DESCRIPCIÓN** | Como integrante nuevo del equipo o evaluador del proyecto,<br>quiero contar con un Manual Técnico que explique instalación, arquitectura con Docker, configuración del entorno y decisiones técnicas,<br>para poder levantar y entender el sistema sin depender de explicaciones verbales del equipo. |
| **CRITERIOS DE ACEPTACIÓN** | 1. Incluye guía paso a paso para instalar y levantar el proyecto localmente con Docker (requisitos previos, comandos, variables de entorno).<br>2. Describe la arquitectura general del sistema (servicios, contenedores, base de datos) con un diagrama de arquitectura.<br>3. Documenta las decisiones técnicas relevantes (motor de base de datos elegido, stack tecnológico, justificación de elecciones clave). |
| **PRIORIDAD** | 🟠 MEDIA |
| **ESTIMACIÓN** | Pendiente – se definirá en el primer Sprint Planning |
| **DEPENDENCIAS** | HU-023 |
| **MÓDULO** | Documentación Markdown |
 
---
 
### HU-029
| Campo | Detalle |
| :--- | :--- |
| **ID** | HU-029 |
| **TÍTULO** | Manual de Usuario |
| **DESCRIPCIÓN** | Como estudiante, tutor o administrador que usa la plataforma por primera vez,<br>quiero contar con un Manual de Usuario con guías paso a paso y capturas de pantalla reales para mi rol,<br>para aprender a usar la plataforma sin necesitar soporte adicional. |
| **CRITERIOS DE ACEPTACIÓN** | 1. Incluye una sección independiente por cada rol (Estudiante, Tutor, Administrador) con sus funcionalidades principales.<br>2. Cada sección incluye capturas de pantalla reales del sistema funcionando (no mockups).<br>3. Las guías cubren como mínimo registro/login y las funcionalidades núcleo de cada rol (ej. programar sesión, atender sesión, aprobar usuarios). |
| **PRIORIDAD** | 🟢 BAJA |
| **ESTIMACIÓN** | Pendiente – se definirá en el primer Sprint Planning |
| **DEPENDENCIAS** | HU-009, HU-015, HU-020 |
| **MÓDULO** | Documentación Markdown |
 
---
 
### HU-030
| Campo | Detalle |
| :--- | :--- |
| **ID** | HU-030 |
| **TÍTULO** | README principal del proyecto |
| **DESCRIPCIÓN** | Como cualquier persona que accede al repositorio (evaluador, integrante nuevo, usuario técnico),<br>quiero contar con un README.md principal con índices y enlaces directos a toda la documentación,<br>para poder navegar fácilmente el proyecto y encontrar la información que necesito. |
| **CRITERIOS DE ACEPTACIÓN** | 1. Incluye una descripción general del proyecto, su propósito y los roles de usuario que soporta.<br>2. Contiene un índice con enlaces directos al Manual Técnico, Manual de Usuario, Requerimientos, DER y Product Backlog.<br>3. Incluye instrucciones rápidas de instalación o un enlace directo a esa sección del Manual Técnico. |
| **PRIORIDAD** | 🟠 MEDIA |
| **ESTIMACIÓN** | Pendiente – se definirá en el primer Sprint Planning |
| **DEPENDENCIAS** | HU-028, HU-029 |
| **MÓDULO** | Documentación Markdown |
 
---
 
### HU-031
| Campo | Detalle |
| :--- | :--- |
| **ID** | HU-031 |
| **TÍTULO** | Formulario de evaluación de desempeño del equipo |
| **DESCRIPCIÓN** | Como Scrum Master,<br>quiero contar con un formulario estructurado de evaluación de desempeño (escala 1 a 100 con justificación) para cada integrante,<br>para documentar de forma objetiva y justificada la contribución individual al proyecto. |
| **CRITERIOS DE ACEPTACIÓN** | 1. El formulario incluye un campo de puntuación numérica (1 a 100) por integrante.<br>2. Incluye un campo de justificación textual obligatorio para cada calificación otorgada.<br>3. Lista criterios de evaluación claros (cumplimiento de tareas, calidad, participación, puntualidad) que sirven de base para la calificación. |
| **PRIORIDAD** | 🟢 BAJA |
| **ESTIMACIÓN** | Pendiente – se definirá en el primer Sprint Planning |
| **DEPENDENCIAS** | Ninguna |
| **MÓDULO** | Documentación / Evaluación |

---

### HU-032
| Campo | Detalle |
| :--- | :--- |
| **ID** | HU-032 |
| **TÍTULO** | Aprobación o Rechazo de Estudiantes y Tutores |
| **DESCRIPCIÓN** | Como administrador,<br>quiero revisar y aprobar o rechazar el registro de nuevos estudiantes y tutores,<br>para garantizar que solo usuarios validados tengan acceso a la plataforma. |
| **CRITERIOS DE ACEPTACIÓN** | 1. El administrador visualiza una lista de usuarios con estado "Pendiente de aprobación", mostrando sus datos de registro (incluyendo fotografía si aplica).<br>2. El administrador puede aprobar un usuario, cambiando su estado a "Aprobado" y permitiéndole iniciar sesión a partir de ese momento.<br>3. El administrador puede rechazar un usuario, cambiando su estado a "Rechazado" e impidiéndole iniciar sesión.<br>4. Al aprobar o rechazar, el sistema envía automáticamente un correo notificando la decisión al usuario afectado. |
| **PRIORIDAD** | 🔴 ALTA |
| **ESTIMACIÓN** | Pendiente – se definirá en el primer Sprint Planning |
| **DEPENDENCIAS** | HU-001, HU-002, HU-004, HU-005 |
| **MÓDULO** | Administración de Usuarios |

---

### HU-033
| Campo | Detalle |
| :--- | :--- |
| **ID** | HU-033 |
| **TÍTULO** | Gestión de Bajas de Estudiantes y Tutores Activos |
| **DESCRIPCIÓN** | Como administrador,<br>quiero dar de baja a un estudiante o tutor previamente aprobado,<br>para retirarle el acceso a la plataforma cuando incumpla las políticas de uso o lo solicite. |
| **CRITERIOS DE ACEPTACIÓN** | 1. El administrador puede seleccionar un usuario con estado "Aprobado" y cambiar su estado a "Dado de baja".<br>2. Un usuario dado de baja no puede iniciar sesión, aunque sus datos históricos (sesiones pasadas) se conservan para el registro.<br>3. Si el usuario dado de baja es un Tutor con sesiones futuras pendientes, el sistema las cancela automáticamente y notifica a los estudiantes afectados.<br>4. El sistema envía un correo notificando al usuario que su cuenta fue dada de baja. |
| **PRIORIDAD** | 🟠 MEDIA |
| **ESTIMACIÓN** | Pendiente – se definirá en el primer Sprint Planning |
| **DEPENDENCIAS** | HU-032 |
| **MÓDULO** | Administración de Usuarios |

---

### HU-034
| Campo | Detalle |
| :--- | :--- |
| **ID** | HU-034 |
| **TÍTULO** | Documentación de Dailies y Sprint Planning |
| **DESCRIPCIÓN** | Como equipo de proyecto,<br>quiero contar con plantillas y un registro de cada Daily Scrum y cada Sprint Planning realizado,<br>para dejar evidencia formal del proceso Scrumban aplicado y facilitar la evaluación de la metodología por parte del catedrático/auxiliar. |
| **CRITERIOS DE ACEPTACIÓN** | 1. Existe una plantilla de Daily que registra fecha, asistentes, avance de cada integrante, bloqueos identificados y compromisos para el siguiente día.<br>2. Existe una plantilla de Sprint Planning que registra el objetivo del sprint, las HUs seleccionadas, la capacidad del equipo y los compromisos individuales.<br>3. Se genera un registro (log) por cada Daily y cada Sprint Planning realmente realizado, no solo la plantilla vacía.<br>4. El registro es consultable desde el README principal del proyecto. |
| **PRIORIDAD** | 🟠 MEDIA |
| **ESTIMACIÓN** | Pendiente – se definirá en el primer Sprint Planning |
| **DEPENDENCIAS** | Ninguna |
| **MÓDULO** | Documentación / Proceso Scrumban |

---

### HU-035
| Campo | Detalle |
| :--- | :--- |
| **ID** | HU-035 |
| **TÍTULO** | Aplicación de los principios heurísticos de Jakob Nielsen |
| **DESCRIPCIÓN** | Como equipo de proyecto,<br>quiero evaluar y documentar el cumplimiento de los 10 principios heurísticos de Nielsen en la interfaz de EduConnect,<br>para garantizar un nivel aceptable de usabilidad antes de la entrega final. |
| **CRITERIOS DE ACEPTACIÓN** | 1. Se documentan los 10 principios heurísticos de Nielsen, evaluando cada uno contra las pantallas reales del sistema (no mockups).<br>2. Cada principio incluye al menos un ejemplo concreto de cómo se aplica (o una observación de mejora si no se cumple del todo) en la interfaz de EduConnect.<br>3. El documento incluye capturas de pantalla como evidencia de cada evaluación.<br>4. Se generan al menos 2 recomendaciones de mejora accionables a partir de los hallazgos. |
| **PRIORIDAD** | 🟠 MEDIA |
| **ESTIMACIÓN** | Pendiente – se definirá en el primer Sprint Planning |
| **DEPENDENCIAS** | HU-010, HU-011, HU-020 |
| **MÓDULO** | Documentación / Usabilidad |