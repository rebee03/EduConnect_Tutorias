# Especificación de Arquitectura de Software y Modelo de Implementación
## Plataforma Web EduConnect — Fase 2

---

### Universidad de San Carlos de Guatemala  
### Facultad de Ingeniería — Escuela de Ciencias y Sistemas  
### Análisis y Diseño de Sistemas 1 — Sección A  
### Segundo Semestre 2026  

**Equipo de Desarrollo — Grupo 5:**
* **Kevin Andrés Alvarez Herrera** — 202203038 | *Scrum Master + Dev*
* **Samuel Nehemias Coyoy Perez** — 202200198 | *Database & QA Dev*
* **Eric David Rojas de León** — 202200331 | *Full-Stack Dev*
* **Bryan Cristhopher Ignacio Xoy** — 201602516 | *Full-Stack Dev*
* **Ines Paula Alejandra Ruiz Hernández** — 202201889 | *Product Owner + Dev*
* **Rebeca Ayline Torres Del Cid** — 202200341 | *Frontend Dev*

---

## 1. Introducción y Propósito del Documento

El presente documento expone la **arquitectura técnica, el modelo de datos relacional y el diseño de implementación** de la plataforma **EduConnect**, desarrollada en el marco del curso *Análisis y Diseño de Sistemas 1*. 

EduConnect es una solución web integral orientada a la gestión, mediación y auditoría de tutorías académicas universitarias entre estudiantes y tutores especializados, bajo la supervisión de un rol Administrador con capacidades de control disciplinario y analítica institucional.

El propósito de esta especificación es proveer una visión formal y exhaustiva de:
1. El **estilo y los patrones arquitectónicos** que rigen el sistema en sus capas de cliente, servidor, persistencia y servicios transversales.
2. El **modelo de datos relacional (3FN)** implementado en PostgreSQL, sus restricciones de integridad, transaccionalidad y estrategias de optimización.
3. El **modelo de seguridad y autenticación multifactorial** (1FA, tokens criptográficos temporales y 2FA con archivos de seguridad).
4. La **organización modular del frontend** basada en *Feature-Sliced Design* (FSD) y del backend bajo una *Arquitectura en Capas* (*Layered Architecture*).
5. La **estrategia de aseguramiento de calidad (QA)** mediante pruebas unitarias en Jest, pruebas End-to-End (E2E) con Cypress y el pipeline automatizado de CI/CD en GitHub Actions.
6. La **arquitectura de despliegue en la nube (AWS)** y la topología de infraestructura: alojamiento del frontend estático en **AWS S3**, servidor de cómputo para el backend en **AWS EC2** y persistencia relacional mediante **Base de Datos Local en Contenedor Docker (Opción B)**.

---

## 2. Metodología de Desarrollo y Modelo de Ciclo de Vida

El proyecto se estructuró bajo el marco de trabajo **Scrumban**, que combina la cadencia iterativa y los eventos de **Scrum** con la flexibilidad y el control de flujo visual de **Kanban**.

![Metodología de Desarrollo: Scrumban](imgs/01_metodologia_scrumban.svg)

### Características del Modelo Adoptado:
* **Iterativo e Incremental**: Se descompuso el alcance en dos fases cronológicas, cada una dividida en 2 sprints de desarrollo con entregables funcionales verificables.
* **Flujo Pull con Límites de Trabajo en Progreso (WIP Limits)**: El tablero Kanban en Trello previno cuellos de botella en las fases de desarrollo y revisión, garantizando que ninguna tarea avanzara sin cumplir su *Definition of Done (DoD)*.
* **Ceremonias Ágiles Sistemáticas**:
  - **Sprint Planning**: Definición del *Sprint Goal* y descomposición de historias en tareas técnicas por rol (Frontend, Backend, Database, QA, DevOps).
  - **Daily Scrums**: Sincronizaciones diarias para identificar bloqueos y actualizar el tablero.
  - **Sprint Retrospectives**: Evaluación cualitativa y cuantitativa de productividad para aplicar mejoras continuas.

---

## 3. Arquitectura Global del Sistema (Arquitectura de Alto Nivel)

El sistema EduConnect implementa una **Arquitectura Multicapa Desacoplada (N-Tier Architecture)** basada en el paradigma de **Single Page Application (SPA)** en el cliente y una **API REST sin estado (Stateless RESTful API)** en el servidor, respaldada por un motor relacional PostgreSQL y servicios auxiliares orquestados en contenedores independientes.

![Arquitectura Global del Sistema](imgs/02_arquitectura_global.svg)

### Componentes de Infraestructura Orquestados (`docker-compose.yml`):

| Servicio | Contenedor | Imagen Base | Puerto(s) Mapeados | Responsabilidad Técnica |
| :--- | :--- | :--- | :--- | :--- |
| **Frontend** | `educonnect_frontend` | `node:20-alpine` | `5173:5173` | Servidor de desarrollo Vite para la aplicación React TypeScript con *Hot-Module Replacement* (HMR). |
| **Backend** | `educonnect_backend` | `node:18-alpine` | `4000:4000` | Entorno de ejecución Express con endpoints REST, validaciones de esquemas, middlewares de seguridad y subida de archivos. |
| **Base de Datos** | `educonnect_postgres` | `postgres:15-alpine` / `16-alpine` | `5433:5432` | Servidor relacional PostgreSQL configurado con volúmenes persistentes y scripts de inicialización automática (`schema.sql` y `seed.sql`). |
| **Servidor SMTP** | `educonnect_mailhog` | `mailhog/mailhog:latest` | `1025:1025`<br>`8025:8025` | Servicio simulador de correo local: recibe correos mediante protocolo SMTP en el puerto 1025 y expone la interfaz de inspección web en el puerto 8025. |

---

## 4. Arquitectura Detallada del Backend

El backend se construyó sobre **Node.js** y **Express**, adoptando una **Arquitectura en Capas (Layered Architecture)** con separación estricta de responsabilidades, garantizando alta cohesión, bajo acoplamiento y facilidad para la ejecución de pruebas unitarias aisladas mediante mocks.

![Arquitectura en Capas del Backend](imgs/03_arquitectura_backend_capas.svg)

### Responsabilidades por Capa:

### 4.1. Capa de Enrutamiento (`backend/src/routes/`)
Define de manera declarativa los caminos URI accesibles en la API REST y vincula los middlewares de protección requeridos antes de transferir el control a los controladores:
* `/api/auth`: Registro de estudiantes y tutores con carga de PDF, login unificado (1FA), validación de tokens de verificación por correo y 2FA administrativo con archivo.
* `/api/student`: Búsqueda de tutores con filtros multidimensionales, reserva y cancelación de tutorías, historial de citas, visualización y descarga de planes de estudio en PDF, calificación al tutor y radicación de denuncias.
* `/api/tutor`: Configuración de horarios semanales, visualización de agenda, atención de tutorías con formulario estructurado de plan de estudio, calificación al estudiante y reporte de faltas disciplinarias.
* `/api/admin`: Auditoría de usuarios, revisión de solicitudes con visor de PDF integrado, aprobación y rechazo justificado, baja lógica de cuentas y resolución de denuncias cruzadas.
* `/api/admin/reportes`: Agregaciones analíticas, embudos de registro, índices de asistencia, rendimiento docente y exportación formal a Excel (`.xlsx`) y PDF (`.pdf`).

### 4.2. Capa de Middlewares (`backend/src/middlewares/`)
Filtros transversales que interceptan la solicitud antes de alcanzar el controlador:
* `auth.middleware.js`: Extrae y valida la firma del token JSON Web Token (`Bearer <token>`) provisto en el encabezado `Authorization`. Si el token es inválido o ha expirado, rechaza inmediatamente con `401 Unauthorized`.
* `role.middleware.js`: Implementa el **Control de Acceso Basado en Roles (RBAC)**. Valida si el rol embebido en el token tiene los privilegios requeridos (`estudiante`, `tutor`, `administrador`). En caso de discrepancia, responde `403 Forbidden`.
* `upload.middleware.js`: Configura el middleware `multer` con almacenamiento en disco (`diskStorage`):
  - Valida tipos MIME estrictos: `application/pdf` para carnets y hojas de vida; `image/jpeg`, `image/png` para fotografías.
  - Asigna nombres unívocos basados en marcas de tiempo y hashes aleatorios (`archivo_pdf-<timestamp>-<hash>.pdf`) para prevenir ataques de sobrescritura de archivos.
  - Aplica un límite de tamaño de **5 MB** por archivo subido.

### 4.3. Capa de Controladores (`backend/src/controllers/`)
Actúa como adaptador entre el protocolo HTTP y la lógica del sistema:
* Extrae y normaliza parámetros de la petición (`req.body`, `req.params`, `req.query`, `req.file`).
* Invoca las funciones pertinentes de la capa de servicios.
* Controla el mapeo de excepciones y despacha respuestas estructuradas con códigos HTTP semánticos:
  - `200 OK`: Operaciones exitosas de consulta o actualización.
  - `201 Created`: Creación exitosa de recursos (registros, sesiones, calificaciones, reportes).
  - `400 Bad Request`: Parámetros faltantes o formatos inválidos.
  - `401 Unauthorized`: Credenciales erróneas o ausencia de token válido.
  - `403 Forbidden`: Intento de acceso a un recurso sin los privilegios del rol correspondiente.
  - `404 Not Found`: Recurso inexistente en la base de datos.
  - `409 Conflict`: Reglas de unicidad violadas (solapamiento de horario, calificación ya emitida).
  - `500 Internal Server Error`: Fallos no controlados del servidor.

### 4.4. Capa de Servicios (`backend/src/services/`)
Contiene las **reglas de negocio de la aplicación**:
* **Garantía Transaccional ACID**: En operaciones compuestas (por ejemplo, atender una sesión, registrar el plan de estudio e insertar los recursos pedagógicos recomendados), el servicio adquiere un cliente del pool y ejecuta `BEGIN`, múltiples sentencias SQL dependientes, y finaliza con `COMMIT` o `ROLLBACK` ante cualquier error imprevisto.
* **Aislamiento de Persistencia**: Las consultas SQL utilizan sentencias preparadas y parametrizadas (`$1`, `$2`, etc.) para prevenir vulnerabilidades de Inyección SQL (SQLi).
* **Desacoplamiento de Servicios Auxiliares**: El despacho de correos se procesa de forma asíncrona tras la confirmación de la transacción en la base de datos, evitando que una falla en el servidor SMTP degrade la experiencia del usuario.

### 4.5. Capa de Utilidades y Motores de Generación (`backend/src/utils/`)
* **Algoritmo de Solapamiento (`overlap.helpers.js`)**: Función matemática pura encargada de determinar intersecciones temporales de horarios.
* **Motores Documentales**:
  - `planEstudioExport.js`: Genera dinámicamente constancias académicas en PDF mediante `pdfkit`.
  - `reporteExportPdf.js` y `reporteExportExcel.js`: Motores de reportería analítica que transforman datos agregados de sesiones y usuarios en documentos descargables.
* **Plantillas Transaccionales (`templates/`)**: Plantillas HTML con diseño responsivo institucional y recursos gráficos embebidos vía Content-ID (`cid:logo`) para evitar bloqueos por imágenes externas en clientes de correo.

---

## 5. Arquitectura Detallada del Frontend

El cliente web de EduConnect fue diseñado en **React 18** con **TypeScript**, empaquetado con **Vite** y estilizado mediante **Tailwind CSS**. La arquitectura de código adopta la metodología **Feature-Sliced Design (FSD)**, la cual estructura la aplicación en capas concéntricas con reglas estrictas de importación unidireccional.

![Arquitectura del Frontend: Feature-Sliced Design](imgs/04_arquitectura_frontend_fsd.svg)

### Reglas de Dependencia en FSD:
* Una capa superior puede importar elementos de capas inferiores, pero **nunca en sentido inverso**.
* Elementos de la misma capa no pueden acoplarse directamente entre sí, preservando la independencia modular.

### Desglose de Componentes Clave:

| Capa / Directorio | Contenido y Módulos Representativos |
| :--- | :--- |
| `frontend/src/app/` | `App.tsx`, enrutador principal con rutas protegidas (`ProtectedRoute.tsx`), configuración del Redux Toolkit Store para persistencia de credenciales en memoria y sesión. |
| `frontend/src/pages/` | Vistas principales: `Login.tsx`, `RegisterStudent.tsx`, `RegisterTutor.tsx`, `StudentDashboard.tsx`, `TutorDashboard.tsx` y `AdminDashboard.tsx`. |
| `frontend/src/widgets/` | `Navbar.tsx` con soporte para cambio de contexto, avatar dinámico, selector de pestañas e indicadores de estado. |
| `frontend/src/features/` | • `features/auth`: Flujo de login con campo condicional para token de bienvenida, login 2FA y validación de PDF.<br>• `features/student`: Módulos de búsqueda con filtrado reactivo, reserva de sesiones anti-traslape, calificación y denuncias.<br>• `features/tutor`: Módulo de gestión de horarios y formulario estructurado para atención de tutoría con plan de estudio.<br>• `features/admin`: Visor PDF embebido para expedientes académicos, resolución de denuncias y dashboards analíticos. |
| `frontend/src/entities/` | Modelos tipificados en TypeScript (`User`, `Session`, `StudyPlan`, `Report`) y slices de Redux para sincronización de estado. |
| `frontend/src/shared/` | Componentes atómicos de diseño (`Button`, `Input`, `StarRating`, `PdfUpload`), cliente HTTP Axios con interceptor automático para inyectar cabeceras `Authorization: Bearer <token>`. |

### Principios Heurísticos de Usabilidad Aplicados en el Frontend:

![Principios Heurísticos de Usabilidad de Nielsen](imgs/05_heuristicas_nielsen.svg)

---

## 6. Modelo de Datos y Esquema Relacional

El modelo de datos implementado en PostgreSQL se basa en el **Patrón de Tabla Base con Tablas de Extensión de Perfil 1 a 1** (`usuarios` $\rightarrow$ `tutores`, `usuarios` $\rightarrow$ `administradores`). 

Este diseño ofrece ventajas cruciales:
1. **Normalización Rigurosa (3FN)**: Elimina redundancias y previene la existencia de columnas nulas innecesarias que ocurrirían si se concentraran todos los perfiles en una única tabla monolítica.
2. **Centralización de la Identidad y Autenticación**: Todas las credenciales, estados de moderación, tokens y auditoría convergen en la tabla `usuarios`.
3. **Integridad Referencial Estricta**: Relaciones respaldadas con llaves foráneas (`FOREIGN KEY`) y políticas de cascada (`ON DELETE CASCADE`) o restricción (`ON DELETE RESTRICT`) según la naturaleza del dato.

![Diagrama Entidad-Relación (DER)](imgs/06_modelo_datos_der.svg)

### Catálogo de Entidades del Sistema:

#### 1. `usuarios`
Entidad base del modelo. Almacena la identidad de los tres roles del sistema (Estudiante, Tutor, Administrador), credenciales cifradas, estado de aprobación en el flujo de moderación y referencias a documentos probatorios en PDF.
* **Llave Primaria**: `id` (SERIAL).
* **Restricciones Clave**:
  - `carnet_id` UNIQUE, `correo` UNIQUE.
  - `chk_usuarios_rol`: Solo valores `'estudiante'`, `'tutor'`, `'administrador'`.
  - `chk_usuarios_estado_aprobacion`: Solo valores `'pendiente'`, `'aprobado'`, `'rechazado'`, `'inactivo'`.

#### 2. `tutores`
Extensión 1:1 de `usuarios`. Contiene la acreditación profesional, área temática de especialidad y datos de contacto de atención de tutorías.
* **Llaves**: `id` (PK), `usuario_id` (FK $\rightarrow$ `usuarios.id`, UNIQUE con `ON DELETE CASCADE`).
* **Restricciones Clave**: `numero_identificacion_tutor` UNIQUE.

#### 3. `administradores`
Extensión 1:1 de `usuarios`. Almacena el hash criptográfico del archivo de seguridad requerido para validar el segundo factor de autenticación (2FA).
* **Llaves**: `id` (PK), `usuario_id` (FK $\rightarrow$ `usuarios.id`, UNIQUE con `ON DELETE CASCADE`).

#### 4. `horarios_tutor`
Disponibilidad semanal de atención registrada por los tutores.
* **Llaves**: `id` (PK), `tutor_id` (FK $\rightarrow$ `tutores.id` con `ON DELETE CASCADE`).
* **Restricciones Clave**:
  - `chk_horarios_dia_semana`: Días de lunes a domingo.
  - `chk_horarios_rango`: Valida la coherencia temporal estricta (`hora_fin > hora_inicio`).

#### 5. `sesiones`
Reservaciones de tutorías académicas concertadas entre un estudiante y un tutor.
* **Llaves**: `id` (PK), `estudiante_id` (FK $\rightarrow$ `usuarios.id`), `tutor_id` (FK $\rightarrow$ `tutores.id`).
* **Restricciones Clave**:
  - `chk_sesiones_estado`: Ciclo de vida controlado por estados `'pendiente'`, `'atendida'`, `'cancelada_estudiante'`, `'cancelada_tutor'`.

#### 6. `planes_estudio`
Plan pedagógico formal registrado por el tutor al concluir la atención de una tutoría (relación 1:1 con `sesiones`).
* **Llaves**: `id` (PK), `sesion_id` (FK $\rightarrow$ `sesiones.id`, UNIQUE con `ON DELETE CASCADE`).
* **Campos**: Diagnóstico cualitativo de `dificultades` observadas en el alumno.

#### 7. `recursos_recomendados`
Materiales didácticos y referencias pedagógicas asociadas a un plan de estudio específico (relación 1:N).
* **Llaves**: `id` (PK), `plan_estudio_id` (FK $\rightarrow$ `planes_estudio.id` con `ON DELETE CASCADE`).
* **Restricciones Clave**:
  - `chk_recursos_tipo`: Tipificación del recurso entre `'Texto'`, `'Video'`, `'PDF'`, `'Enlace'`.

#### 8. `calificaciones_sesion`
Evaluación cuantitativa y cualitativa emitida por el **estudiante hacia el tutor** tras concluir la sesión.
* **Llaves**: `id` (PK), `sesion_id` (FK $\rightarrow$ `sesiones.id`, UNIQUE con `ON DELETE CASCADE`).
* **Restricciones Clave**:
  - `chk_calificaciones_estrellas`: Valor entero acotado entre `0` y `5`.

#### 9. `calificaciones_estudiante`
Evaluación simétrica emitida por el **tutor hacia el estudiante** evaluando puntualidad y compromiso.
* **Llaves**: `id` (PK), `sesion_id` (FK $\rightarrow$ `sesiones.id`, UNIQUE con `ON DELETE CASCADE`).
* **Restricciones Clave**:
  - `chk_calificaciones_estudiante_estrellas`: Puntuación entera entre `0` y `5`.

#### 10. `reportes_tutores`
Denuncias disciplinarias formales interpuestas por un estudiante contra un tutor ante una falta ética o académica.
* **Llaves**: `id` (PK), `sesion_id` (FK, UNIQUE), `estudiante_id` (FK), `tutor_id` (FK), `administrador_id` (FK nullable).
* **Restricciones Clave**:
  - `chk_reportes_categoria`: Categorías tipificadas (`'Ética y profesionalismo'`, `'Negligencia académica'`, `'Abuso y conducta inapropiada'`, `'Falsificación de información'`, `'Incumplimiento de horario o asistencia'`).
  - `chk_reportes_estado`: Estados de auditoría (`'pendiente'`, `'en_revision'`, `'resuelto'`, `'desestimado'`).

#### 11. `reportes_estudiantes`
Denuncias formales interpuestas por un tutor contra un estudiante por faltas a la disciplina.
* **Llaves**: `id` (PK), `sesion_id` (FK, UNIQUE), `estudiante_id` (FK), `tutor_id` (FK), `administrador_id` (FK nullable).
* **Restricciones Clave**:
  - `chk_reportes_estudiantes_categoria`: Categorías tipificadas (`'Conducta inapropiada'`, `'Falsificación de documentos'`, `'Agresión verbal o física'`, `'Robo o daño a las instalaciones'`).
  - `chk_reportes_estudiantes_estado`: Estados (`'pendiente'`, `'en_revision'`, `'resuelto'`, `'desestimado'`).

### Estrategia de Optimización mediante Índices:
Para optimizar las consultas analíticas del administrador y las búsquedas concurrentes en los portales de estudiante y tutor, se implementaron índices B-Tree específicos:
* Búsquedas y filtros de cuentas: `idx_usuarios_rol`, `idx_usuarios_estado_aprobacion`, `idx_usuarios_token`.
* Agendas y ciclos de tutoría: `idx_sesiones_estudiante`, `idx_sesiones_tutor`, `idx_sesiones_estado`, `idx_horarios_tutor`.
* Auditoría de planes y denuncias: `idx_recursos_plan_estudio`, `idx_calificaciones_sesion`, `idx_calificaciones_estudiante_sesion`, `idx_reportes_tutores_estado`, `idx_reportes_estudiantes_estado`.

---

## 7. Modelo de Seguridad, Autenticación y Autorización

EduConnect aplica el principio de **Defensa en Profundidad (Defense in Depth)**, combinando técnicas criptográficas en reposo y en tránsito:

![Flujo de Autenticación Multifactorial y Seguridad](imgs/07_flujo_autenticacion_seguridad.svg)

### 7.1. Cifrado de Contraseñas
Las contraseñas maestras nunca se almacenan ni procesan en texto plano. Se emplea la librería `bcrypt` con un **factor de costo (salt rounds) de 10**, garantizando resistencia contra ataques de diccionario y tablas rainbow.

### 7.2. Validación de Primer Acceso Condicional por Token
Al ser aprobado el registro de un estudiante o tutor por el administrador, el sistema:
1. Genera un token criptográfico numérico aleatorio.
2. Persiste el token y su ventana de caducidad (24 horas) en `usuarios.token_recuperacion` y `usuarios.token_expiracion`.
3. Despacha un correo electrónico automático con la plantilla formal de bienvenida.
4. En el primer inicio de sesión, el backend exige ingresar dicho token junto con las credenciales; al verificar la correspondencia exacta y su vigencia, los campos son reseteados a `NULL`, permitiendo accesos posteriores únicamente con correo y contraseña.

### 7.3. Doble Factor de Autenticación para Administradores (2FA)
Para proteger las operaciones críticas de auditoría:
1. El administrador ingresa sus credenciales primarias.
2. El backend emite un token intermedio con alcance restringido (expira en 10 minutos).
3. El administrador carga el archivo de seguridad institucional `auth2-ayd1.txt` mediante `POST /api/auth/login/2fa`.
4. El backend compara el hash del contenido con el valor persistido en `administradores.password_2fa_hash`; si coincide, emite el JWT con permisos plenos de administrador.

### 7.4. Tokens de Sesión (JSON Web Tokens)
Los tokens JWT emitidos presentan las siguientes características:
* Firmados criptográficamente mediante algoritmo HMAC-SHA256 con clave secreta (`JWT_SECRET`).
* Tiempo de expiración acotado a **8 horas**.
* Payload compacto y libre de datos confidenciales: `{ id, rol, correo, nombre, estado_aprobacion }`.

---

## 8. Algoritmos y Lógica de Negocio Crítica

### 8.1. Algoritmo Determinístico de Detección de Traslapes Horarios

El agendamiento de tutorías se rige por una función matemática pura e inmutable que comprueba la colisión temporal entre intervalos semiabiertos $[t_{\text{inicio}}, t_{\text{fin}})$:

$$\text{haySolapamiento}(A, B) \iff \max(\text{inicio}_A, \text{inicio}_B) < \min(\text{fin}_A, \text{fin}_B)$$

![Algoritmo de Detección de Traslapes Horarios](imgs/08_algoritmo_traslapes_horarios.svg)

> [!TIP]
> Dado que se trabaja con intervalos semiabiertos $[t_1, t_2)$, las sesiones contiguas (por ejemplo de 08:00 a 09:00 y de 09:00 a 10:00) **no generan solapamiento**, permitiendo que los tutores atiendan bloques consecutivos sin falsos positivos.

---

## 9. Modelo de Aseguramiento de Calidad y DevOps

El sistema implementa una **Estrategia Integral de Pruebas Automatizadas** que combina pruebas unitarias en backend y pruebas de integración/E2E en frontend, integradas a un pipeline de entrega continua.

![Pipeline de CI/CD en GitHub Actions](imgs/09_pipeline_cicd.svg)

### 9.1. Pruebas Unitarias con Jest (Backend)
Se desarrollaron **10 suites de prueba con 110 casos unitarios automatizados**, cubriendo el 100% de los servicios críticos sin requerir conexión a bases de datos vivas gracias a mocks exhaustivos de `pg.Pool` y `nodemailer`:

| Suite de Prueba | Módulo Evaluado | Casos | Enfoque de Verificación |
| :--- | :--- | :---: | :--- |
| `calificacion.service.test.js` | Calificación de tutores | 9 | Valida estado atendida, rango 0-5 estrellas, bloqueo de citas ajenas y no duplicidad. |
| `calificacionEstudiante.service.test.js` | Calificación de estudiantes | 8 | Valida evaluación simétrica por el tutor, rangos de estrellas y unicidad 1:1. |
| `plan.estudio.service.test.js` | Planes de estudio estructurados | 9 | Atomicidad transaccional de plan + recursos y exportación a PDF. |
| `reporteTutor.service.test.js` | Denuncias contra tutores | 15 | Categorías éticas permitidas, longitud mínima de motivo y resolución administrativa. |
| `reporteEstudiante.service.test.js` | Denuncias contra estudiantes | 9 | Tipificación de faltas a la disciplina y permisos de emisión. |
| `overlap.helpers.test.js` | Algoritmo anti-traslape | 10 | Pruebas de borde: traslape total, parcial, contiguo y orden cronológico. |
| `student.session.service.test.js` | Reservación de tutorías | 6 | Secuencia de 4 filtros anti-traslape y cancelación preventiva. |
| `tutor.schedule.service.test.js` | Configuración de horarios | 8 | Validación de días válidos y regla `hora_fin > hora_inicio`. |
| `admin.service.test.js` | Moderación de cuentas | 10 | Flujos de aprobación, rechazo con motivo, búsqueda y baja de cuentas. |
| `reportes.service.test.js` | Analítica y reportes | 26 | Agregaciones SQL, embudos de conversión y generación tabular. |

### 9.2. Pruebas End-to-End con Cypress (Frontend)
La suite E2E automatiza flujos completos de usuario en navegadores reales:
* `01-login-elementos.cy.ts`: Verificación de renderizado de interfaz, branding e inputs.
* `02-autenticacion.cy.ts`: Pruebas de acceso de estudiantes, tutores y administradores (flujo 2FA).
* `03-historial-sesiones.cy.ts`: Navegación por el historial de tutorías y emisión de calificaciones en estrellas.
* `04-tutor-sesiones.cy.ts`: Flujo de atención de tutorías con llenado de plan de estudio, evaluación y reporte.
* `05-admin-gestion.cy.ts`: Auditoría de solicitudes pendientes, visualización de PDF y sanción de baja.

---

## 10. Arquitectura de Despliegue en la Nube (AWS) y Pipeline CI/CD

El sistema EduConnect implementa un esquema de distribución y despliegue desacoplado en la nube de **Amazon Web Services (AWS)**, articulado con el pipeline automatizado de **GitHub Actions**.

![Arquitectura de Despliegue en la Nube y Pipeline CI/CD (AWS)](imgs/10_arquitectura_despliegue_aws.svg)

### 10.1. Flujo Integral del Ciclo de Vida y Pipeline CI/CD

El flujo operativo desde la codificación hasta la ejecución productiva se organiza en las siguientes etapas secuenciales:

1. **Desarrollo y Control de Versiones (GitHub Repository):**
   - El equipo de desarrollo trabaja en ramas de características (*feature branches*) utilizando Docker Compose en sus estaciones locales para pruebas preliminares.
   - Las modificaciones se integran mediante Pull Requests auditados hacia la rama protegida `main` del repositorio central en GitHub (`Kevin-alvarez1/AYD1_2S_G5`).
2. **Construcción y Empaquetado (2. BUILD):**
   - El workflow automatizado `.github/workflows/backend-ci-cd.yml` se dispara ante eventos `push` sobre `main`.
   - Genera los artefactos de producción del frontend mediante `npm run build` con Vite (optimizando bundles JavaScript, CSS y assets en `dist/`) y construye la imagen Docker del backend (`node:18-alpine`) aprovechando la memoria caché de capas de GitHub Actions (`cache-from: type=gha`).
3. **Control de Calidad Automatizado (3. TEST):**
   - Ejecución de la suite completa de **110 pruebas unitarias con Jest** (`npm test -- --ci`) sobre los 10 servicios críticos.
   - Si alguna prueba unitaria no se aprueba, el pipeline bloquea de forma inmediata el despliegue (*Quality Gate* estricto).
   - Opcionalmente, ejecuta pruebas de extremo a extremo (E2E) con Cypress en modo headless cuando la variable de repositorio `RUN_E2E` se encuentra activa.
4. **Liberación y Despliegue (4. DEPLOY / 5. Deploy Artifacts):**
   - Una vez superado el control de calidad, los artefactos validados se distribuyen automáticamente a la infraestructura en la nube de AWS.

---

### 10.2. Servicios de Alojamiento en la Nube (AWS Cloud Provider)

#### A. Frontend Hosting en AWS S3
- **Tecnología:** Amazon Simple Storage Service (**AWS S3**).
- **Rol en la Arquitectura:** Hosting estático para Single Page Application (SPA).
- **Características de Operación:**
  - El bundle compilado de React 18 + TypeScript (`dist/`) se aloja en un bucket de S3 configurado con *Static Website Hosting*.
  - S3 distribuye archivos estáticos (`index.html`, bundles JS/CSS, fuentes e íconos) con altísima disponibilidad, baja latencia y sin incurrir en costos de servidores web dedicados para el cliente.
  - El enrutamiento de la SPA es resuelto en el navegador del cliente mediante React Router, redirigiendo todas las peticiones no encontradas al documento raíz `index.html`.

#### B. Backend Hosting en AWS EC2
- **Tecnología:** Amazon Elastic Compute Cloud (**AWS EC2**).
- **Rol en la Arquitectura:** Servidor virtual de ejecución de contenedores y servicios RESTful.
- **Características de Operación:**
  - Instancia virtual con sistema operativo Ubuntu Linux accesible en la dirección IP pública: `http://3.147.239.181:4000`.
  - Aloja y ejecuta el contenedor Docker `educonnect_backend`, basado en Node.js 18 y Express, exponiendo los endpoints semánticos `/api/*`.
  - Aloja de forma complementaria el contenedor `educonnect_mailhog` para la recepción de correos transaccionales por protocolo SMTP (puerto 1025) y su inspección administrativa vía interfaz web (puerto 8025).

#### C. Comunicación entre Capas (6. HTTP REST API)
- El cliente web alojado en **AWS S3** interactúa con el servidor backend en **AWS EC2** exclusivamente a través de peticiones asíncronas HTTP (`REST / JSON`).
- La configuración del cliente HTTP Axios (`VITE_API_BASE_URL=http://3.147.239.181:4000/api`) intercepta cada llamada para anexar dinámicamente la cabecera `Authorization: Bearer <token>`, manteniendo el desacoplamiento total entre la capa de presentación y la capa lógica de negocio.

---

### 10.3. Base de Datos en la Arquitectura (DATABASE — Opción B)

El diseño de arquitectura contempló dos alternativas para la persistencia de datos (evaluadas como **Opción A** y **Opción B**, consolidándose en el diagrama el componente definitivo **DATABASE** con la **Opción B** adoptada):

```
DATABASE:
└── [Opción B] LOCAL DATABASE: Contenedor Docker en el Servidor Backend (EC2)          --> [✓ SELECCIONADA Y UTILIZADA]
    (La alternativa de servicio gestionado AWS RDS fue descartada por costos y conforme a RR-007)
```

#### Verificación Técnica de la Opción Utilizada en el Proyecto:

Tras revisar la configuración del repositorio (`docker-compose.yml`, `backend/src/config/db.js` y el historial de aprovisionamiento en AWS), se constata que en este proyecto **se utilizó la Opción B: Local Database (Docker Container on Backend Server)**:

1. **Contenedorización en el Servidor EC2:** La base de datos relacional PostgreSQL (versión `16-alpine`) opera dentro del contenedor Docker `educonnect_postgres`, orquestado mediante Docker Compose directamente sobre la misma máquina virtual AWS EC2 (`3.147.239.181`).
2. **Configuración de Conexión en Backend:**
   ```javascript
   // backend/src/config/db.js
   const pool = new Pool({
     host: process.env.DB_HOST || '3.147.239.181',
     port: process.env.DB_PORT || 5432,
     user: process.env.DB_USER || 'educonnect_user',
     password: process.env.DB_PASSWORD || 'educonnect_pass',
     database: process.env.DB_NAME || 'educonnect_db',
   });
   ```
   En la red interna de Docker Compose, el backend se enlaza al hostname del servicio `postgres` en el puerto `5432`, mientras que para acceso externo o administración se mapea el puerto en la IP pública de la instancia EC2 (`3.147.239.181:5432`).
3. **Persistencia de Datos y Scripts de Arranque:** Se emplea el volumen persistente `postgres_data` mapeado al directorio `/var/lib/postgresql/data` del contenedor, provisionando automáticamente las 11 tablas relacionales y registros iniciales mediante el montaje en `/docker-entrypoint-initdb.d` de los scripts `schema.sql` y `seed.sql`.

#### Justificación Comparativa de la Decisión Arquitectónica:

| Criterio Técnico | Opción A: Base de Datos Gestionada (AWS RDS) | Opción B: Base de Datos Local en Docker sobre EC2 (Seleccionada) |
| :--- | :--- | :--- |
| **Costo de Infraestructura** | Incurre en facturación recurrente mensual por horas de instancia RDS, almacenamiento EBS provisionado e I/O. | **Costo Cero Adicional**: Aprovecha íntegramente la capacidad de cómputo y disco de la instancia EC2 existente. |
| **Cumplimiento de Restricciones** | Vulneraría la directiva de contención de costos y simplicidad de servicios externos prescrita en el requerimiento `RR-007`. | **Cumple rigurosamente con `RR-007`**, manteniendo un entorno autocontenido y altamente reproducible. |
| **Latencia de Red** | Introduce saltos adicionales de red a través de VPC/subredes entre EC2 y el clúster RDS. | **Latencia Mínima (Ultra-baja)**: Comunicación por socket local / red *bridge* interna de Docker entre contenedores. |
| **Automatización y Despliegue** | Requiere configuración externa de grupos de seguridad, parametrizaciones de RDS y migraciones manuales. | **Aprovisionamiento Automático (IaC)**: Docker Compose monta e inicializa `schema.sql` y `seed.sql` sin intervención humana. |
| **Simetría Dev / Prod** | Discrepancia entre el entorno de desarrollo local (Docker) y el entorno en la nube (AWS RDS). | **100% Simétrico**: El mismo archivo `docker-compose.yml` gobierna tanto el desarrollo local como el despliegue en EC2. |

---

## 11. Matriz de Trazabilidad entre Requerimientos y Componentes Arquitectónicos

La siguiente tabla ilustra la correspondencia directa entre los módulos funcionales, las capas de arquitectura y el modelo de datos relacional:

| Módulo Funcional | Historias de Usuario | Componentes Frontend (FSD) | Capa Backend (Rutas / Servicios) | Entidades Relacionales Afectadas |
| :--- | :--- | :--- | :--- | :--- |
| **Autenticación y Registro con PDF** | `HU-001` a `HU-005`<br>`HU-036` a `HU-038` | `RegisterStudent.tsx`<br>`RegisterTutor.tsx`<br>`Login.tsx`<br>`PdfUpload.tsx` | `/api/auth`<br>`auth.service.js`<br>`upload.middleware.js` | `usuarios`<br>`tutores`<br>`administradores` |
| **Disponibilidad y Agendamiento** | `HU-006` a `HU-011`<br>`HU-028` a `HU-030` | `TutorSchedule.tsx`<br>`BookSessionModal.tsx`<br>`StudentSessions.tsx` | `/api/tutor/horarios`<br>/api/student/sesiones<br>`overlap.helpers.js` | `horarios_tutor`<br>`sesiones` |
| **Atención Pedagógica y Planes de Estudio** | `HU-012`, `HU-018`<br>`HU-043`, `HU-049` | `TutorAttendModal.tsx`<br>`StudentStudyPlan.tsx` | `/api/tutor/sesiones/:id/atender`<br>`plan.estudio.service.js`<br>`planEstudioExport.js` | `sesiones`<br>`planes_estudio`<br>`recursos_recomendados` |
| **Evaluación Bidireccional (Calificaciones)** | `HU-044`, `HU-047` | `StarRating.tsx`<br>`ModalCalificarSesion.tsx`<br>`ModalCalificarEstudiante.tsx` | `/api/student/.../calificar`<br>`/api/tutor/.../calificar-estudiante`<br>`calificacion.service.js` | `calificaciones_sesion`<br>`calificaciones_estudiante` |
| **Régimen Disciplinario (Denuncias)** | `HU-045`, `HU-048` | `ModalReportarTutor.tsx`<br>`ModalReportarEstudiante.tsx`<br>`AdminReportsManager.tsx` | `/api/student/.../reportar`<br>`/api/tutor/.../reportar-estudiante`<br>`reporteTutor.service.js` | `reportes_tutores`<br>`reportes_estudiantes` |
| **Auditoría con Visor PDF y Moderación** | `HU-013` a `HU-016`<br>`HU-046` | `AdminUsersManager.tsx`<br>`PdfViewerModal.tsx` | `/api/admin/usuarios`<br>`admin.service.js` | `usuarios`<br>`tutores`<br>`sesiones` |
| **Analítica y Exportación Documental** | `HU-020` a `HU-022`<br>`HU-050`, `HU-051` | `AdminReportsDashboard.tsx`<br>`AdminReportsTutors.tsx`<br>`AdminReportsStudents.tsx` | `/api/admin/reportes`<br>`reporteExportPdf.js`<br>`reporteExportExcel.js` | Todas las entidades consolidadas |

---

## 12. Conclusiones y Decisiones de Diseño

1. **Alineación con Estándares de la Industria**: La adopción de una arquitectura desacoplada (*Frontend SPA* + *Backend RESTful API*) facilitó el desarrollo concurrente entre los distintos roles del equipo y la independencia de despliegue mediante contenedores Docker.
2. **Normalización y Flexibilidad del Modelo de Datos**: El esquema en Tercera Forma Normal (3FN) con extensión de usuarios (`tutores` y `administradores`) garantizó integridad referencial absoluta, evitando campos nulos redundantes y sentando bases sólidas para auditorías académicas.
3. **Mantenibilidad mediante FSD y Capas**: La separación estricta en el frontend (*Feature-Sliced Design*) y en el backend (*Layered Architecture*) permitió aislar la lógica de dominio de las interfaces de transporte, viabilizando una cobertura del 100% en las 110 pruebas unitarias con Jest.
4. **Seguridad Robusta**: La combinación de algoritmos de hashing seguros (`bcrypt`), tokens temporales criptográficos por correo, segundo factor de autenticación basado en archivos y sanitización rigurosa de documentos PDF protege eficazmente la integridad institucional de la plataforma.
5. **Eficiencia en Infraestructura Cloud (AWS)**: La combinación de **AWS S3** para la distribución estática de la SPA, **AWS EC2** para el cómputo del backend y una **Base de Datos Local en Contenedor Docker (Opción B)** maximizó el rendimiento y la cohesión operativa, manteniendo costos nulos de servicios gestionados externos sin comprometer la persistencia ni la escalabilidad requerida.

