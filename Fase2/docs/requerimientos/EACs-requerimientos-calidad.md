# Requerimientos de Calidad — EAC (Escenarios de Atributos de Calidad) — EduConnect (Fase 2)

---

## 1. Definición y Marco Conceptual

### ¿Qué son los Requerimientos de Calidad?
Los **Requerimientos de Calidad** son especificaciones no funcionales que determinan *qué tan bien* debe desempeñar el software sus capacidades. A diferencia de los Requerimientos Funcionales (RF), que describen las funciones operativas, los requerimientos de calidad establecen propiedades observables y medibles como el rendimiento, la seguridad, la confiabilidad, la usabilidad, la mantenibilidad y la portabilidad.

### ¿Qué es un Escenario de Atributo de Calidad (EAC)?
Un **EAC** (denominado en la literatura arquitectónica como Driver EAC o Escenario de Atributo de Calidad) es una descripción formal y medible de cómo el sistema debe reaccionar ante un estímulo específico bajo un conjunto determinado de condiciones operativas:
- **Estímulo:** Evento, condición o petición que dispara el comportamiento esperado.
- **Fuente del estímulo:** Actor humano, sistema externo o temporizador interno que provoca el evento.
- **Entorno:** Condiciones operativas bajo las cuales ocurre el estímulo (operación normal, pico de demanda, caída de servicio, primer acceso).
- **Artefacto:** Subsistema, servicio, componente, base de datos o módulo de interfaz afectado.
- **Respuesta esperada:** Reacción observable y coordinada que debe ejecutar el sistema.
- **Medida de la respuesta:** Umbral numérico cuantificable y verificable (tiempo en segundos/milisegundos, tasa de éxito porcentual, concurrencia de usuarios o consumo de recursos).

---

## 2. Plantilla Estándar para Redacción de EAC

> | Campo | Contenido esperado |
> | :--- | :--- |
> | **ID** | Código único jerárquico en formato `EAC-X` |
> | **Atributo de calidad** | Atributo evaluado (Rendimiento/Eficiencia, Seguridad, Confiabilidad, Usabilidad, Mantenibilidad, Testabilidad, Portabilidad) |
> | **Escenario crudo** | Situación real que origina el requisito de calidad |
> | **Objetivos de negocio** | Valor estratégico, pedagógico o administrativo para la comunidad EduConnect |
> | **Estímulo** | Evento concreto que detona la prueba |
> | **Fuente del estímulo** | Rol humano (Estudiante, Tutor, Administrador) o componente técnico |
> | **Entorno** | Estado operativo del sistema al momento de la prueba |
> | **Artefacto** | Componente, middleware, endpoint o tabla de base de datos involucrada |
> | **Respuesta esperada** | Comportamiento esperado del sistema ante el estímulo |
> | **Medida de la respuesta** | Criterio numérico objetivo de aceptación (métrica verificable) |
> | **Preguntas** | Interrogantes arquitectónicas sobre el escenario |
> | **Problemas** | Riesgos técnicos, posibles cuellos de botella o trade-offs |

### Aclaraciones Didácticas
1. Un EAC **no reemplaza a un RF**; complementa el *"qué hace"* con el *"qué tan bien lo hace"*.
2. La **medida de respuesta siempre debe incluir un número, porcentaje, tiempo o umbral cuantitativo**.
3. Si un escenario no puede verificarse mediante una prueba objetiva (unitaria, de carga, de seguridad o E2E), debe ser reescrito.

---

## 3. Matriz Consolidada de Escenarios de Calidad

| Atributo de Calidad | Rango de IDs | Cantidad | Enfoque Principal en EduConnect Fase 2 |
| :--- | :---: | :---: | :--- |
| **Rendimiento y Eficiencia** | EAC-1 a EAC-5 | 5 | Consultas de catálogo, agregación en dashboard, generación de PDF, exportación Excel y concurrencia. |
| **Seguridad** | EAC-6 a EAC-9 | 4 | Hashing con bcrypt, autenticación 2FA con archivo, caducidad de tokens y RBAC estricto. |
| **Confiabilidad y Disponibilidad** | EAC-10 a EAC-13 | 4 | Desacoplamiento SMTP, atomicidad transaccional del plan de estudio, algoritmo anti-traslape y persistencia en volúmenes. |
| **Usabilidad** | EAC-14 a EAC-16 | 3 | Visor PDF integrado sin descargas, validación reactiva de archivos en cliente y flujo ágil de calificación y reportes. |
| **Mantenibilidad y Testabilidad** | EAC-17 a EAC-19 | 3 | 110 pruebas unitarias con Jest, 4 suites de pruebas E2E con Cypress y validación `/api/health` en CI/CD. |
| **Portabilidad** | EAC-20 | 1 | Despliegue multicontenedor reproducible con Docker Compose en sistemas heterogéneos. |
| **TOTAL CONSOLIDADO** | **EAC-1 a EAC-20** | **20** | Escenarios de calidad cuantitativos y verificables. |

---

## EFICIENCIA Y RENDIMIENTO

### **EAC-1: Tiempo de Respuesta en Búsqueda y Filtrado de Tutores**

| Campo | Contenido |
| :--- | :--- |
| **Escenario crudo** | Un estudiante autenticado realiza una búsqueda en el catálogo de tutores filtrando simultáneamente por especialidad, universidad de egreso y ordenando por calificación promedio, mientras otros usuarios navegan en la plataforma. |
| **Objetivos de negocio correspondientes** | Reducir el tiempo de espera del estudiante; maximizar la tasa de conversión en la reserva de tutorías; evitar la frustración y abandono de la búsqueda. |
| **Atributos de calidad relevantes** | Rendimiento, Eficiencia, Usabilidad. |
| **Estímulo** | Petición HTTP `GET /api/student/tutores` con parámetros query de búsqueda y filtros combinados. |
| **Fuente de estímulo** | Estudiante. |
| **Entorno** | Operación normal con catálogo poblado (+50 tutores activos) y múltiples conexiones concurrentes. |
| **Artefacto** | Endpoint de tutores, servicio de búsqueda, consultas relacionales en PostgreSQL con índices (`idx_usuarios_rol`, `idx_usuarios_estado_aprobacion`). |
| **Respuesta** | Lista paginada de tutores con datos de perfil, especialidad y promedio de estrellas retornada en formato JSON. |
| **Medida de la respuesta** | El 95% de las consultas de catálogo y filtrado responden con un tiempo de respuesta menor a **1.5 segundos**. |
| **Preguntas** | ¿Se deben implementar vistas materializadas o índices compuestos adicionales si el catálogo supera los 500 tutores? ¿Se aplica paginación por defecto en cliente y servidor? |
| **Problemas** | Consultas agregadas con `JOIN` entre `usuarios`, `tutores` y `calificaciones_sesion` mal optimizadas pueden causar escaneos secuenciales (Seq Scan) en PostgreSQL. |

---

### **EAC-2: Tiempo de Carga y Agregación del Dashboard de Métricas Administrativas**

| Campo | Contenido |
| :--- | :--- |
| **Escenario crudo** | El Administrador accede a la pestaña de métricas del panel principal para consultar el resumen en tiempo real del mes: total de estudiantes registrados, tutores aprobados, sesiones activas y gráficos de rendimiento. |
| **Objetivos de negocio correspondientes** | Permitir una supervisión operativa ágil; facilitar la toma de decisiones basada en datos sin demoras en la interfaz administrativa. |
| **Atributos de calidad relevantes** | Rendimiento, Usabilidad. |
| **Estímulo** | Petición HTTP `GET /api/admin/reportes/dashboard` y carga de vistas analíticas asociadas. |
| **Fuente de estímulo** | Administrador. |
| **Entorno** | Operación cotidiana con miles de registros de sesiones, calificaciones y reportes históricos en la base de datos. |
| **Artefacto** | Módulo de reportes administrativos (`reportes.service.js`), consultas SQL agregadas (`COUNT`, `AVG`, `GROUP BY`) y frontend React. |
| **Respuesta** | Carga y renderizado completo de tarjetas de indicadores, gráficos analíticos y tablas de datos. |
| **Medida de la respuesta** | Carga y renderizado completo del dashboard en menos de **2.5 segundos** desde el clic de navegación. |
| **Preguntas** | ¿Se deben almacenar en memoria caché (in-memory) los contadores globales para evitar recalcular consultas agregadas en cada visita? |
| **Problemas** | Múltiples peticiones simultáneas de cálculo estadístico pueden elevar el uso de CPU en el motor PostgreSQL si no existen índices en fechas y estados de sesión. |

---

### **EAC-3: Generación al Vuelo y Descarga de Constancia Oficial en PDF**

| Campo | Contenido |
| :--- | :--- |
| **Escenario crudo** | Un estudiante presiona el botón "Descargar Constancia en PDF" desde la vista de plan de estudio de una tutoría atendida para obtener su respaldo formal. |
| **Objetivos de negocio correspondientes** | Proveer acreditación documental formal e inmediata al estudiante; certificar las recomendaciones pedagógicas emitidas por el tutor. |
| **Atributos de calidad relevantes** | Rendimiento, Eficiencia. |
| **Estímulo** | Petición HTTP `GET /api/student/sesiones/:id/plan-estudio.pdf`. |
| **Fuente de estímulo** | Estudiante. |
| **Entorno** | Operación normal tras haberse completado y registrado la atención de la tutoría. |
| **Artefacto** | Motor de generación documental `pdfkit` (`planEstudioExport.js`) y capa de controladores del backend. |
| **Respuesta** | Transmisión en stream de un archivo binario `application/pdf` con encabezado, detalles de sesión, tabla de recursos y firma digital. |
| **Medida de la respuesta** | El documento PDF se genera, transmite y comienza a visualizarse/descargarse en el navegador en menos de **1.0 segundo**. |
| **Preguntas** | ¿El renderizado consume recursos significativos de memoria en el contenedor backend si varios estudiantes solicitan su constancia en el mismo minuto? |
| **Problemas** | Creación excesiva de instancias en memoria sin liberación de buffers puede ocasionar fugas de memoria si no se maneja el evento `stream.end()`. |

---

### **EAC-4: Exportación de Reportes Analíticos a Hojas de Cálculo Excel**

| Campo | Contenido |
| :--- | :--- |
| **Escenario crudo** | La administración solicita la exportación de todas las tutorías efectuadas en el trimestre mediante el endpoint de exportación a Excel. |
| **Objetivos de negocio correspondientes** | Respaldar auditorías académicas externas; permitir análisis offline y conciliación de horas de servicio de los tutores. |
| **Atributos de calidad relevantes** | Rendimiento, Compatibilidad. |
| **Estímulo** | Petición HTTP `GET /api/admin/reportes/export.xlsx?desde=2026-07-01&hasta=2026-09-30`. |
| **Fuente de estímulo** | Administrador. |
| **Entorno** | Base de datos con alto volumen de registros de sesiones atendidas y canceladas. |
| **Artefacto** | Módulo de exportación `exceljs` en el backend Express. |
| **Respuesta** | Descarga de un archivo binario `.xlsx` con hojas estilizadas, celdas de encabezado en negrita y formato de datos consistente. |
| **Medida de la respuesta** | El archivo Excel estructurado (hasta 2,000 filas de historial) se genera y entrega en menos de **3.0 segundos**. |
| **Preguntas** | ¿Se deben limitar las consultas de exportación a rangos máximos de 6 meses para prevenir desbordamientos? |
| **Problemas** | La construcción síncrona de libros de cálculo extensos en el hilo principal de Node.js (Event Loop) puede bloquear temporalmente peticiones concurrentes de otros usuarios. |

---

### **EAC-5: Concurrencia en Período de Reserva de Tutorías**

| Campo | Contenido |
| :--- | :--- |
| **Escenario crudo** | Cincuenta estudiantes intentan simultáneamente agendar tutorías en materias de alta demanda (ej. Física, Matemática, Programación) al inicio de semana. |
| **Objetivos de negocio correspondientes** | Asegurar la equidad en la asignación de cupos de tutoría; mantener la estabilidad del servicio en horas de alta demanda estudiantil. |
| **Atributos de calidad relevantes** | Rendimiento, Escalabilidad, Disponibilidad. |
| **Estímulo** | 50 solicitudes concurrentes de agendamiento (`POST /api/student/sesiones/programar`) enviadas en una ventana de 10 segundos. |
| **Fuente de estímulo** | 50 estudiantes en sesiones independientes. |
| **Entorno** | Pico de demanda operativa académica al publicarse los horarios de la semana. |
| **Artefacto** | API REST, pool de conexiones de PostgreSQL (`pg.Pool`), algoritmo anti-traslape y transacciones de base de datos. |
| **Respuesta** | Las citas sin conflicto se confirman exitosamente; las que intentan reservar el mismo horario son rechazadas limpiamente con mensaje de horario ocupado, sin errores HTTP 500. |
| **Medida de la respuesta** | 100% de las peticiones procesadas sin caídas del servicio; tiempo de respuesta menor a **2.0 segundos** para el 90% de las transacciones bajo carga concurrente de 50 usuarios. |
| **Preguntas** | ¿El pool de conexiones de PostgreSQL en Docker está dimensionado con `max: 20` o `max: 50`? |
| **Problemas** | Condiciones de carrera (race conditions) entre transacciones concurrentes pueden provocar dobles reservaciones si no se utilizan niveles de aislamiento o bloqueos de fila (`SELECT FOR UPDATE`). |

---

## SEGURIDAD

### **EAC-6: Cifrado y Resistencia en Almacenamiento de Contraseñas con Bcrypt**

| Campo | Contenido |
| :--- | :--- |
| **Escenario crudo** | Un atacante externo obtiene una copia de seguridad no autorizada de la base de datos `usuarios` e intenta descifrar las contraseñas mediante ataques de diccionario y tablas rainbow. |
| **Objetivos de negocio correspondientes** | Blindar la privacidad de estudiantes, tutores y directores; garantizar cumplimiento ético y legal de seguridad de la información. |
| **Atributos de calidad relevantes** | Seguridad, Confidencialidad. |
| **Estímulo** | Intento de extracción o reversión de credenciales almacenadas en la columna `contrasena_hash`. |
| **Fuente de estímulo** | Atacante externo / Auditor de seguridad. |
| **Entorno** | Base de datos en reposo o backup comprometido. |
| **Artefacto** | Algoritmo `bcrypt` implementado en `auth.service.js` y tabla `usuarios`. |
| **Respuesta** | Las contraseñas permanecen ilegibles debido a la sal criptográfica aleatoria de 10 rondas de cómputo por cada usuario. |
| **Medida de la respuesta** | **0% de contraseñas expuestas en texto plano**; tiempo de cálculo de hash calibrado entre **80 ms y 250 ms** por verificación para mitigar ataques de fuerza bruta. |
| **Preguntas** | ¿Es viable elevar el factor de costo a 12 sin degradar la experiencia de inicio de sesión en hardware local? |
| **Problemas** | Un factor de costo excesivamente elevado (>14) puede saturar la CPU del contenedor Node.js durante picos de inicio de sesión simultáneos. |

---

### **EAC-7: Aislamiento Estricto del Segundo Factor de Autenticación (2FA) del Administrador**

| Campo | Contenido |
| :--- | :--- |
| **Escenario crudo** | Un usuario malintencionado obtiene el correo y la contraseña maestra del Administrador e intenta acceder directamente al panel administrativo sin contar con el archivo físico `auth2-ayd1.txt`. |
| **Objetivos de negocio correspondientes** | Proteger la autoridad central del sistema contra accesos no autorizados; prevenir la alteración ilegítima de expedientes, reportes y aprobaciones. |
| **Atributos de calidad relevantes** | Seguridad, Integridad, Autenticación. |
| **Estímulo** | Envío de credenciales de 1FA e intento de navegación directa hacia `/admin/dashboard` sin suministrar el archivo 2FA. |
| **Fuente de estímulo** | Atacante con credenciales 1FA comprometidas. |
| **Entorno** | Flujo de login administrativo en dos pasos. |
| **Artefacto** | Endpoint `POST /api/auth/login/2fa`, middleware de roles y tabla `administradores`. |
| **Respuesta** | El sistema expide únicamente un token provisional restringido que deniega el acceso a cualquier endpoint de gestión (`HTTP 403 Forbidden`) hasta validar el archivo. |
| **Medida de la respuesta** | **100% de intentos de acceso denegados** sin el archivo 2FA válido; token temporal con auto-expiración forzada en **10 minutos**. |
| **Preguntas** | ¿Se registra la dirección IP y la marca de tiempo de cada intento fallido de 2FA para auditoría administrativa? |
| **Problemas** | Pérdida accidental del archivo `auth2-ayd1.txt` por parte del administrador legítimo requiere un procedimiento manual de regeneración en base de datos. |

---

### **EAC-8: Expiración y Validación de Tokens de Verificación para Primer Acceso**

| Campo | Contenido |
| :--- | :--- |
| **Escenario crudo** | Un usuario aprobado recibe su token de verificación por correo pero intenta ingresar a la plataforma 36 horas después, o un atacante intenta adivinar el token numérico mediante peticiones automatizadas. |
| **Objetivos de negocio correspondientes** | Asegurar la autenticidad del canal de comunicación del usuario; evitar la activación de cuentas con tokens caducados o vulnerados. |
| **Atributos de calidad relevantes** | Seguridad, Integridad. |
| **Estímulo** | Petición de login con token vencido (`token_expiracion < NOW()`) o con token erróneo. |
| **Fuente de estímulo** | Usuario rezagado o script de fuerza bruta. |
| **Entorno** | Pantalla de primer inicio de sesión condicional. |
| **Artefacto** | Módulo de autenticación (`solicitarTokenVerificacion()`) y columnas `token_recuperacion` / `token_expiracion`. |
| **Respuesta** | Bloqueo inmediato del acceso con mensaje "El token de verificación ha expirado o es inválido. Solicite uno nuevo". |
| **Medida de la respuesta** | **100% de rechazo inmediato** para tokens vencidos (> 24 horas) o no coincidentes; respuesta en menos de **200 ms**. |
| **Preguntas** | ¿Existe un límite de intentos fallidos antes de bloquear temporalmente el reenvío de tokens para un mismo correo? |
| **Problemas** | Desincronización horaria entre el reloj del contenedor Docker y el servidor de base de datos puede alterar la evaluación de `NOW()`. |

---

### **EAC-9: Control de Acceso Basado en Roles (RBAC) y Prevención de Escalamiento**

| Campo | Contenido |
| :--- | :--- |
| **Escenario crudo** | Un estudiante autenticado manipula su cliente HTTP e intenta invocar directamente el endpoint administrativo `PATCH /api/admin/usuarios/5/aprobar` o acceder a reportes analíticos privados. |
| **Objetivos de negocio correspondientes** | Preservar el principio de mínimo privilegio; garantizar que cada rol únicamente acceda a los recursos explícitamente autorizados. |
| **Atributos de calidad relevantes** | Seguridad, Autorización. |
| **Estímulo** | Envío de una petición HTTP a ruta restringida adjuntando un token JWT válido pero con rol `estudiante`. |
| **Fuente de estímulo** | Estudiante malintencionado o atacante interno. |
| **Entorno** | Petición directa a la API REST fuera de la interfaz web estándar. |
| **Artefacto** | Middlewares de autorización `verifyToken` y `requireRole('admin')`. |
| **Respuesta** | Intercepción inmediata de la petición retornando código de estado `HTTP 403 Forbidden` y payload de acceso denegado, sin consultar la base de datos. |
| **Medida de la respuesta** | **100% de bloqueo de accesos no autorizados** en todas las rutas protegidas; resolución de middleware en menos de **5 ms**. |
| **Preguntas** | ¿Se invalidan de inmediato los tokens JWT de usuarios que hayan sido dados de baja por el administrador? |
| **Problemas** | El uso de JWT sin lista negra (blacklist) requiere verificar el estado del usuario en base de datos en endpoints críticos para detectar bajas inmediatas. |

---

## CONFIABILIDAD Y DISPONIBILIDAD

### **EAC-10: Desacoplamiento y Tolerancia a Fallos del Servicio de Correos (SMTP)**

| Campo | Contenido |
| :--- | :--- |
| **Escenario crudo** | El contenedor del servidor SMTP (Mailhog) se detiene o sufre una caída temporal por sobrecarga en el momento en que un tutor marca como atendida una sesión o cancela una tutoría. |
| **Objetivos de negocio correspondientes** | Garantizar la continuidad operativa; evitar que la falla de un servicio de notificación complementario impida registrar la atención pedagógica del estudiante. |
| **Atributos de calidad relevantes** | Confiabilidad, Disponibilidad, Tolerancia a fallos. |
| **Estímulo** | Invocación de `emailService.sendMail()` cuando el puerto 1025 no responde o arroja timeout. |
| **Fuente de estímulo** | Evento del sistema tras confirmación de acción en base de datos. |
| **Entorno** | Servidor de correo inalcanzable o con alta latencia de conexión. |
| **Artefacto** | Servicio de correos (`email.service.js`) con bloque `try/catch` asíncrono y capa de persistencia SQL. |
| **Respuesta** | La transacción en la base de datos se completa con éxito (`COMMIT`), el fallo del correo se captura en logs de error del servidor y la API responde exitosamente al usuario. |
| **Medida de la respuesta** | **0% de transacciones abortadas en base de datos** por fallas del servidor SMTP; el endpoint responde en tiempo habitual sin colgarse por timeouts de red. |
| **Preguntas** | ¿Se deben almacenar los correos no entregados en una cola de reintentos (retry queue) para su posterior despacho? |
| **Problemas** | Sin un mecanismo de cola persistente (ej. RabbitMQ o Redis), los correos fallidos se pierden definitivamente si el servicio no reintenta. |

---

### **EAC-11: Atomicidad y Consistencia en el Registro del Plan de Estudio y Recursos**

| Campo | Contenido |
| :--- | :--- |
| **Escenario crudo** | Un tutor envía un plan de estudio con 5 recursos didácticos; durante la inserción del cuarto recurso, se produce un error de sintaxis o pérdida de conexión en la base de datos. |
| **Objetivos de negocio correspondientes** | Mantener la integridad de los registros académicos; evitar planes de estudio truncados, recursos huérfanos o inconsistencias en el historial del estudiante. |
| **Atributos de calidad relevantes** | Confiabilidad, Integridad de Datos (ACID). |
| **Estímulo** | Petición `PATCH /api/tutor/sesiones/:id/atender` con payload estructurado de dificultades y múltiples recursos. |
| **Fuente de estímulo** | Tutor al atender una sesión. |
| **Entorno** | Ejecución transaccional concurrente en base de datos PostgreSQL. |
| **Artefacto** | Servicio `plan.estudio.service.js`, tablas `sesiones`, `planes_estudio` y `recursos_recomendados`. |
| **Respuesta** | El bloque transaccional ejecuta `ROLLBACK` automático, revirtiendo el estado de la sesión y cualquier recurso insertado, notificando el fallo al tutor sin corromper la base de datos. |
| **Medida de la respuesta** | **0% de registros huérfanos o inconsistentes**; 100% de efectividad en la reversión atómica ante cualquier error interno. |
| **Preguntas** | ¿La prueba unitaria correspondiente valida que `ROLLBACK` sea invocado ante fallas simuladas? (Validado en suite `PLAN-TC-04`). |
| **Problemas** | Olvidar cerrar el cliente de conexión tras el `ROLLBACK` puede provocar fugas de conexiones en el pool de PostgreSQL. |

---

### **EAC-12: Algoritmo Determinístico de Prevención de Traslapes en Agenda**

| Campo | Contenido |
| :--- | :--- |
| **Escenario crudo** | Un estudiante intenta programar una sesión en un intervalo horario (ej. 10:00 a 11:00) que colisiona parcialmente con una tutoría ya confirmada (ej. 10:30 a 11:30) para el mismo tutor. |
| **Objetivos de negocio correspondientes** | Evitar la duplicidad de compromisos de los tutores; asegurar que cada estudiante reciba atención personalizada en el horario reservado. |
| **Atributos de calidad relevantes** | Confiabilidad, Corrección Funcional. |
| **Estímulo** | Solicitud de reserva con traslape temporal parcial, total o de contención. |
| **Fuente de estímulo** | Estudiante. |
| **Entorno** | Agenda con tutorías activas previamente programadas. |
| **Artefacto** | Utilidad matemática `overlap.helpers.js` y servicio `student.session.service.js`. |
| **Respuesta** | Detección determinística del conflicto mediante la fórmula $\max(\text{inicioA}, \text{inicioB}) < \min(\text{finA}, \text{finB})$, rechazando la reserva con código `HTTP 400 Bad Request`. |
| **Medida de la respuesta** | **100% de detección de traslapes en todos los casos de colisión**; 0 falsos positivos en franjas contiguas (ej. 09:00-10:00 y 10:00-11:00 se admiten correctamente). |
| **Preguntas** | ¿El algoritmo se probó exhaustivamente con pruebas unitarias parametrizadas? (Validado en suite `OVL` con 10 casos de prueba). |
| **Problemas** | Discrepancias de formato en cadenas de hora (`"9:00"` vs `"09:00"`) pueden causar errores de parseo si no se normalizan a minutos desde la medianoche. |

---

### **EAC-13: Persistencia de Datos y Archivos Multimedia entre Reinicios de Contenedores**

| Campo | Contenido |
| :--- | :--- |
| **Escenario crudo** | El servidor de desarrollo o pruebas se reinicia de forma abrupta o se ejecuta el comando `docker compose down` para mantenimiento del sistema operativo. |
| **Objetivos de negocio correspondientes** | Salvaguardar la totalidad de los datos académicos, fotografías de perfil, documentos de registro (Carnet/CV) e historial de tutorías. |
| **Atributos de calidad relevantes** | Confiabilidad, Disponibilidad, Tolerancia a desastres. |
| **Estímulo** | Detención y posterior levantamiento del entorno orquestado con `docker compose down && docker compose up -d`. |
| **Fuente de estímulo** | Administrador de sistemas / DevOps. |
| **Entorno** | Mantenimiento programado o caída fortuita del host Docker. |
| **Artefacto** | Volúmenes nombrados de PostgreSQL (`postgres_data`) y volumen montado de uploads (`./backend/uploads:/app/uploads`). |
| **Respuesta** | Al reiniciar los contenedores, el esquema relacional, registros de usuarios y todos los archivos físicos PDF y fotos permanecen intactos y accesibles. |
| **Medida de la respuesta** | **100% de integridad de datos preservada**; 0 pérdida de registros relacionales o documentos PDF tras el reinicio ordenado del stack. |
| **Preguntas** | ¿Se cuenta con scripts de respaldo periódico (`pg_dump`) para contingencias mayores fuera del volumen Docker? |
| **Problemas** | El uso del flag destructivo `docker compose down -v` elimina los volúmenes persistentes y borra la base de datos completa. |

---

## USABILIDAD

### **EAC-14: Inspección de Documentos en Visor PDF Embebido sin Descargas Externas**

| Campo | Contenido |
| :--- | :--- |
| **Escenario crudo** | El Administrador revisa 15 solicitudes de registro pendientes y necesita validar la autenticidad del Carnet de Estudiante y el CV de cada tutor sin descargar archivos a su disco local. |
| **Objetivos de negocio correspondientes** | Agilizar el proceso de incorporación de nuevos usuarios; reducir la fricción operativa del administrador y proteger la privacidad de los documentos. |
| **Atributos de calidad relevantes** | Usabilidad, Eficiencia operativa. |
| **Estímulo** | Clic en el botón "Ver Carnet" o "Ver CV" en la lista de solicitudes pendientes del panel administrativo. |
| **Fuente de estímulo** | Administrador. |
| **Entorno** | Navegador web de escritorio moderno (Chrome, Firefox, Safari o Edge). |
| **Artefacto** | Componente visor PDF embebido (`<iframe>` / `<embed>` con controles nativos) en `AdminUsersManager.tsx`. |
| **Respuesta** | Despliegue inmediato del documento PDF dentro del marco modal de la propia aplicación con soporte para zoom y navegación por páginas. |
| **Medida de la respuesta** | El documento se renderiza en la vista embebida en menos de **1.5 segundos**; reducción del **60% en el tiempo promedio de aprobación** por usuario frente a descargas locales. |
| **Preguntas** | ¿El visor incluye controles visuales accesibles de cierre y navegación con teclado (tecla Esc)? |
| **Problemas** | Bloqueadores de contenido o navegadores móviles pueden forzar la descarga en lugar de incrustar el visor si no se configura la cabecera `Content-Disposition: inline`. |

---

### **EAC-15: Validación en Cliente y Retroalimentación Visual en Carga de Archivos**

| Campo | Contenido |
| :--- | :--- |
| **Escenario crudo** | Un aspirante a estudiante intenta adjuntar una imagen PNG en lugar de un archivo PDF, o un tutor intenta cargar un CV que pesa 12 MB en el formulario de registro. |
| **Objetivos de negocio correspondientes** | Prevenir errores antes del envío al servidor; ahorrar ancho de banda y orientar al usuario con mensajes de ayuda claros. |
| **Atributos de calidad relevantes** | Usabilidad, Prevención de errores (Heurística de Nielsen). |
| **Estímulo** | Selección de archivo no válido mediante drag-and-drop o explorador de archivos en el componente `PdfUpload.tsx`. |
| **Fuente de estímulo** | Usuario solicitante. |
| **Entorno** | Formulario público de registro en frontend. |
| **Artefacto** | Componente `PdfUpload.tsx`, validadores de tipo MIME y tamaño en React. |
| **Respuesta** | Bloqueo inmediato de la carga y despliegue de un mensaje de alerta visual en color rojo indicando con precisión: "El archivo debe estar en formato PDF" o "El tamaño máximo permitido es de 5 MB". |
| **Medida de la respuesta** | Validación instantánea en cliente en menos de **100 ms** sin enviar la petición al servidor; **100% de errores identificados con causa y solución**. |
| **Preguntas** | ¿El componente permite arrastrar y soltar (drag and drop) además del explorador tradicional de archivos? |
| **Problemas** | La validación en cliente debe ser replicada obligatoriamente en el middleware del backend para evitar bypasses mediante peticiones directas de API. |

---

### **EAC-16: Claridad y Agilidad en la Emisión de Calificaciones y Reportes Disciplinarios**

| Campo | Contenido |
| :--- | :--- |
| **Escenario crudo** | Un estudiante finaliza una tutoría y desea calificar a su tutor con 5 estrellas y un comentario positivo desde su teléfono móvil. |
| **Objetivos de negocio correspondientes** | Fomentar la participación activa de los usuarios en la evaluación continua del servicio académico; mantener actualizada la reputación de los tutores. |
| **Atributos de calidad relevantes** | Usabilidad, Satisfacción de usuario. |
| **Estímulo** | Clic en la opción "Calificar Sesión" desde la tarjeta de historial de tutorías. |
| **Fuente de estímulo** | Estudiante. |
| **Entorno** | Dispositivo móvil o tablet en pantalla táctil. |
| **Artefacto** | Componente interactivo `StarRating.tsx` y modal `ModalCalificarSesion.tsx`. |
| **Respuesta** | Interfaz táctil reactiva con estrellas interactivas que cambian de color al seleccionar, campo de texto con contador y botón de envío claro. |
| **Medida de la respuesta** | El flujo completo de calificación toma menos de **30 segundos** para el 90% de los usuarios; **100% de retroalimentación confirmada** con un toast informativo de éxito. |
| **Preguntas** | ¿El selector de estrellas cuenta con soporte para accesibilidad web mediante etiquetas `aria-label`? |
| **Problemas** | En pantallas táctiles pequeñas, las estrellas de calificación deben contar con un área de toque (tap target) mínima de 44x44 píxeles para evitar toques accidentales. |

---

## MANTENIBILIDAD Y TESTABILIDAD

### **EAC-17: Ejecución Automatizada de la Suite de Pruebas Unitarias con Jest**

| Campo | Contenido |
| :--- | :--- |
| **Escenario crudo** | Un desarrollador introduce una refactorización en el servicio de reportes o en el cálculo de calificaciones y corre la suite completa de pruebas unitarias antes de crear un Pull Request. |
| **Objetivos de negocio correspondientes** | Prevenir regresiones funcionales; garantizar que las modificaciones de código no rompan la lógica de negocio consolidada. |
| **Atributos de calidad relevantes** | Mantenibilidad, Testabilidad, Calidad de Software. |
| **Estímulo** | Ejecución del comando `npm test` en el directorio `Fase2/backend`. |
| **Fuente de estímulo** | Desarrollador o runner de GitHub Actions. |
| **Entorno** | Entorno de desarrollo local o contenedor de CI sin base de datos activa. |
| **Artefacto** | Framework Jest 29, 10 suites de prueba unitarias (`tests/*.test.js`) y mocks de persistencia. |
| **Respuesta** | Ejecución secuencial o paralela de las 110 pruebas unitarias evaluando casos de éxito, validaciones de entrada, manejo de errores y llamadas a transacciones SQL. |
| **Medida de la respuesta** | **100% de las pruebas aprobadas (110 passed, 10 suites)**; tiempo total de ejecución inferior a **8 segundos**. |
| **Preguntas** | ¿Las suites cubren casos de borde (edge cases) como horas en medianoche, calificaciones fuera de rango y estados inválidos? (Sí, 100% cubiertos). |
| **Problemas** | Mocks de base de datos desincronizados del esquema SQL real pueden ocultar errores si no se auditan periódicamente con pruebas de integración. |

---

### **EAC-18: Verificación Automatizada de Flujos Críticos mediante Cypress E2E**

| Campo | Contenido |
| :--- | :--- |
| **Escenario crudo** | El equipo de QA ejecuta las pruebas automatizadas de extremo a extremo para certificar la estabilidad de la Fase 2 previo a la entrega final. |
| **Objetivos de negocio correspondientes** | Certificar que los flujos de usuario reales (login de los 3 roles, atención con plan de estudio, calificación y reportes) operen correctamente de punta a punta. |
| **Atributos de calidad relevantes** | Testabilidad, Confiabilidad, Calidad de Software. |
| **Estímulo** | Ejecución de la suite `npx cypress run` contra el entorno orquestado en Docker. |
| **Fuente de estímulo** | Ingeniero de QA / Automatizador. |
| **Entorno** | Stack completo levantado localmente (`http://localhost:5173` y `http://localhost:4000`). |
| **Artefacto** | Cypress, navegador Chromium/Electron headless y archivos de especificación (`*.cy.ts`). |
| **Respuesta** | Navegación autónoma, llenado de formularios, clics en botones de acción y aserciones de URL y contenido visual sin intervención humana. |
| **Medida de la respuesta** | **100% de las suites E2E (4 flujos críticos) aprobadas con cero fallos**; generación automática de capturas de evidencia de cada paso. |
| **Preguntas** | ¿Las pruebas E2E limpian o restablecen los datos semilla tras su ejecución para evitar contaminación de estados entre pruebas? |
| **Problemas** | Pruebas inestables (flaky tests) causadas por esperas asíncronas insuficientes (`cy.wait` o aserciones prematuras) en peticiones de red lentas. |

---

### **EAC-19: Comprobación Automatizada de Salud del Backend en Pipeline CI/CD**

| Campo | Contenido |
| :--- | :--- |
| **Escenario crudo** | Un Pull Request es integrado a la rama `develop`; el pipeline de GitHub Actions compila el código, corre las pruebas y levanta los servicios para verificar disponibilidad. |
| **Objetivos de negocio correspondientes** | Asegurar que ningún despliegue rompa la disponibilidad del backend antes de que el código llegue a producción o evaluación. |
| **Atributos de calidad relevantes** | Testabilidad, Automatización, Disponibilidad. |
| **Estímulo** | Petición automatizada `curl -s http://localhost:4000/api/health` ejecutada por el runner del pipeline. |
| **Fuente de estímulo** | GitHub Actions Runner. |
| **Entorno** | Pipeline de integración continua automatizado tras la fase de Build y Test. |
| **Artefacto** | Endpoint `/api/health`, router principal del backend Express y servidor HTTP. |
| **Respuesta** | Respuesta inmediata con código `HTTP 200 OK` y cuerpo JSON `{"status":"ok","message":"EduConnect Backend Running"}`. |
| **Medida de la respuesta** | Tiempo de respuesta del health check menor a **300 ms**; el pipeline marca la etapa como exitosa únicamente si el código devuelto es estrictamente 200. |
| **Preguntas** | ¿El endpoint de health check evalúa también la conectividad activa con PostgreSQL y Mailhog? |
| **Problemas** | Si el contenedor tarda más tiempo en inicializar que el timeout del runner, el pipeline puede fallar por falso negativo de disponibilidad. |

---

## PORTABILIDAD

### **EAC-20: Despliegue Reproducible con Docker Compose en Sistemas Heterogéneos**

| Campo | Contenido |
| :--- | :--- |
| **Escenario crudo** | Un auxiliar docente o nuevo integrante del equipo clona el repositorio en una computadora con sistema operativo macOS, Linux (Ubuntu) o Windows (con WSL2) y ejecuta el arranque inicial del proyecto. |
| **Objetivos de negocio correspondientes** | Eliminar el clásico problema de "en mi máquina sí funciona"; agilizar la evaluación académica y el onboarding de nuevos colaboradores sin instalaciones complejas. |
| **Atributos de calidad relevantes** | Portabilidad, Mantenibilidad, Despliegue. |
| **Estímulo** | Ejecución de los comandos `cp backend/.env.example backend/.env` y `docker compose up -d --build`. |
| **Fuente de estímulo** | Docente, Auxiliar de cátedra o Desarrollador. |
| **Entorno** | Máquina limpia con Docker Desktop o Docker Engine instalado, sin Node.js ni PostgreSQL preinstalados en el host. |
| **Artefacto** | Archivos `Dockerfile`, `docker-compose.yml`, scripts de inicialización `schema.sql` y `seed.sql`. |
| **Respuesta** | Los 4 contenedores (`postgres`, `mailhog`, `backend`, `frontend`) se construyen, enlazan sus redes privadas, provisionan las 11 tablas y quedan en estado saludable (`running`). |
| **Medida de la respuesta** | El sistema completo queda operativo y respondiendo en `http://localhost:5173` en menos de **3.5 minutos** en el primer arranque; **0 configuraciones manuales adicionales** requeridas. |
| **Preguntas** | ¿Se especifican versiones fijas de imágenes base (ej. `node:18-alpine` y `postgres:15-alpine`) para evitar incompatibilidades futuras con tags `latest`? (Sí, fijadas en Dockerfiles). |
| **Problemas** | En sistemas Windows con saltos de línea CRLF, scripts bash de entrada (`entrypoint.sh`) pueden fallar si no se configuran con saltos LF estándar. |

---