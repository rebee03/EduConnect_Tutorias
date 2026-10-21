## Sprint Backlog (Historias de Usuario)

> El Sprint Backlog contiene las historias de usuario y tareas técnicas seleccionadas para cada sprint. Las tareas derivadas de cada historia y el responsable de cada tarea se encuentran en las tarjetas del tablero Kanban. Los criterios de aceptación de las historias se encuentran en el Product Backlog.

## Leyenda de prioridad

- 🟥 **Rojo:** Prioridad Alta — núcleo del sistema
- 🟨 **Amarillo:** Prioridad Media — funcionalidad complementaria
- 🟦 **Azul:** Prioridad Baja — pulido, documentación y cierre

## Leyenda de estado (tablero Kanban)

- ✅ Hecho | 🔍 En Revisión | 🔄 En Progreso | 🔒 Bloqueo | ⬜ Por Hacer

---

# Sprint 1 (17/08/2026 — 30/08/2026)

### Sprint Goal

> Construir la base funcional del sistema mediante la configuración de repositorio, Docker y base de datos, el registro y autenticación de estudiantes, tutores y administrador (incluyendo 2FA), la aprobación de usuarios y la gestión inicial de horarios de tutores.

### Descripción del Sprint Backlog

En este sprint se abordaron todas las historias y tareas técnicas de **prioridad alta (rojas)**, correspondientes a la arquitectura base del sistema: configuración de repositorio y contenedores, autenticación de los tres roles, aprobación/baja administrativa, horarios de tutores, diseño del sistema frontend y documentación de análisis (requerimientos y casos de uso).

### Historias de Usuario y Tareas Abordadas

#### 🟥 [HU-001] Registro de Estudiante
| Rol | Tarea | Estado |
| :--- | :--- | :--- |
| Backend Senior | API REST para registro con encriptación bcrypt/SHA-256, validación de contraseña fuerte, estado "Pendiente" y verificación de duplicados de carnet/correo. | ✅ Hecho |
| Frontend Lead | Formulario adaptativo en Tailwind CSS para datos de estudiante con validaciones visuales. | ✅ Hecho |
| Database Engineer | Tabla/Colección Estudiantes en BD con restricciones UNIQUE para correo y carnet. | ✅ Hecho |
| Integration Dev | Notificación por correo al estudiante sobre su solicitud iniciada en estado pendiente. | ✅ Hecho |

#### 🟥 [HU-002] Registro de Tutor
| Rol | Tarea | Estado |
| :--- | :--- | :--- |
| Backend Senior | Endpoint de registro de tutor con validación de fotografía obligatoria, encriptación y estado "Pendiente". | ✅ Hecho |
| Frontend Lead | Interfaz de registro para tutores con módulo de carga de imagen/fotografía obligatoria. | ✅ Hecho |
| Database Engineer | Esquema para Tutores con soporte para datos profesionales, ID de tutor y foto. | ✅ Hecho |

#### 🟥 [HU-003] Inicio de sesión de Estudiante y Tutor
| Rol | Tarea | Estado |
| :--- | :--- | :--- |
| Backend Senior | Endpoint de autenticación (1FA) con comparación de contraseñas encriptadas y bloqueo para usuarios no aprobados. | ✅ Hecho |
| Frontend Lead | Interfaz de Login con redirección automática según rol y manejo de errores de credenciales. | ✅ Hecho |

#### 🟥 [HU-004] Inicio de sesión del Administrador (primer factor)
| Rol | Tarea | Estado |
| :--- | :--- | :--- |
| Backend Senior | Validación de primer factor (1FA) para administrador y redirección obligatoria hacia el flujo 2FA. | ✅ Hecho |
| Frontend Lead | Pantalla de inicio de sesión exclusiva para el Administrador. | ✅ Hecho |

#### 🟥 [HU-005] Segunda autenticación del Administrador (2FA con archivo)
| Rol | Tarea | Estado |
| :--- | :--- | :--- |
| Backend Senior | Parser y lector del archivo auth2-ayd1.txt para validación de la segunda contraseña encriptada. | ✅ Hecho |
| Frontend Lead | Componente de UI para subir el archivo de texto del segundo factor (2FA). | ✅ Hecho |

#### 🟥 [HU-032] Aprobación o Rechazo de Estudiantes y Tutores
| Rol | Tarea | Estado |
| :--- | :--- | :--- |
| — | Aprobación y Rechazo de Solicitudes de Estudiantes y Tutores (Vistas y Backend) | ✅ Hecho |

#### 🟨 [HU-033] Gestión de Bajas de Estudiantes y Tutores Activos
| Rol | Tarea | Estado |
| :--- | :--- | :--- |
| — | Gestión de Bajas de Usuarios Activos (Cambio a Estado Inactivo) | ✅ Hecho |

#### 🟥 [HU-017] Configuración y actualización de horarios de atención
| Rol | Tarea | Estado |
| :--- | :--- | :--- |
| Backend Core | Validación que impide actualizar horarios si existen tutorías programadas fuera del nuevo rango. | ✅ Hecho |
| Frontend UI Specialist | Interfaz gráfica para seleccionar días de la semana y rango de horas de atención del tutor. | ✅ Hecho |

#### 🟥 [HU-023] Diseño e implementación de la Base de Datos
| Tarea | Estado |
| :--- | :--- |
| Definir entidades y atributos del esquema (Usuario, Estudiante, Tutor, Administrador, Sesión, Horario) | ✅ Hecho |
| Crear tablas en PostgreSQL con llaves primarias y foráneas | ✅ Hecho |
| Configurar contenedor Docker para PostgreSQL (docker-compose.yml) | ✅ Hecho |
| Validar que el esquema cumple 3FN | ✅ Hecho |

#### 🟥 [HU-024] Diagrama Entidad-Relación (DER)
| Tarea | Estado |
| :--- | :--- |
| Diseñar DER en herramienta draw.io o PlantUML | ✅ Hecho |
| Validar que el DER coincide con el esquema implementado | ✅ Hecho |

#### 🟥 [HU-025] Scripts de inicialización y datos de prueba (Seeders)
| Tarea | Estado |
| :--- | :--- |
| Escribir script SQL de creación de tablas (schema.sql) | ✅ Hecho |
| Escribir seeder con datos de prueba por rol | ✅ Hecho |
| Automatizar ejecución de seeders al levantar Docker | ✅ Hecho |

#### 🟥 [HU-026] Requerimientos Funcionales y No Funcionales
| Tarea | Estado |
| :--- | :--- |
| Redactar Requerimientos Funcionales por módulo (RF-001, RF-002...) | ✅ Hecho |
| Redactar Requerimientos No Funcionales (seguridad, rendimiento, usabilidad, disponibilidad) | ✅ Hecho |

#### 🟥 [HU-027] Diagrama de Casos de Uso
| Tarea | Estado |
| :--- | :--- |
| Elaborar CUN Core (actores y casos de uso de alto nivel) | ✅ Hecho |
| Elaborar primera descomposición de casos de uso complejos | ✅ Hecho |
| Redactar CUN expandidos de casos críticos (registro, login, programar sesión) | ✅ Hecho |


---

# Sprint 2 (31/08/2026 — 14/09/2026)

### Sprint Goal

> Completar las funcionalidades de búsqueda avanzada, programación de sesiones con validación anti-traslapes, atención y cancelación de sesiones con notificaciones automáticas, reportes analíticos del administrador, aplicación de principios de usabilidad de Nielsen, y cerrar el proyecto con la documentación técnica y de usuario.

### Descripción del Sprint Backlog

En este sprint se abordan las historias de **prioridad alta (🟥)** relacionadas con la lógica central de programación de sesiones, historias de **prioridad media (🟨)** de funcionalidad complementaria (búsqueda, cancelación, reportes, manuales, heurísticas de Nielsen) y de **prioridad baja (🟦)** correspondientes al cierre y pulido del proyecto (perfil, README).

### Historias de Usuario y Tareas Abordadas

#### 🟨 [HU-006] Visualización de tutores disponibles en página principal
| Rol | Tarea | Estado |
| :--- | :--- | :--- |
| Backend Core | Endpoint para listar únicamente tutores en estado "Aprobado" y filtrar sesiones activas del estudiante. | ✅ Hecho *(ver inconsistencia arriba)* |
| Frontend UI Specialist | Vista de catálogo/tarjetas de tutores aprobados excluyendo con los que ya se tiene sesión activa. | ✅ Hecho |

#### 🟨 [HU-007] Búsqueda avanzada de tutores
| Rol | Tarea | Estado |
| :--- | :--- | :--- |
| Backend Core | Endpoint de consulta dinámica con filtros múltiples para el catálogo de tutores. | ✅ Hecho |
| Frontend UI Specialist | Panel de filtros combinados (materia, experiencia, sexo, edad, universidad). | ✅ Hecho |

#### 🟨 [HU-008] Consulta de horarios y disponibilidad del tutor
| Rol | Tarea | Estado |
| :--- | :--- | :--- |
| Backend Core | Lógica de cálculo para contrastar agenda de tutor vs. horarios ocupados según la fecha seleccionada. | ✅ Hecho |
| Frontend UI Specialist | Componente de calendario/selector de fechas para visualizar disponibilidad del tutor. | ✅ Hecho |

#### 🟥 [HU-009] Programación de sesión de tutoría
| Rol | Tarea | Estado |
| :--- | :--- | :--- |
| Backend Core | Algoritmo Anti-Traslape: validación estricta de cruce de horarios, días de atención y límite de 1 sesión activa por tutor. | ✅ Hecho |
| Frontend UI Specialist | Formulario de reserva de tutoría (fecha, hora, materia, motivo) con manejo de errores de traslape. | ✅ Hecho |

#### 🟨 [HU-010] Visualización de sesiones activas
| Rol | Tarea | Estado |
| :--- | :--- | :--- |
| Backend Core | Endpoint de consulta de sesiones en estado "Activa/Programada" del estudiante autenticado. | ✅ Hecho |
| Frontend UI Specialist | Vista del listado de tutorías programadas y pendientes por atender para el estudiante. | ✅ Hecho |

#### 🟨 [HU-011] Cancelación de sesión por parte del estudiante
| Rol | Tarea | Estado |
| :--- | :--- | :--- |
| Backend Core | Endpoint de liberación de horario y cambio de estado a "Cancelada por el estudiante". | ✅ Hecho |
| Frontend UI Specialist | Modal de confirmación para la cancelación de tutorías desde el panel del estudiante. | ✅ Hecho |

#### 🟨 [HU-016] Cancelación de sesión con notificación al estudiante
| Rol | Tarea | Estado |
| :--- | :--- | :--- |
| Backend Core | Lógica de cancelación por parte del tutor y cambio de estado a "Cancelado por tutor". | ✅ Hecho |
| Integration Dev | Envío automático de correo SMTP al estudiante con detalles de cancelación y disculpa. | ✅ Hecho |

#### 🟨 [HU-012] Historial de sesiones del estudiante
| Rol | Tarea | Estado |
| :--- | :--- | :--- |
| Backend Core | Query optimizado para consultar el histórico de tutorías asociadas al estudiante. | ✅ Hecho |
| Frontend UI Specialist | Vista de historial cronológico indicando estado (Atendido/Cancelado) y mostrando observaciones del tutor. | ✅ Hecho |

#### 🟦 [HU-013] Visualización y actualización de perfil del estudiante
| Rol | Tarea | Estado |
| :--- | :--- | :--- |
| Backend Senior | Endpoint de actualización de datos de perfil con re-encriptación de contraseña si fue modificada. | ✅ Hecho |
| Frontend UI Specialist | Vista de perfil editable con bloqueo en el campo de correo electrónico. | ✅ Hecho |

#### 🟨 [HU-014] Visualización de sesiones pendientes del tutor
| Rol | Tarea | Estado |
| :--- | :--- | :--- |
| Backend Core | Endpoint para traer las sesiones asignadas al tutor ordenadas por fecha ascendente. | ✅ Hecho |
| Frontend UI Specialist | Dashboard principal del tutor con lista ordenada cronológicamente (más próxima primero). | ✅ Hecho |

#### 🟨 [HU-015] Registro de atención y resumen de sesión
| Rol | Tarea | Estado |
| :--- | :--- | :--- |
| Backend Core | Endpoint para actualizar el estado a "Atendido" y guardar la retroalimentación académica. | ✅ Hecho |
| Frontend UI Specialist | Modal de "Atender" con formulario para ingresar el resumen y observaciones del tutor. | ✅ Hecho |

#### 🟨 [HU-018] Historial de sesiones del tutor
| Rol | Tarea | Estado |
| :--- | :--- | :--- |
| Backend Core | Endpoint para consultar el historial completo de tutorías dictadas por el tutor. | ✅ Hecho |
| Frontend UI Specialist | Vista de archivo/historial de tutorías atendidas y canceladas por el tutor. | ✅ Hecho |

#### 🟦 [HU-019] Gestión de perfil del tutor
| Rol | Tarea | Estado |
| :--- | :--- | :--- |
| Backend Core | API REST para actualizar datos públicos del tutor en la base de datos. | ✅ Hecho |
| Frontend UI Specialist | Vista de edición de perfil profesional con actualización de foto y especialidades. | ✅ Hecho |

#### 🟨 [HU-020] Dashboard general del administrador
| Rol | Tarea | Estado |
| :--- | :--- | :--- |
| Backend Core | Endpoints de contadores y métricas en tiempo real (totales de estudiantes, tutores aprobados y sesiones del mes). | ✅ Hecho |
| Frontend Lead | Interfaz responsiva del panel administrativo con métricas principales. | ✅ Hecho |

#### 🟨 [HU-021] Generación y exportación de reportes
| Rol | Tarea | Estado |
| :--- | :--- | :--- |
| Integration Dev | Módulo de generación y exportación de archivos en formatos PDF y Excel desde el backend. | ✅ Hecho |
| Frontend Lead | Componente con filtros por rango de fechas y botones de descarga de reportes. | ✅ Hecho |

#### 🟨 [HU-022] Estadísticas de rendimiento por tutor
| Rol | Tarea | Estado |
| :--- | :--- | :--- |
| Backend Core | Consultas analíticas para calcular sesiones atendidas, canceladas y promedios por tutor. | ✅ Hecho |

#### 🟨 [HU-028] Manual Técnico
| Tarea | Estado |
| :--- | :--- |
| Documentar arquitectura del sistema (diagrama) | ✅ Hecho |
| Documentar decisiones técnicas del stack | ✅ Hecho |
| Redactar guía de instalación con Docker | ✅ Hecho |

#### 🟨 [HU-029] Manual de Usuario
| Tarea | Estado |
| :--- | :--- |
| Redactar guía de usuario — rol Estudiante | ✅ Hecho  |
| Redactar guía de usuario — rol Tutor | ✅ Hecho  |
| Redactar guía de usuario — rol Administrador | ✅ Hecho  |

#### 🟦 [HU-030] README principal del proyecto
| Tarea | Estado |
| :--- | :--- |
| Redactar README con índice y enlaces a toda la documentación | ✅ Hecho *(dependía de HU-028 y HU-029, aún no cerradas)* |

#### 🟨 [HU-031] Formulario de evaluación de desempeño del equipo
| Tarea | Estado |
| :--- | :--- |
| Diseñar formulario con escala 1-100 y campo de justificación | ✅ Hecho |
| Definir criterios de evaluación (cumplimiento, calidad, participación, puntualidad) | ✅ Hecho |

#### 🟥 [HU-034] Documentación de Dailies y Sprint Planning
| Tarea | Estado |
| :--- | :--- |
| Registrar en docs/ cada Daily y Sprint Planning ya realizado | ✅ Hecho |
| Enlazar el registro desde el README principal | ✅ Hecho |

#### 🟨 [HU-035] Aplicación de los principios heurísticos de Jakob Nielsen
| Tarea | Estado |
| :--- | :--- |
| Visibilidad del estado del sistema | ✅ Hecho |
| Control y libertad del usuario | ✅ Hecho |
| Consistencia y estándares | ✅ Hecho |
| Prevención de errores | ✅ Hecho |
| Diseño estético y minimalista | ✅ Hecho |
| Ayuda y documentación accesible | ✅ Hecho |



---

## Resumen de cobertura

| Sprint | Fechas | Enfoque | HUs cubiertas |
| :--- | :--- | :--- | :--- |
| Sprint 1 (Fase 1) | 17/08/2026 — 30/08/2026 | Arquitectura, Autenticación, Aprobación/Baja, Horarios, Análisis | HU-001 a HU-005, HU-017, HU-023 a HU-027, HU-032, HU-033 |
| Sprint 2 (Fase 1) | 31/08/2026 — 14/09/2026 | Búsqueda, Programación de sesiones, Reportes, Nielsen, Cierre y Documentación | HU-006 a HU-016, HU-018 a HU-022, HU-028 a HU-031, HU-034, HU-035 |


# FASE 2 -  Sprint 1 (23/09/2026 — 30/09/2026)

### Sprint Goal

> Implementar los mecanismos de seguridad y validación en el proceso de registro y autenticación mediante la carga obligatoria de documentos probatorios en PDF (Carnet de estudiante y CV de tutor), la generación y envío automatizado de tokens únicos de verificación con plantilla institucional vía correo electrónico, y la implementación del flujo de primer inicio de sesión con validación condicional de token para usuarios aprobados por la administración.

### Descripción del Sprint Backlog

En este primer sprint de la Fase 2 se abordaron las historias técnicas y funcionales de **prioridad alta (rojas)** del módulo de Registro y Autenticación: **[HU-036]**, **[HU-037]** y **[HU-038]**. 

El trabajo se centró en extender la arquitectura base desarrollada en la Fase 1 para admitir la carga y almacenamiento seguro de archivos PDF como requisito previo de registro, configurar el servicio de mensajería con plantillas HTML para la emisión de tokens de verificación con vigencia temporal, y adaptar tanto el backend como el frontend de login para exigir el token únicamente en el primer acceso exitoso tras la aprobación administrativa, simplificando los inicios de sesión subsecuentes.

### Historias de Usuario y Tareas Abordadas

#### 🟥 [HU-036] Adjuntar archivo de Carnet o CV durante el registro
| Rol | Tarea | Estado |
| :--- | :--- | :--- |
| Backend Senior | Middleware de validación con Multer para carga de archivos, control de tipo MIME (`application/pdf`) y límite de tamaño máximo. | ✅ Hecho |
| Frontend Lead | Componente visual de carga de archivos PDF en los formularios de registro de Estudiante (Carnet) y Tutor (CV) con validación en cliente. | ✅ Hecho |
| Database Engineer | Modificación del esquema relacional (columna `documento_pdf_url` en la tabla `usuarios`) para almacenar de forma segura la ruta de los documentos adjuntos. | ✅ Hecho |

#### 🟥 [HU-037] Generación y envío de token de verificación por correo electrónico
| Rol | Tarea | Estado |
| :--- | :--- | :--- |
| Backend Senior | Servicio de generación de tokens criptográficos aleatorios seguros y asignación de tiempo de expiración. | ✅ Hecho |
| Integration Dev | Diseño de plantilla HTML corporativa con logo de EduConnect y configuración del servicio SMTP para el envío automatizado del token tras el registro y la aprobación. | ✅ Hecho |
| Database Engineer | Incorporación de campos `token_recuperacion` y `token_expiracion` en la tabla `usuarios` para la persistencia del estado del token. | ✅ Hecho |

#### 🟥 [HU-038] Primer inicio de sesión con validación de token de verificación
| Rol | Tarea | Estado |
| :--- | :--- | :--- |
| Backend Senior | Endpoint de autenticación con validación condicional del token en el primer acceso, verificación de estado de aprobación y posterior invalidación/limpieza del token en base de datos. | ✅ Hecho |
| Frontend Lead | Interfaz de inicio de sesión con campo condicional para el token de primer acceso, alertas informativas y manejo de mensajes de error específicos (token inválido, expirado o cuenta pendiente). | ✅ Hecho |
| QA / Testing | Pruebas funcionales del flujo de autenticación: verificación de primer login exitoso, rechazo ante token incorrecto/expirado y omisión del token en accesos subsecuentes. | ✅ Hecho |

# FASE 2 - Sprint 2 (01/10/2026 — 08/10/2026)

### Sprint Goal

> Completar las capacidades de seguimiento académico y control institucional en la plataforma mediante la gestión y exportación de planes de estudio en PDF, el sistema de evaluación y reporte disciplinario bidireccional entre estudiantes y tutores, el visor embebido de documentos PDF y reportes analíticos avanzados para la administración, culminando con el aseguramiento de calidad mediante pruebas End-to-End automatizadas con Cypress y el pipeline de CI/CD para el backend en GitHub Actions.

### Descripción del Sprint Backlog

En este segundo sprint de la Fase 2 se abordaron las historias restantes del sistema (de la **[HU-039]** a la **[HU-051]**), cubriendo requerimientos de prioridad alta (🟥), media (🟨) y baja (🟦) a través de los módulos de Estudiante, Tutor, Administrador, Aseguramiento de Calidad y DevOps.

Las actividades se focalizaron en enriquecer la retroalimentación académica con planes de estudio detallados y generación de constancias oficiales descargables, proveer canales bidireccionales de calificación y denuncia entre usuarios, implementar el visor web de expedientes y analítica predictiva/operativa para administradores, y cerrar el ciclo de vida del desarrollo con suites completas de pruebas E2E automatizadas y un flujo continuo de integración y despliegue (CI/CD).

### Historias de Usuario y Tareas Abordadas

#### 🟨 [HU-039] Visualización detallada del Plan de Estudio y recursos recomendados
| Rol | Tarea | Estado |
| :--- | :--- | :--- |
| Frontend Lead | Vista interactiva del plan de estudio asignado a la sesión en el panel del estudiante, detallando dificultades identificadas y catálogo de recursos estructurados (Texto, Video, PDF, Enlace). | ✅ Hecho |
| Backend Senior | Endpoint de consulta para obtener el plan de estudio y los recursos recomendados vinculados a una sesión atendida. | ✅ Hecho |

#### 🟦 [HU-040] Impresión y exportación del Plan de Estudio o Constancia en PDF
| Rol | Tarea | Estado |
| :--- | :--- | :--- |
| Frontend Lead | Motor de renderizado y descarga de constancia oficial en PDF con encabezado institucional de EduConnect, fecha de emisión, tabla de recursos y firma del tutor. | ✅ Hecho |
| Backend Senior | Validación y formateo de la metadata de sesión requerida para la generación íntegra del documento oficial. | ✅ Hecho |

#### 🟨 [HU-041] Calificación de la atención de tutoría recibida
| Rol | Tarea | Estado |
| :--- | :--- | :--- |
| Frontend UI Specialist | Componente interactivo de calificación por estrellas (escala 0 a 5) y caja de texto para comentarios en el historial de tutorías atendidas. | ✅ Hecho |
| Backend Core | Endpoint para registrar la calificación del estudiante, restringido únicamente a sesiones con estado "Atendido", y recálculo del promedio del tutor. | ✅ Hecho |

#### 🟥 [HU-042] Reportar a un tutor por conducta o desempeño
| Rol | Tarea | Estado |
| :--- | :--- | :--- |
| Frontend UI Specialist | Modal de reporte para estudiantes con categorías tipificadas (Ética, Negligencia académica, Abuso, Falsificación) y campo de descripción obligatoria. | ✅ Hecho |
| Backend Senior | Endpoint para emitir reportes disciplinarios contra tutores en sesiones completadas y enrutar las denuncias directamente al panel del administrador. | ✅ Hecho |

#### 🟥 [HU-043] Registro estructurado de Plan de Estudio al atender estudiante
| Rol | Tarea | Estado |
| :--- | :--- | :--- |
| Frontend Lead | Formulario modal dinámico al atender sesión para capturar dificultades encontradas y agregar dinámicamente múltiples recursos recomendados. | ✅ Hecho |
| Backend Senior | Transacción atómica en base de datos para almacenar el plan de estudio, sus recursos asociados y transicionar el estado de la sesión a "Atendido". | ✅ Hecho |

#### 🟦 [HU-044] Calificación del estudiante por parte del tutor
| Rol | Tarea | Estado |
| :--- | :--- | :--- |
| Frontend UI Specialist | Formulario de calificación del estudiante (escala 0 a 5 estrellas y comentarios cualitativos) habilitado tras el registro del plan de estudio. | ✅ Hecho |
| Backend Core | Endpoint para persistir la evaluación emitida por el tutor hacia el estudiante e integrarla a los registros del sistema. | ✅ Hecho |

#### 🟨 [HU-045] Reportar a un estudiante problemático
| Rol | Tarea | Estado |
| :--- | :--- | :--- |
| Frontend UI Specialist | Interfaz de denuncia para tutores con categorías predefinidas (Conducta inapropiada, Falsificación, Agresión verbal/física, Daño a instalaciones) y justificación. | ✅ Hecho |
| Backend Senior | Endpoint de registro de denuncias hacia estudiantes vinculadas a sesiones atendidas con notificación prioritaria a administración. | ✅ Hecho |

#### 🟥 [HU-046] Visualización de Carnet y CV en visor PDF embebido
| Rol | Tarea | Estado |
| :--- | :--- | :--- |
| Frontend Lead | Integración de visor embebido de documentos PDF en el módulo administrativo de aprobación para revisar Carnets y CVs directamente en la interfaz web. | ✅ Hecho |
| Backend Senior | Endpoint seguro de servicio de archivos PDF estáticos almacenados para su consumo controlado desde el visor del frontend. | ✅ Hecho |

#### 🟥 [HU-047] Gestión de reportes de tutores y estudiantes con opción de baja
| Rol | Tarea | Estado |
| :--- | :--- | :--- |
| Frontend Lead | Bandeja administrativa centralizada de reportes cruzados con filtrado por tipo y acciones directas para sancionar con baja o descartar denuncias. | ✅ Hecho |
| Backend Senior | Lógica para ejecutar la baja definitiva del usuario sancionado, revocación de credenciales, cancelación de sesiones futuras y notificación automática por correo. | ✅ Hecho |

#### 🟨 [HU-048] Consulta de promedios de calificación de tutores y estudiantes
| Rol | Tarea | Estado |
| :--- | :--- | :--- |
| Frontend Lead | Panel analítico con listados consolidados, promedios de valoración en estrellas y estados de actividad de tutores y estudiantes. | ✅ Hecho |
| Backend Core | Consultas optimizadas con funciones de agregación SQL para el cómputo de métricas y promedios de satisfacción académica. | ✅ Hecho |

#### 🟨 [HU-049] Generación de reportes administrativos avanzados adicionales
| Rol | Tarea | Estado |
| :--- | :--- | :--- |
| Frontend Lead | Interfaz modular de reportes estadísticos avanzados con pestañas interactivas: análisis de embudo de registros, eficiencia del sistema y ranking de tutores. | ✅ Hecho |
| Backend Senior | Endpoints analíticos especializados para el cálculo de tasas de conversión, métricas de retención, distribución temporal y exportación de datos. | ✅ Hecho |

#### 🟥 [HU-050] Implementación de pruebas End-to-End (E2E) con Selenium o Cypress
| Rol | Tarea | Estado |
| :--- | :--- | :--- |
| QA Engineer | Configuración del framework Cypress e implementación de suites E2E automatizadas para autenticación, registro con PDF, validación de token y reserva de sesiones. | ✅ Hecho |
| QA Engineer | Creación de fixtures, interceptación de servicios y generación de reportes y grabaciones de ejecución de pruebas de extremo a extremo. | ✅ Hecho |

#### 🟥 [HU-051] Configuración de pipeline de CI/CD para el backend
| Rol | Tarea | Estado |
| :--- | :--- | :--- |
| DevOps Engineer | Configuración de pipeline automatizado en GitHub Actions con etapas secuenciales de Build, Test (unitarias/integración) y Deploy del backend. | ✅ Hecho |
| DevOps Engineer | Integración de endpoint de comprobación de salud (`/health`), gestión de secretos de entorno y validación de calidad previa al despliegue en rama principal. | ✅ Hecho |


## Resumen de cobertura
| Sprint | Fechas | Enfoque | HUs cubiertas |
| :--- | :--- | :--- | :--- |
| Sprint 1 (Fase 2) | 23/09/2026 — 30/09/2026 | Carga de Carnet/CV (PDF), Generación y envío de tokens, Primer login con token | HU-036 a HU-038 |
| Sprint 2 (Fase 2) | 01/10/2026 — 08/10/2026 | Planes de Estudio (PDF), Calificaciones, Reportes cruzados, Visor PDF, E2E y CI/CD | HU-039 a HU-051 |
