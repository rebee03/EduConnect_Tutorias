# Manual Técnico — EduConnect

---

## 1. Requisitos previos

Para desplegar y ejecutar el entorno de desarrollo y pruebas de **EduConnect (Fase 2)** se requiere:

- **Docker y Docker Compose (v2)** instalados y configurados.
- **Git** para control de versiones.
- **Node.js 18+ / 20+** y **npm** (requerido si se ejecutan componentes fuera de contenedores o para correr la suite de pruebas E2E con Cypress).
- **Navegador web moderno** (Chrome, Firefox, Edge o Chromium) para interacción y pruebas E2E.

---

## 2. Instalación y arranque

### Despliegue con Docker Compose

```bash
# 1. Clonar el repositorio y posicionarse en la carpeta de la Fase 2
git clone https://github.com/Kevin-alvarez1/-AYD1-Practica2S2026_A_G5.git
cd AYD1_2S_G5/Fase2

# 2. Configurar las variables de entorno para backend
cp backend/.env.example backend/.env

# 3. Levantar la totalidad de contenedores
docker compose up -d --build

# 4. Verificar el estado de los contenedores orquestados
docker compose ps
```

El archivo `docker-compose.yml` orquesta 4 servicios fundamentales:

| Servicio | Imagen / Build | Puerto(s) Host | Descripción |
| :--- | :--- | :--- | :--- |
| `postgres` | `postgres:15-alpine` | `5432:5432` | Base de datos relacional PostgreSQL con persistencia en volumen `postgres_data`. |
| `mailhog` | `mailhog/mailhog:latest` | `1025:1025`, `8025:8025` | Servidor SMTP local (puerto 1025) y bandeja web de inspección de correos (puerto 8025). |
| `backend` | `node:18-alpine` | `4000:4000` | API REST Node.js/Express con soporte para uploads, generación de PDFs, Nodemailer y comprobación de salud (`/api/health`). |
| `frontend` | `node:20-alpine` | `5173:5173` | SPA React 18 + Vite + Tailwind CSS, expuesta con `--host` para accesibilidad en red. |

**Persistencia de archivos y medios:**  
El volumen montado `./backend/uploads:/app/uploads` almacena y persiste entre reinicios:
- Fotografías de perfil (`uploads/profiles/`).
- Documentos PDF adjuntos de registro (Carnet institucional para estudiantes y CV para tutores).
- Archivos de autenticación de segundo factor 2FA (`uploads/auth_files/`).

### Verificación de la Base de Datos

```bash
docker compose exec postgres psql -U educonnect_user -d educonnect_db -c "\dt"
```

El esquema de la **Fase 2** cuenta con **11 tablas relacionales**:
- `usuarios`: base común de usuarios, credenciales, tokens temporales y documentos PDF.
- `tutores`: extensión 1:1 de tutores con perfil profesional y especialidad.
- `administradores`: extensión 1:1 con hash para doble factor de autenticación (2FA).
- `horarios_tutor`: rangos de atención semanal por tutor.
- `sesiones`: reservaciones de tutoría con estados de ciclo de vida.
- `planes_estudio`: plan académico estructurado asociado a una sesión atendida.
- `recursos_recomendados`: catálogo dinámico de material de estudio vinculado a un plan.
- `calificaciones_sesion`: valoración de 0 a 5 estrellas emitida por el estudiante hacia el tutor.
- `reportes_tutores`: denuncias disciplinarias de estudiantes contra tutores por conducta o desempeño.
- `calificaciones_estudiante`: evaluación de 0 a 5 estrellas emitida por el tutor hacia el estudiante.
- `reportes_estudiantes`: reportes disciplinarios emitidos por tutores contra estudiantes.

Los datos semilla iniciales se provisionan automáticamente al crear el volumen mediante `backend/database/schema.sql` y `backend/database/seed.sql`.

### Diccionario de Datos

A continuación se resume el catálogo de las 11 entidades que componen la base de datos relacional de EduConnect:

| # | Tabla | Propósito en el Sistema | Clave Primaria (PK) | Claves Foráneas (FK) | Restricciones Principales (`CHECK` / `UNIQUE`) |
| :-: | :--- | :--- | :--- | :--- | :--- |
| **1** | `usuarios` | Entidad base de usuarios (Estudiantes, Tutores y Administradores), credenciales y validaciones. | `id` (SERIAL) | — | `carnet_id` UNIQUE, `correo` UNIQUE.<br>`chk_usuarios_rol` (`estudiante`, `tutor`, `administrador`).<br>`chk_usuarios_estado_aprobacion` (`pendiente`, `aprobado`, `rechazado`, `inactivo`). |
| **2** | `tutores` | Perfil profesional y de acreditación académica de tutores (relación 1:1 con `usuarios`). | `id` (SERIAL) | `usuario_id` $\rightarrow$ `usuarios(id)` ON DELETE CASCADE | `numero_identificacion_tutor` UNIQUE.<br>`usuario_id` UNIQUE (garantiza relación 1:1). |
| **3** | `administradores` | Extensión de seguridad para credenciales del segundo factor de autenticación 2FA. | `id` (SERIAL) | `usuario_id` $\rightarrow$ `usuarios(id)` ON DELETE CASCADE | `usuario_id` UNIQUE (garantiza relación 1:1). |
| **4** | `horarios_tutor` | Franjas horarias semanales de disponibilidad de atención registradas por cada tutor. | `id` (SERIAL) | `tutor_id` $\rightarrow$ `tutores(id)` ON DELETE CASCADE | `chk_horarios_dia_semana` (lunes a domingo).<br>`chk_horarios_rango` (`hora_fin > hora_inicio`). |
| **5** | `sesiones` | Reservaciones de tutoría entre estudiantes y tutores, con control de ciclo de vida. | `id` (SERIAL) | `estudiante_id` $\rightarrow$ `usuarios(id)`<br>`tutor_id` $\rightarrow$ `tutores(id)` | `chk_sesiones_estado` (`pendiente`, `atendida`, `cancelada_estudiante`, `cancelada_tutor`). |
| **6** | `planes_estudio` | Plan pedagógico formal y dificultades detectadas generado al atender una sesión (1:1 con `sesiones`). | `id` (SERIAL) | `sesion_id` $\rightarrow$ `sesiones(id)` ON DELETE CASCADE | `sesion_id` UNIQUE (un solo plan por sesión). |
| **7** | `recursos_recomendados` | Catálogo de materiales didácticos de refuerzo recomendados dentro de un plan de estudio. | `id` (SERIAL) | `plan_estudio_id` $\rightarrow$ `planes_estudio(id)` ON DELETE CASCADE | `chk_recursos_tipo` (`Texto`, `Video`, `PDF`, `Enlace`). |
| **8** | `calificaciones_sesion` | Evaluación en estrellas y retroalimentación emitida por el estudiante hacia el tutor. | `id` (SERIAL) | `sesion_id` $\rightarrow$ `sesiones(id)` ON DELETE CASCADE | `sesion_id` UNIQUE (una calificación por sesión).<br>`chk_calificaciones_estrellas` (`estrellas BETWEEN 0 AND 5`). |
| **9** | `reportes_tutores` | Denuncias formales emitidas por estudiantes contra tutores por faltas éticas o negligencia. | `id` (SERIAL) | `sesion_id` $\rightarrow$ `sesiones(id)`<br>`estudiante_id` $\rightarrow$ `usuarios(id)`<br>`tutor_id` $\rightarrow$ `tutores(id)`<br>`administrador_id` $\rightarrow$ `usuarios(id)` | `sesion_id` UNIQUE.<br>`chk_reportes_categoria` (5 tipificaciones éticas/académicas).<br>`chk_reportes_estado` (`pendiente`, `en_revision`, `resuelto`, `desestimado`). |
| **10** | `calificaciones_estudiante` | Evaluación en estrellas y retroalimentación emitida por el tutor hacia el estudiante. | `id` (SERIAL) | `sesion_id` $\rightarrow$ `sesiones(id)`<br>`estudiante_id` $\rightarrow$ `usuarios(id)`<br>`tutor_id` $\rightarrow$ `tutores(id)` | `sesion_id` UNIQUE (una calificación por sesión).<br>`chk_calificaciones_estudiante_estrellas` (`estrellas BETWEEN 0 AND 5`). |
| **11** | `reportes_estudiantes` | Denuncias formales emitidas por tutores contra estudiantes por faltas a la disciplina. | `id` (SERIAL) | `sesion_id` $\rightarrow$ `sesiones(id)`<br>`estudiante_id` $\rightarrow$ `usuarios(id)`<br>`tutor_id` $\rightarrow$ `tutores(id)`<br>`administrador_id` $\rightarrow$ `usuarios(id)` | `sesion_id` UNIQUE.<br>`chk_reportes_estudiantes_categoria` (4 tipificaciones de conducta).<br>`chk_reportes_estudiantes_estado` (`pendiente`, `en_revision`, `resuelto`, `desestimado`). |

#### Índices de Rendimiento Creados en Fase 2
Para optimizar los tiempos de respuesta en consultas frecuentes y reportes analíticos, se indexaron los campos clave:
- Índices de rol y aprobación: `idx_usuarios_rol`, `idx_usuarios_estado_aprobacion`, `idx_usuarios_token`.
- Índices de búsqueda de sesiones: `idx_sesiones_estudiante`, `idx_sesiones_tutor`, `idx_sesiones_estado`.
- Índices de planes y recursos: `idx_recursos_plan_estudio`.
- Índices de auditoría y reportes disciplinarios: `idx_reportes_tutores_sesion`, `idx_reportes_tutores_tutor`, `idx_reportes_tutores_estado`, `idx_reportes_estudiantes_sesion`, `idx_reportes_estudiantes_tutor`, `idx_reportes_estudiantes_estado`.

### Comprobación de salud (Health Check)

El backend implementa un endpoint de diagnóstico utilizado por el pipeline de CI/CD y monitoreo:
```bash
curl -s http://localhost:4000/api/health
# Respuesta esperada: {"status":"ok","message":"EduConnect Backend Running"}
```

### Inspección de correos transaccionales

Todo correo generado (tokens de primer acceso, bienvenida, rechazos, bajas, cancelaciones de tutoría) es interceptado por Mailhog:
```
http://localhost:8025
```

### Detención y limpieza de servicios

```bash
docker compose down        # Detiene los contenedores preservando datos
docker compose down -v     # Detiene los contenedores y elimina volúmenes (reset completo)
```

---

## 3. Arquitectura del sistema

La solución implementa una arquitectura orientada a servicios y capas desacopladas, complementada en la **Fase 2** con canales de verificación criptográfica, motores de exportación documental, suite de pruebas automatizadas E2E y pipeline de CI/CD.

```
@startuml Arquitectura_EduConnect_Fase2
skinparam componentStyle rectangle

package "Infraestructura CI/CD (GitHub Actions)" {
  [Pipeline Build-Test-Deploy] as CICD
  [Runner de Verificación /health] as RUNNER
}

package "Entorno Orquestado (Docker Compose)" {
  [Frontend (React + Vite + Tailwind)] as FE
  [Backend (Node.js + Express)] as BE
  [Mailhog (Servidor SMTP Local)] as MAIL
  database "PostgreSQL 15" as DB
  folder "Volumen /uploads" as UPLOADS
}

package "Calidad de Software" {
  [Cypress (Pruebas E2E)] as E2E
  [Jest (110 Tests Unitarios)] as JEST
}

actor "Estudiante / Tutor / Admin" as User

User --> FE : HTTP / SPA (Puerto 5173)
FE --> BE : REST API / JWT (Puerto 4000)
BE --> DB : Conexión SQL (Puerto 5432)
BE --> MAIL : SMTP (Puerto 1025)
BE --> UPLOADS : Almacenamiento Fotos, PDFs y 2FA
FE ..> UPLOADS : Visor PDF y Fotos Estáticas (/uploads)

E2E --> FE : Automatización de Navegador
JEST --> BE : Pruebas en Capa de Servicios y Utils

CICD --> JEST : npm test
CICD --> RUNNER : docker compose up & curl /api/health
@enduml
```
![Diagrama de Arquitectura](img/1.png)

### Capas del Backend
1. **Rutas (`src/routes/`)**: Definición declarativa de endpoints REST y aplicación de middlewares de autenticación, autorización por rol y carga de archivos.
2. **Controladores (`src/controllers/`)**: Manejo del ciclo solicitud-respuesta HTTP, validación estructural de payloads y mapeo de códigos de estado HTTP.
3. **Servicios (`src/services/`)**: Implementación estricta de reglas de negocio, transaccionalidad (`BEGIN`, `COMMIT`, `ROLLBACK`), consultas de agregación y cómputo de métricas.
4. **Middlewares (`src/middlewares/`)**: Verificación de tokens JWT, control de roles (`admin`, `tutor`, `estudiante`) y filtros de subida con Multer.
5. **Utilidades y Motores de Exportación (`src/utils/`)**: Hashing con bcrypt, detección geométrica/temporal de solapamientos horarios, plantillas HTML de correo, exportación a Excel (`exceljs`) y exportación a PDF (`pdfkit`).

---

## 4. Autenticación, Registro y Seguridad

### 4.1. Registro con Carga de Documentos PDF 

El proceso de registro fue extendido en la Fase 2 para requerir validación documental académica obligatoria:

- **Estudiante**: Datos personales, carnet único, correo institucional, teléfono, contraseña, fotografía (opcional) y **Carnet de Estudiante en formato PDF (obligatorio)**.
- **Tutor**: Datos personales, identificación profesional, especialidad, dirección de atención, universidad de egreso, año de inicio, fotografía (obligatoria) y **Curriculum Vitae (CV) en formato PDF (obligatorio)**.

#### Middleware de Carga y Validación (`upload.middleware.js`)
La recepción de archivos multipart se gestiona con Multer bajo estrictas restricciones de seguridad:
- Se valida el tipo MIME: `application/pdf` para documentos y `image/*` para fotos.
- Límite máximo de tamaño: 5 MB por archivo.
- Los archivos se almacenan en disco con nombres únicos con marca de tiempo para evitar colisiones: `archivo_pdf-<timestamp>-<hash>.pdf`.
- La ruta relativa se persiste en la columna `documento_pdf_url` de la tabla `usuarios`.

### 4.2. Generación y Envío de Token de Verificación 

Para garantizar la identidad del usuario y evitar accesos no autorizados:
1. Al registrarse o ser aprobado por el administrador, se invoca `solicitarTokenVerificacion()`.
2. Se genera un token criptográfico numérico/alfanumérico aleatorio.
3. Se calcula su vigencia temporal y se persiste en `usuarios.token_recuperacion` y `usuarios.token_expiracion` (validez estándar de 24 horas).
4. Se despacha un correo electrónico utilizando la plantilla corporativa `backend/src/utils/templates/token-email.html`, la cual incluye el logotipo oficial de EduConnect incrustado mediante Content-ID (`cid:logo`) y estilos profesionales responsivos.

### 4.3. Primer Inicio de Sesión Condicional 

El flujo de inicio de sesión evalúa dinámicamente si el usuario requiere validar su token de bienvenida:
- Si el usuario cuenta con `token_recuperacion` activo, la interfaz de login despliega condicionalmente el campo **"Token de Verificación"**.
- El endpoint `POST /api/auth/login` valida simultáneamente:
  1. Coincidencia de correo y contraseña hasheada (bcrypt).
  2. Estado de aprobación `aprobado`.
  3. Coincidencia exacta del token provisto contra `token_recuperacion`.
  4. Vigencia del token (`token_expiracion > NOW()`).
- Al autenticarse exitosamente por primera vez, el backend limpia los campos de token (`token_recuperacion = NULL`, `token_expiracion = NULL`), permitiendo que los inicios de sesión subsecuentes soliciten únicamente correo y contraseña.

### 4.4. Esquema de Contraseñas y Token JWT

- **Cifrado de contraseñas**: Algoritmo `bcrypt` con factor de costo 10 (salt integrado). Ninguna credencial se procesa ni almacena en texto plano.
- **Tokens de sesión**: JSON Web Tokens (JWT) firmados con clave secreta (`JWT_SECRET`), vigentes por 8 horas, conteniendo en el payload: `id`, `rol`, `correo`, `nombre` y `estado_aprobacion`.

### 4.5. Autenticación de Administrador en Dos Pasos (2FA)

1. **Paso 1**: Correo y contraseña maestra del administrador. Si es válido, se expide un token temporal intermedio (expira en 10 minutos) que restringe el acceso al panel hasta superar el segundo factor.
2. **Paso 2**: El administrador carga el archivo de seguridad `auth2-ayd1.txt` mediante `POST /api/auth/login/2fa`. El contenido es verificado con `bcrypt.compare()` contra el hash almacenado en la tabla `administradores`. Al superar la prueba, se emite el token de sesión definitivo con rol `administrador`.

---

## 5. Gestión Administrativa y Visor PDF Embebido

El panel del administrador centraliza la supervisión, auditoría de usuarios y resolución de solicitudes con las siguientes capacidades extendidas:

### 5.1. Visor de PDF Embebido 
Al evaluar solicitudes pendientes de estudiantes o tutores, el administrador puede inspeccionar directamente en la interfaz web el Carnet o CV adjunto.
- Se implementó el componente visor en el frontend consumiendo la URL relativa del archivo servido por Express (`/uploads/profiles/...`).
- Permite verificar la autenticidad académica sin necesidad de descargar manualmente los documentos al equipo local.

### 5.2. Búsqueda Avanzada y Edición de Perfiles 
- Endpoint `GET /api/admin/usuarios`: Soporta filtrado por texto libre (`search`), rol y estado de aprobación con paginación.
- Endpoint `GET /api/admin/usuarios/:id`: Retorna la ficha técnica consolidada del usuario, incluyendo historial de sesiones, calificaciones promedio y denuncias registradas.
- Endpoint `PATCH /api/admin/usuarios/:id`: Permite la modificación administrativa de datos personales respetando la inmutabilidad de llaves naturales como el correo institucional.

### 5.3. Catálogo de Endpoints de Gestión Administrativa

| Método | Endpoint | Descripción | Transición de Estado |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/admin/usuarios` | Búsqueda y listado paginado de usuarios con filtros de estado y rol. | — |
| `GET` | `/api/admin/usuarios/:id` | Detalle integral del expediente del usuario. | — |
| `PATCH` | `/api/admin/usuarios/:id` | Actualización administrativa de datos del perfil. | — |
| `PATCH` | `/api/admin/usuarios/:id/aprobar` | Aprobación de la cuenta. Dispara correo con token de bienvenida. | `pendiente` → `aprobado` |
| `PATCH` | `/api/admin/usuarios/:id/rechazar` | Rechazo con justificación obligatoria (`motivo`). Dispara notificación. | `pendiente` → `rechazado` |
| `PATCH` | `/api/admin/usuarios/:id/baja` | Baja lógica por sanción o retiro. Bloquea logins inmediatos. | `aprobado` → `inactivo` |

---

## 6. Planes de Estudio Estructurados y Constancias Oficiales en PDF

Para consolidar el seguimiento académico de las tutorías, la Fase 2 introdujo el registro estructurado de intervenciones pedagógicas y la emisión de constancias formales.

### 6.1. Registro del Plan de Estudio al Atender Sesión 

Cuando un tutor concluye una tutoría mediante `PATCH /api/tutor/sesiones/:id/atender`, el sistema exige completar un formulario estructurado que incluye:
- **Dificultades detectadas**: Diagnóstico cualitativo de las debilidades observadas en el estudiante.
- **Recursos recomendados**: Arreglo dinámico de elementos didácticos, donde cada recurso contiene `nombre`, `tipo` (`Texto`, `Video`, `PDF`, `Enlace`) y `descripcion`.

**Manejo Transaccional en Base de Datos:**
El servicio `plan.estudio.service.js` ejecuta una transacción atómica:
1. `BEGIN`: Inicia la transacción.
2. Actualiza la sesión: `estado = 'atendida'`.
3. Inserta el encabezado en `planes_estudio (sesion_id, dificultades)`.
4. Inserta iterativamente cada recurso en `recursos_recomendados (plan_estudio_id, nombre, tipo, descripcion)`.
5. `COMMIT`: Si cualquier inserción falla, se ejecuta `ROLLBACK`, garantizando integridad referencial.

### 6.2. Visualización y Consulta del Plan de Estudio 
- `GET /api/student/sesiones/:sesion_id/plan-estudio`: Devuelve el plan detallado y recursos para una sesión atendida.
- `GET /api/student/planes-estudio`: Listado cronológico de todos los planes asignados al estudiante.
- `GET /api/student/plan-estudio/ultimo`: Acceso directo al último plan de estudio recibido.

### 6.3. Motor de Generación de Constancias en PDF 
El endpoint `GET /api/student/sesiones/:sesion_id/plan-estudio.pdf` genera al vuelo una constancia académica oficial utilizando la librería `pdfkit` (`planEstudioExport.js`):
- Encabezado formal con membrete institucional de EduConnect.
- Identificadores de sesión, fecha de atención, materia, nombre del tutor y del estudiante.
- Sección de dificultades pedagógicas identificadas.
- Tabla formateada con el desglose de recursos recomendados (Tipo, Nombre y Descripción).
- Espacio de validación y firma del tutor responsable.
- Salida en stream con cabeceras `Content-Type: application/pdf` y `Content-Disposition: inline; filename=plan-estudio-sesion-<id>.pdf`.

---

## 7. Sistema Bidireccional de Calificaciones

La Fase 2 implementa un modelo simétrico de retroalimentación en estrella (escala 0 a 5) y comentarios cualitativos, restringido estrictamente a tutorías atendidas.

### 7.1. Calificación del Estudiante al Tutor 
- **Endpoint**: `POST /api/student/sesiones/:sesion_id/calificar`.
- **Tabla**: `calificaciones_sesion`.
- **Reglas de negocio**:
  - La sesión debe tener estado `atendida`.
  - El usuario autenticado debe ser el estudiante propietario de la sesión.
  - Relación 1:1 estricta: sólo se permite una calificación por sesión (reintento responde `409 Conflict`).
  - La puntuación debe estar comprendida entre 0 y 5.
- **Impacto**: Actualiza automáticamente el promedio global y número de valoraciones visibles en el catálogo de tutores.

### 7.2. Calificación del Tutor al Estudiante 
- **Endpoint**: `POST /api/tutor/sesiones/:id/calificar-estudiante`.
- **Tabla**: `calificaciones_estudiante`.
- **Reglas de negocio**:
  - Habilitada tras completar la atención y registro del plan de estudio.
  - Permite evaluar la receptividad, puntualidad y compromiso del estudiante.
  - Relación 1:1 asegurada por restricción UNIQUE sobre `sesion_id`.

### 7.3. Métricas y Estadísticas Globales del Tutor 
- Endpoint `GET /api/tutor/estadisticas`: Calcula mediante funciones agregadas SQL (`AVG`, `COUNT`) el total de sesiones impartidas, tasa de asistencia, calificación promedio recibida y desglose de valoraciones.

---

## 8. Sistema Bidireccional de Denuncias y Régimen Disciplinario

Para resguardar la seguridad y el código de conducta institucional, se incorporó un módulo formal de denuncias con intervención administrativa.

### 8.1. Denuncias de Estudiantes hacia Tutores
- **Endpoint**: `POST /api/student/sesiones/:sesion_id/reportar`.
- **Tabla**: `reportes_tutores`.
- **Categorías permitidas**:
  1. *Ética y profesionalismo*
  2. *Negligencia académica*
  3. *Abuso y conducta inapropiada*
  4. *Falsificación de información*
  5. *Incumplimiento de horario o asistencia*
- **Validaciones**: Mínimo 15 caracteres en la descripción del motivo y exclusividad de sesiones en estado `atendida`.

### 8.2. Denuncias de Tutores hacia Estudiantes 
- **Endpoint**: `POST /api/tutor/sesiones/:id/reportar-estudiante`.
- **Tabla**: `reportes_estudiantes`.
- **Categorías tipificadas**:
  1. *Conducta inapropiada*
  2. *Falsificación de documentos*
  3. *Agresión verbal o física*
  4. *Robo o daño a las instalaciones*
- **Validaciones**: Justificación obligatoria y comprobación de que el estudiante participó en la sesión reportada.

### 8.3. Resolución Administrativa y Sanción de Baja 
Las denuncias ingresan a la bandeja administrativa con estado `pendiente`:
- El administrador puede revisar el caso y dictar resolución (`resuelto` o `desestimado`) registrando `resolucion_admin` y `accion_tomada`.
- En casos graves, el administrador puede aplicar la **baja definitiva del usuario**:
  - Se actualiza el estado de la cuenta a `inactivo`.
  - Se cancelan preventivamente todas las sesiones futuras programadas.
  - Se despacha una notificación por correo electrónico explicando la causa de la sanción disciplinaria.

---

## 9. Horarios de Tutor y Programación de Sesiones

Se mantiene el algoritmo determinístico anti-traslape desarrollado para la plataforma:

### Algoritmo de Detección de Traslapes 
Función matemática pura e inmutable que verifica si dos rangos `[inicioA, finA)` e `[inicioB, finB)` se intersecan:
$$\text{traslape} = \max(\text{inicioA}, \text{inicioB}) < \min(\text{finA}, \text{finB})$$
Los rangos contiguos (ej. 08:00–09:00 y 09:00–10:00) **no** generan conflicto.

### Cuatro Validaciones Secuenciales en Reserva de Sesión:
1. **Día hábil**: La fecha solicitada coincide con un día de atención registrado por el tutor.
2. **Rango del tutor**: El horario seleccionado está dentro del intervalo de servicio del tutor y no choca con otras tutorías del tutor ese día.
3. **No duplicidad**: El estudiante no posee ya una sesión activa (`pendiente` o `atendida`) con el mismo tutor en esa materia.
4. **Disponibilidad del estudiante**: El estudiante no tiene otra tutoría agendada en ese mismo intervalo horario.

---

## 10. Sistema de Notificaciones por Correo Electrónico

El servicio de correo electrónico (`backend/src/services/email.service.js`) utiliza Nodemailer configurado con timeouts estrictos para prevenir bloqueos de peticiones HTTP:

```javascript
// Principio de diseño: Operación transaccional primero, correo en segundo plano
// El fallo del servidor SMTP nunca aborta los cambios confirmados en base de datos.
```

### Matriz de Eventos y Notificaciones

| Evento | Disparador | Destinatario | Contenido / Plantilla |
| :--- | :--- | :--- | :--- |
| **Solicitud de registro** | `POST /api/auth/register/*` | Solicitante | Acuse de recibo y aviso de estado pendiente. |
| **Token de primer acceso** | Aprobación / Solicitud | Usuario | Plantilla HTML con logo corporativo (`cid:logo`) y token numérico. |
| **Cuenta aprobada** | Admin aprueba solicitud | Usuario | Bienvenida formal y enlace al portal. |
| **Cuenta rechazada** | Admin rechaza solicitud | Usuario | Notificación institucional con el motivo documentado. |
| **Baja / Sanción** | Admin da de baja | Usuario | Notificación de revocación de acceso por resolución administrativa. |
| **Cancelación de tutoría** | Tutor cancela sesión | Estudiante | Detalle de materia, fecha, hora, motivo y disculpas. |

---

## 11. Reportes Analíticos Avanzados del Administrador

Bajo la ruta `/api/admin/reportes` (con autenticación JWT y rol administrador), se integraron los reportes de Fase 1 y los nuevos endpoints analíticos del Sprint 2:

### Endpoints Analíticos

| Método | Ruta | Descripción |
| :--- | :--- | :--- |
| `GET` | `/dashboard` | Indicadores clave: total estudiantes, tutores activos y sesiones del mes. |
| `GET` | `/tutores-mas-atienden` | Ranking de tutores ordenados por cantidad de estudiantes distintos atendidos. |
| `GET` | `/materias-demanda` | Distribución porcentual y volumétrica de demanda por materia. |
| `GET` | `/rendimiento-tutores` | Ratio de cumplimiento: sesiones atendidas vs canceladas por tutor. |
| `GET` | `/estudiantes` | Reporte consolidado de estudiantes con filtros, historial y paginación. |
| `GET` | `/estudiantes-detalle` | Reporte ampliado de desempeño de tutores. |
| `GET` | `/eficiencia-tutorias` | Tasa de conversión de sesiones programadas a completadas exitosamente. |
| `GET` | `/analisis-registros` | Embudo de registro: solicitudes recibidas, aprobadas, rechazadas e inactivas. |
| `GET` | `/export.xlsx` | Exportación en hoja de cálculo Excel (`exceljs`) filtrada por rango `?desde=&hasta=`. |
| `GET` | `/export.pdf` | Exportación en documento PDF formal (`pdfkit`) con listado tabular de sesiones. |

---

## 12. Frontend: Arquitectura y Componentes

La interfaz web en React + TypeScript adopta la metodología **Feature-Sliced Design (FSD)**:

```
frontend/src/
├── app/               # Inicialización de la aplicación, Router y Redux Store
├── entities/          # Slices de estado global (sesión, credenciales)
├── features/          # Módulos de funcionalidad de negocio:
│   ├── auth/          # Formularios de login (1FA, 2FA, token) y registros con PDF
│   ├── student/       # Reserva, historial, calificaciones, reportes y planes de estudio
│   └── tutor/         # Gestión de horarios, atención con plan estructurado y reportes
├── pages/             # Vistas principales compuestas:
│   ├── admin-home/    # Gestión de usuarios, visor PDF y pestañas analíticas avanzadas
│   ├── student-home/  # Portal del estudiante
│   ├── tutor-home/    # Portal del tutor
│   ├── login/         # Página de login
│   └── register/      # Páginas de registro estudiante/tutor
├── shared/            # Clientes HTTP (Axios interceptors), utilidades JWT y UI base:
│   └── ui/            # Button, Input, Select, PasswordInput, StarRating, PdfUpload
└── widgets/           # Componentes complejos transversales (Navbar institucional)
```

### Componentes Clave Añadidos en Fase 2:
- `PdfUpload.tsx`: Componente reusable con drag-and-drop y validación en cliente para archivos PDF.
- `StarRating.tsx`: Selector interactivo de valoración por estrellas para estudiantes y tutores.
- `ModalCalificarSesion.tsx` y `ModalCalificarEstudiante.tsx`: Diálogos modales con rating y comentarios.
- `ModalReportarTutor.tsx` y `ModalReportarEstudiante.tsx`: Formularios tipificados para captura de denuncias disciplinarias.
- `StudentStudyPlan.tsx`: Visualizador interactivo del plan pedagógico y disparador de constancia PDF.
- `AdminReportsStudents.tsx`, `AdminReportsTutors.tsx`, `AdminReportsEfficiency.tsx`, `AdminReportsRegistration.tsx`: Vistas analíticas con gráficos y tablas de embudo.
- Visor PDF embebido en `AdminUsersManager.tsx` para verificación de expedientes académicos.

---

## 13. Principios Heurísticos de Nielsen Aplicados

| Heurística | Implementación Técnica en EduConnect Fase 2 |
| :--- | :--- |
| **1. Visibilidad del estado del sistema** | Spinners de carga en envíos asíncronos, indicadores visuales de estado de aprobación (`pendiente`, `aprobado`, `rechazado`), indicador de generación de constancia PDF y toasts informativos. |
| **2. Coincidencia entre sistema y mundo real** | Metáfora de estrellas para valoraciones, iconografía estándar (birrete, calendario, escudo disciplinario) y redacción académica natural. |
| **3. Control y libertad del usuario** | Diálogos modales de confirmación con opción de escape/cancelar en acciones destructivas (baja de usuarios, cancelación de citas o descarte de reportes). |
| **4. Consistencia y estándares** | Patrón unificado de navegación por pestañas en paneles de Estudiante, Tutor y Administrador; convención de colores semánticos (azul primario, verde éxito, ámbar advertencia, rojo sanción). |
| **5. Prevención de errores** | Validación estricta de tipo MIME `application/pdf` antes de enviar formularios, bloqueo de solapamientos horarios en tiempo real y confirmación con motivo obligatorio en rechazos. |
| **6. Reconocimiento antes que recuerdo** | Despliegue guiado de categorías predeterminadas en reportes disciplinarios en lugar de cuadros de texto vacíos; selector visual de estrellas con texto de apoyo. |
| **7. Flexibilidad y eficiencia de uso** | Visor de PDF embebido directamente en la ficha del administrador para auditar carnets sin salir del navegador ni descargar archivos externos. |
| **8. Diseño estético y minimalista** | Jerarquía visual clara con Tailwind CSS, tarjetas con sombras suaves, suficiente espacio en blanco y tablas con paginación limpia. |

---

## 14. Pruebas Automatizadas

El aseguramiento de la calidad de EduConnect integra pruebas unitarias en backend y pruebas End-to-End (E2E) en frontend.

### 14.1. Pruebas Unitarias con Jest (Backend)

La suite de backend está compuesta por **10 suites de prueba y 110 casos unitarios**, todos en estado aprobado.

#### Estrategia de Aislamiento
Las pruebas no dependen de bases de datos reales ni de servicios externos. Se implementan mocks exhaustivos:
```javascript
jest.mock('../src/config/db');                             // Mock completo de pg Pool
jest.mock('../src/services/notificacionesCuenta.service'); // Mock del despachador de correo
```

#### Cobertura de Suites Unitarias

| Archivo de Prueba | Módulo / Servicio Evaluado | Casos Cubiertos |
| :--- | :--- | :--- |
| `tests/calificacion.service.test.js` | Calificación de tutores por estudiantes | 9 casos: estado atendida, rango 0-5, sesión ajena, duplicados y éxito. |
| `tests/calificacionEstudiante.service.test.js` | Calificación de estudiantes por tutores | 8 casos: verificación de rol, validación de rango y persistencia 1:1. |
| `tests/plan.estudio.service.test.js` | Creación y consulta de planes de estudio | 9 casos: atomicidad transaccional, múltiples recursos y constancias. |
| `tests/reporteTutor.service.test.js` | Reportes disciplinarios contra tutores | 15 casos: categorías válidas, longitud de texto, unicidad y resolución admin. |
| `tests/reporteEstudiante.service.test.js` | Reportes disciplinarios contra estudiantes | 9 casos: categorías válidas, permisos y registro en base de datos. |
| `tests/overlap.helpers.test.js` | Función pura `haySolapamiento()` | 10 casos: traslape total, parcial, bordes contiguos y casos límite. |
| `tests/student.session.service.test.js` | Reglas de reserva de tutorías | 6 casos: 4 validaciones anti-traslape y manejo de cancelaciones. |
| `tests/tutor.schedule.service.test.js` | Configuración de horarios de tutor | 8 casos: validación de días, formato HH:MM y detección de conflictos. |
| `src/tests/admin.service.test.js` | Búsqueda, detalle y edición de usuarios | 10 casos: filtros por estado, búsqueda de texto y actualización de perfil. |
| `src/tests/reportes.service.test.js` | Consultas analíticas y métricas avanzadas | 26 casos: agregaciones SQL, embudos, conversión y métricas de tutoría. |

#### Ejecución de Pruebas Unitarias:
```bash
cd backend
npm test                    # Ejecuta las 10 suites completas (110 tests)
npm test -- --coverage      # Genera reporte de cobertura de código
```

---

### 14.2. Pruebas End-to-End (E2E) con Cypress 

Se implementaron suites E2E sobre Cypress 13 para validar flujos de negocio completos en un navegador real:

| Suite E2E | Archivo (`frontend/cypress/e2e/`) | Tipo | Flujo Validado |
| :--- | :--- | :--- | :--- |
| **01** | `01-login-elementos.cy.ts` | Smoke | Carga correcta de la página, renderizado de branding, inputs y botones. |
| **02** | `02-autenticacion.cy.ts` | Autenticación | Flujo de login para Estudiante, Tutor y Administrador (2FA) y control de errores. |
| **03** | `03-historial-sesiones.cy.ts` | Negocio | Consulta de historial de tutorías del estudiante y emisión de calificación en estrellas. |
| **04** | `04-tutor-sesiones.cy.ts` | Negocio | Atención de sesión con registro de plan de estudio, evaluación y reporte disciplinario. |
| **05** | `05-admin-gestion.cy.ts` | Gestión | Revisión de solicitudes, aprobación, rechazo con justificación y baja de cuentas. |

#### Ejecución de Pruebas E2E:
```bash
cd frontend
# Modo interactivo con interfaz gráfica:
npm run cypress:open

# Modo headless para integración continua:
npx cypress run
```

---

## 15. Pipeline de CI/CD en GitHub Actions 

El proyecto implementa un flujo automatizado de Integración y Despliegue Continuo definido en `.github/workflows/backend-ci-cd.yml`, activado ante cada `push` a la rama principal `main`:

```
+-------------------------------------------------------------+
|                      GITHUB ACTIONS                         |
+-------------------------------------------------------------+
|                                                             |
|   1. ETAPA BUILD                                            |
|      - Checkout v4 & Docker Buildx                          |
|      - Construcción de imagen educonnect-backend            |
|      - Caché inteligente GHA (GitHub Actions Cache)         |
|                     |                                       |
|                     v                                       |
|   2. ETAPA TEST (Unitarias Jest)                            |
|      - Node.js 18 & npm ci                                  |
|      - Ejecución de 110 pruebas unitarias (--ci)             |
|      - Si falla algún test -> SE ABORTA EL DESPLIEGUE       |
|                     |                                       |
|                     v                                       |
|   2b. ETAPA E2E (Opcional / Cypress)                        |
|      - Condicional: vars.RUN_E2E == 'true'                  |
|      - Docker compose up & ejecución headless de Cypress    |
|                     |                                       |
|                     v                                       |
|   3. ETAPA DEPLOY                                           |
|      - Aprovisionamiento de postgres, mailhog y backend     |
|      - Inyección de secrets (DB_PASSWORD, JWT_SECRET)       |
|      - Bucle de sondeo (Polling curl a /api/health)         |
|      - Verificación de código HTTP 200 de confirmación      |
|                                                             |
+-------------------------------------------------------------+
```

### Características del Pipeline:
- **Seguridad**: Los secretos críticos (`DB_PASSWORD`, `JWT_SECRET`) se gestionan mediante GitHub Encrypted Secrets, sin exponerse en logs.
- **Tolerancia a fallos**: La etapa de despliegue sondea cíclicamente durante 60 segundos hasta que el backend responde exitosamente en `/api/health`.
- **Bloqueo preventivo**: Cualquier fallo en compilación o en las 110 pruebas unitarias previene de manera absoluta el despliegue del software.

---

## 16. Decisiones Técnicas

| Decisión Técnica | Justificación de Ingeniería |
| :--- | :--- |
| **PostgreSQL 15 con 11 tablas normalizadas** | El modelo relacional garantiza integridad referencial estricta mediante claves foráneas y restricciones `CHECK` en roles, estados, categorías disciplinarias y rangos de calificación. |
| **Validación de tipo MIME real para PDFs en Multer** | La comprobación de `application/pdf` en backend evita la carga de ejecutables maliciosos camuflados con extensión `.pdf`. |
| **Token temporal con expiración para primer login** | Asegura que la dirección de correo proporcionada esté activa y bajo control del usuario antes de habilitar el acceso regular al sistema. |
| **Motor de generación PDF al vuelo con PDFKit** | Permite construir constancias académicas institucionales de forma dinámica y vectorizada sin requerir almacenamiento permanente de archivos PDF en disco para cada plan de estudio. |
| **Esquema simétrico de evaluación y denuncias** | Brinda equidad institucional al otorgar tanto al estudiante como al tutor herramientas formales para calificar la interacción y denunciar faltas disciplinarias. |
| **Baja lógica (Soft Delete) generalizada** | Los usuarios y sesiones nunca se eliminan físicamente; su estado transiciona a `inactivo` o `cancelado`, preservando auditoría histórica, métricas y consistencia referencial. |
| **Pruebas unitarias aisladas sin base de datos** | La arquitectura basada en servicios y repositorios mockeados permite correr 110 pruebas en menos de 5 segundos dentro del runner de CI/CD sin requerir servicios externos. |
| **Verificación de despliegue mediante `/api/health`** | Elimina la incertidumbre en el pipeline de despliegue continuo, validando que el servidor Express esté activo y escuchando peticiones en el puerto asignado. |

---

## 17. Estructura del Repositorio (Fase 2)

```
AYD1_2S_G5/
├── .github/
│   └── workflows/
│       └── backend-ci-cd.yml          # Pipeline de GitHub Actions (Build-Test-Deploy)
├── Fase2/
│   ├── backend/
│   │   ├── database/
│   │   │   ├── schema.sql             # Esquema DDL con 11 tablas e índices
│   │   │   └── seed.sql               # Datos iniciales para pruebas y desarrollo
│   │   ├── src/
│   │   │   ├── config/
│   │   │   │   ├── db.js              # Pool de conexiones a PostgreSQL
│   │   │   │   └── mailer.js          # Configuración y verificación SMTP de Nodemailer
│   │   │   ├── controllers/
│   │   │   │   ├── admin.controller.js
│   │   │   │   ├── auth.controller.js
│   │   │   │   ├── reportes.controller.js
│   │   │   │   ├── student.controller.js
│   │   │   │   ├── tutor.controller.js
│   │   │   │   └── user.controller.js
│   │   │   ├── middlewares/
│   │   │   │   ├── auth.middleware.js
│   │   │   │   ├── role.middleware.js
│   │   │   │   ├── tutor.middleware.js
│   │   │   │   └── upload.middleware.js   # Multer para fotos, PDFs y 2FA
│   │   │   ├── routes/
│   │   │   │   ├── admin.routes.js
│   │   │   │   ├── auth.routes.js
│   │   │   │   ├── dev.routes.js
│   │   │   │   ├── reportes.routes.js
│   │   │   │   ├── student.routes.js
│   │   │   │   ├── tutor.routes.js
│   │   │   │   └── user.routes.js
│   │   │   ├── services/
│   │   │   │   ├── admin.service.js
│   │   │   │   ├── auth.service.js
│   │   │   │   ├── calificacion.service.js
│   │   │   │   ├── calificacionEstudiante.service.js
│   │   │   │   ├── email.service.js
│   │   │   │   ├── notificacionesCuenta.service.js
│   │   │   │   ├── notificacionesSesion.service.js
│   │   │   │   ├── plan.estudio.service.js
│   │   │   │   ├── reporteEstudiante.service.js
│   │   │   │   ├── reporteTutor.service.js
│   │   │   │   ├── reportes.service.js
│   │   │   │   ├── student.session.service.js
│   │   │   │   └── tutor.schedule.service.js
│   │   │   ├── tests/                 # Tests unitarios admin y reportes
│   │   │   │   ├── admin.service.test.js
│   │   │   │   └── reportes.service.test.js
│   │   │   └── utils/
│   │   │       ├── hash.js
│   │   │       ├── overlap.helpers.js
│   │   │       ├── planEstudioExport.js   # Generador PDF de constancias (PDFKit)
│   │   │       ├── reportesExport.js      # Exportador Excel y PDF de sesiones
│   │   │       ├── schedule.validators.js
│   │   │       ├── templates/             # Plantillas HTML y base para correos
│   │   │       │   ├── base.template.js
│   │   │       │   ├── cuenta.templates.js
│   │   │       │   ├── sesion.templates.js
│   │   │       │   └── token-email.html   # Plantilla corporativa con logo CID
│   │   │       └── validators.js
│   │   ├── tests/                     # Suites Jest de lógica de negocio y horarios
│   │   ├── uploads/                   # auth_files (2FA), profiles (fotos y PDFs)
│   │   ├── Dockerfile
│   │   ├── index.js                   # Entrypoint del backend y endpoint /api/health
│   │   └── package.json
│   ├── frontend/
│   │   ├── cypress/                   # Suite de pruebas End-to-End con Cypress
│   │   │   ├── e2e/
│   │   │   │   ├── 01-login-elementos.cy.ts
│   │   │   │   ├── 02-autenticacion.cy.ts
│   │   │   │   ├── 03-historial-sesiones.cy.ts
│   │   │   │   ├── 04-tutor-sesiones.cy.ts
│   │   │   │   └── 05-admin-gestion.cy.ts
│   │   │   └── support/
│   │   ├── src/
│   │   │   ├── app/                   # App.tsx, StoreProvider, router
│   │   │   ├── entities/              # sessionSlice
│   │   │   ├── features/              # auth, student, tutor (modales y lógica)
│   │   │   ├── pages/                 # admin-home, login, register, student-home, tutor-home
│   │   │   ├── shared/                # base API, axios interceptors, tipos, UI reusables
│   │   │   └── widgets/               # Navbar
│   │   ├── Dockerfile
│   │   ├── index.html
│   │   ├── package.json
│   │   └── vite.config.ts
│   ├── docs/
│   │   ├── manuales/
│   │   │   ├── manualTecnico.md       # Este documento técnico actualizado a Fase 2
│   │   │   ├── manualUsuario.md       # Manual de usuario con capturas actualizadas
│   │   │   └── img/                   # Capturas de pantalla y diagramas
│   │   ├── pruebas-e2e/               # Documentación y capturas de ejecución Cypress
│   │   ├── pruebasUnitarias/          # Documentación detallada de los 110 tests Jest
│   │   └── scrumban/                  # Historias HU-001 a HU-051, Sprint Backlogs y actas
│   └── docker-compose.yml             # Orquestación de postgres, mailhog, backend y frontend
└── README.md
```