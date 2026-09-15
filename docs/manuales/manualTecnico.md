# Manual Técnico — EduConnect

---

## 1. Requisitos previos

- Docker y Docker Compose (v2) instalados.
- Git.
- Node.js 18+ (solo si se ejecuta backend/frontend fuera de Docker para debugging).

---

## 2. Instalación y arranque

```bash
# 1. Clonar el repositorio
git clone https://github.com/Kevin-alvarez1/-AYD1-Practica2S2026_A_G5.git
cd AYD1_2S_G5

# 2. Copiar las variables de entorno de ejemplo
cp backend/.env.example backend/.env

# 3. Levantar todos los servicios
docker compose up -d

# 4. Verificar que los contenedores están corriendo
docker compose ps
```

El `docker-compose.yml` orquesta 4 servicios:

| Servicio | Descripción |
| :--- | :--- |
| `postgres` | Base de datos relacional del sistema. |
| `mailhog` | Servidor SMTP local que intercepta los correos transaccionales (no se envían realmente fuera del entorno de pruebas). |
| `backend` | API REST en Node.js/Express, sobre imagen `node:18-alpine` (incluye `python3`, `make` y `g++` para compilar dependencias nativas). Incluye `healthcheck` para esperar a que PostgreSQL esté disponible antes de iniciar. |
| `frontend` | Interfaz en React + Vite, sobre imagen `node:20-alpine`, expone el puerto `5173` con el flag `--host` para accesibilidad externa desde el contenedor. |

Un volumen adicional (`./backend/uploads:/app/uploads`) persiste las fotografías de perfil y los archivos de segundo factor entre reinicios y reconstrucciones del contenedor.

### Verificar la base de datos

```bash
docker compose exec postgres psql -U educonnect_user -d educonnect_db -c "\dt"
```

Debe mostrar las tablas `usuarios`, `tutores`, `administradores`, `horarios_tutor` y `sesiones`. Los datos de prueba se cargan automáticamente la primera vez que se crea el volumen (`backend/database/schema.sql` + `backend/database/seed.sql`).

### Revisar los correos de prueba

Todo correo enviado por el sistema (aprobación, rechazo, baja, cancelación, acuse de registro) se puede consultar en la bandeja web de Mailhog:

```
http://localhost:8025
```

### Detener los servicios

```bash
docker compose down        # detiene los contenedores, conserva los datos
docker compose down -v     # detiene y borra el volumen (reinicia la BD desde cero)
```

---

## 3. Arquitectura del sistema

```
@startuml Arquitectura_EduConnect
skinparam componentStyle rectangle

package "Docker Compose" {
  [Frontend (React + Vite)] as FE
  [Backend (Node.js + Express)] as BE
  [Mailhog (SMTP local)] as MAIL
  database "PostgreSQL" as DB
}

actor "Estudiante / Tutor / Administrador" as User

User --> FE : HTTP (navegador)
FE --> BE : REST API (JWT)
BE --> DB : SQL (puerto 5432)
BE --> MAIL : SMTP (puerto 1025)

note bottom of DB
  Persistencia via volumen postgres_data
  Inicializa con schema.sql y seed.sql
end note
@enduml
```
![Imagen: Diagrama de arquitectura del sistema](img/1.png)

**Componentes:**
- **Frontend**: aplicación React + Vite con arquitectura por capas (`app`, `entities`, `features`, `pages`, `shared`, `widgets`), estado global con Redux (slice de sesión), estilos con Tailwind CSS.
- **Backend**: API REST en Node.js/Express organizada en capas (`controllers`, `services`, `routes`, `middlewares`, `utils`), con autenticación JWT y patrón *Service Layer* (separación entre HTTP y lógica de negocio).
- **PostgreSQL**: base de datos relacional, con volumen persistente.
- **Mailhog**: servidor SMTP de pruebas para todas las notificaciones transaccionales.

---

## 4. Autenticación y seguridad

### Registro

- **Estudiante**: datos personales, carnet, correo, teléfono y contraseña; fotografía opcional.
- **Tutor**: datos personales y profesionales (número de identificación, especialidad, dirección de tutoría, universidad de graduación, año de inicio), con fotografía **obligatoria**. El registro de tutor usa una transacción de base de datos (crea el usuario y luego la fila de tutor; si algo falla, se ejecuta `ROLLBACK`).

Ambos quedan con estado `pendiente` y no pueden iniciar sesión hasta ser aprobados.

### Contraseñas

- Validadas con una expresión regular: mínimo 8 caracteres, una mayúscula, una minúscula y un número.
- Almacenadas únicamente como hash **bcrypt** (costo 10) — nunca en texto plano ni con otro algoritmo.

### Inicio de sesión — Estudiante / Tutor

El backend busca el correo, compara la contraseña con bcrypt, y valida el estado de la cuenta antes de emitir el token:

| Estado de la cuenta | Resultado |
| :--- | :--- |
| `pendiente` | Acceso rechazado — requiere aprobación. |
| `rechazado` | Acceso rechazado — se informa que la solicitud fue rechazada. |
| `inactivo` | Acceso rechazado — se informa que el usuario fue dado de baja. |
| `aprobado` | Se emite un token JWT válido por 8 horas. |

### Inicio de sesión — Administrador (2FA)

1. **Primer factor**: correo y contraseña del administrador. Si son correctas, el backend **no** entrega el token definitivo — genera un token temporal de estado intermedio, válido por 10 minutos. Un middleware impide usar ese token temporal para acceder a rutas protegidas antes de completar el segundo factor.
2. **Segundo factor**: el administrador sube un archivo de texto (`auth2-ayd1.txt`) recibido vía Multer. El archivo contiene la contraseña de 2FA **en texto plano**; el backend la compara con `bcrypt.compare()` contra el hash almacenado en la tabla `administradores`. La protección real está en que el valor persistido en base de datos está hasheado, no en que el archivo viaje cifrado.

---

## 5. Gestión administrativa de usuarios

El panel de administrador permite:

| Acción | Endpoint | Cambio de estado | Correo disparado |
| :--- | :--- | :--- | :--- |
| Listar por estado | `GET /api/admin/usuarios?estado=pendiente` | — | — |
| Aprobar | `PATCH /api/admin/usuarios/:id/aprobar` | `pendiente` → `aprobado` | Bienvenida |
| Rechazar | `PATCH /api/admin/usuarios/:id/rechazar` | `pendiente` → `rechazado` | Rechazo (requiere `motivo` en el body) |
| Dar de baja | `PATCH /api/admin/usuarios/:id/baja` | `aprobado` → `inactivo` | Desactivación |

La baja es lógica (soft delete): no elimina al usuario, solo cambia su estado, preservando el historial y bloqueando automáticamente el login. El controlador valida que el usuario exista, no sea administrador, y esté actualmente `aprobado` antes de darlo de baja. Todas las rutas están protegidas por verificación de JWT + rol `administrador`.

El frontend (`AdminUsersManager.tsx`) organiza estas acciones en pestañas: solicitudes pendientes, usuarios activos, y usuarios inactivos/rechazados.

---

## 6. Horarios de tutor y programación de sesiones

### Horarios del tutor

| Método | Ruta | Descripción |
| :--- | :--- | :--- |
| `POST` | `/api/tutor/horarios` | Crea los horarios (días + rango horario único). |
| `PUT` | `/api/tutor/horarios` | Actualiza los horarios; si existen sesiones programadas fuera del nuevo rango, responde `409 Conflict` con el detalle de las sesiones en conflicto y no aplica el cambio. |
| `GET` | `/api/tutor/horarios` | Obtiene los horarios vigentes agrupados por día. |

Validaciones: formato de hora (`HH:MM`, 24h), días válidos en español, e inicio menor que fin.

### Programación de sesiones (anti-traslape)

La función pura `haySolapamiento(inicioA, finA, inicioB, finB)` determina si dos rangos horarios se cruzan (los horarios consecutivos, ej. 08:00–10:00 y 10:00–12:00, **no** se consideran traslape). Antes de crear una sesión se ejecutan 4 validaciones en orden:

1. **Día de atención**: la fecha debe caer en un día que el tutor atiende.
2. **Hora disponible**: el rango debe estar dentro del horario del tutor y sin traslape con sus sesiones activas ese día.
3. **Sin duplicado**: el estudiante no puede tener ya una sesión `pendiente` o `atendida` con ese mismo tutor.
4. **Sin traslape propio**: la nueva sesión no puede traslaparse con otra sesión ya agendada por el mismo estudiante ese día.

| Método | Ruta | Descripción |
| :--- | :--- | :--- |
| `POST` | `/api/student/sesiones` | Crea la sesión (`estado = pendiente`) si las 4 validaciones pasan; si no, responde `400` indicando cuál validación falló. |
| `DELETE` | `/api/student/sesiones/:sesion_id` | Cancela la sesión (soft delete). Body `{ "quien_cancela": "estudiante" \| "tutor", "motivo": "..." }`. Cambia el estado a `cancelada_estudiante` o `cancelada_tutor` según corresponda. |

Cuando el que cancela es el **tutor**, se dispara automáticamente el correo de notificación al estudiante (ver sección 7).

---

## 7. Sistema de notificaciones por correo

Todas las notificaciones se envían mediante Nodemailer sobre Mailhog en desarrollo. El principio de diseño aplicado en todo el módulo: **el envío de correo nunca interrumpe el flujo de negocio**. El cambio de estado en base de datos ocurre primero y se conserva aunque el correo falle; la función `enviarCorreo()` captura cualquier excepción y la respuesta HTTP siempre indica `correo_enviado: true|false`.

| Evento | Disparador | Asunto / contenido |
| :--- | :--- | :--- |
| Solicitud de registro recibida | `POST /api/auth/register/estudiante` o `/tutor` | Acuse de recibido, "solicitud pendiente de aprobación". |
| Cuenta aprobada | Admin aprueba | Correo de bienvenida. |
| Cuenta rechazada | Admin rechaza | Motivo del rechazo. |
| Cuenta dada de baja | Admin da de baja | Notificación de desactivación. |
| Sesión cancelada por el tutor | `DELETE /api/student/sesiones/:id` con `quien_cancela: "tutor"` | Materia, fecha, hora, tutor, motivo y disculpa. |

Variables de entorno relevantes:

| Variable | Desarrollo (Mailhog) | Producción |
| :--- | :--- | :--- |
| `SMTP_HOST` | `mailhog` | host del proveedor |
| `SMTP_PORT` | `1025` | `587` / `465` |
| `SMTP_SECURE` | `false` | `true` si TLS directo |
| `MAIL_FROM` | `EduConnect <no-reply@educonnect.edu>` | remitente verificado |

El transporte SMTP incluye `connectionTimeout`, `greetingTimeout` y `socketTimeout` configurados explícitamente, para evitar que una conexión SMTP que no responde cuelgue la petición HTTP de forma indefinida.

---

## 8. Reportes analíticos del Administrador

Módulo de solo lectura bajo `/api/admin/reportes`, protegido con JWT + rol administrador. Todos los endpoints de listado aceptan `?desde=&hasta=` (`YYYY-MM-DD`, opcionales; si `desde > hasta` responde `400`).

| Método | Ruta | Descripción |
| :--- | :--- | :--- |
| `GET` | `/dashboard` | Total de estudiantes, tutores aprobados y sesiones del mes (calculado con `date_trunc` para contar todas las sesiones del mes, no solo las pendientes). |
| `GET` | `/tutores-mas-atienden` | Ranking de tutores por estudiantes distintos atendidos (incluye tutores con 0). |
| `GET` | `/materias-demanda` | Demanda de sesiones por materia, con porcentaje. |
| `GET` | `/rendimiento-tutores` | Sesiones atendidas, canceladas y porcentaje de cancelación por tutor. |
| `GET` | `/export.xlsx` \| `/export.pdf` | Exporta el listado de sesiones filtrado por rango, en Excel (`exceljs`) o PDF (`pdfkit`). |

Fuera de alcance para esta fase: calificación promedio por tutor (no existe columna ni flujo de calificación en el modelo actual).

---

## 9. Frontend: arquitectura y patrones

Estructura basada en capas (estilo *Feature-Sliced Design*):

```
frontend/src/
├── app/            # Entrada de la app, router, store de Redux
├── entities/       # Modelos de dominio (ej. sessionSlice)
├── features/       # Lógica de negocio por feature (auth, student, tutor)
├── pages/          # Páginas compuestas por feature (login, register, *-home)
├── shared/         # API client, componentes UI reutilizables, utilidades (JWT)
└── widgets/        # Componentes compuestos reutilizables (Navbar)
```

**Decisiones de UI relevantes:**
- Los paneles de Estudiante y Tutor usan el mismo patrón de navegación por pestañas (Explorar/Sesiones/Perfil), lo que permitió reutilizar componentes como `StudentProfile.tsx` también en la vista de perfil del tutor, consumiendo el mismo endpoint `/api/users/profile`.
- Los filtros de búsqueda de tutores (materia, universidad, experiencia, edad, género) se evalúan en el cliente sobre el catálogo ya cargado.
- Las imágenes de perfil se sirven desde rutas relativas (`uploads/profiles/...`) para que `express.static` las resuelva correctamente sin depender de rutas absolutas del contenedor.

---

## 10. Principios heurísticos de Nielsen aplicados

| Principio | Aplicación en EduConnect |
| :--- | :--- |
| Visibilidad del estado del sistema | Spinners de carga en operaciones asíncronas y notificaciones tipo *toast* al confirmar acciones. |
| Coincidencia entre el sistema y el mundo real | Iconografía descriptiva (calendario, reloj, birrete) y lenguaje libre de tecnicismos. |
| Control y libertad del usuario | Modales de confirmación con opción de cancelar en todo flujo crítico (ej. cancelar sesión, dar de baja). |
| Consistencia y estándares | Paleta de colores unificada (acciones primarias en azul, destructivas en rojo) y diseño idéntico entre los paneles de Estudiante y Tutor. |
| Prevención de errores | El campo de correo en "Mi Perfil" se muestra bloqueado con un ícono de candado para impedir cambios que rompan la autenticación. |
| Diseño estético y minimalista | Tarjetas con sombras suaves, espacio en blanco amplio y jerarquía tipográfica clara con Tailwind CSS. |

La evidencia completa (capturas por principio) está documentada en `docs/principios-nielsen/evidencia-nielsen.md`.

---

## 11. Pruebas automatizadas

El backend incluye pruebas unitarias con Jest, con mocks de base de datos, sobre la lógica de horarios y programación de sesiones:

| Archivo de test | Casos cubiertos |
| :--- | :--- |
| `tests/tutor.schedule.service.test.js` | 8 casos: formato de hora, rango, día de semana, creación, actualización con/sin conflicto, obtención. |
| `tests/overlap.helpers.test.js` | 10 casos de `haySolapamiento()`: traslape total, parcial, consecutivo, contenido, orden inverso, límite de 1 minuto. |
| `tests/student.session.service.test.js` | 6 casos sobre las 4 validaciones de programación de sesión. |

---

## 12. Decisiones técnicas

| Decisión | Justificación |
| :--- | :--- |
| **PostgreSQL como motor de base de datos** | El dominio (usuarios, tutores, sesiones, horarios) tiene relaciones 1:1 y 1:N claras que se benefician de un modelo relacional normalizado (ver `docs/database/modelo_db.md`). |
| **Separación `usuarios` / `tutores` / `administradores`** | Evita columnas NULL cuando el rol no aplica a ciertos campos (ej. `especialidad` no existe para un Estudiante). |
| **bcrypt (costo 10) para todas las contraseñas** | Estándar de la industria, incluye salt automático y costo computacional configurable. Se descartó cualquier combinación con SHA-256. |
| **JWT con estado intermedio para el 2FA del Administrador** | Permite bloquear el acceso completo hasta completar ambos factores sin necesitar una tabla de sesiones en servidor. |
| **Docker Compose con 4 servicios (incluye Mailhog)** | Permite probar el flujo de notificaciones por correo de extremo a extremo sin depender de un proveedor SMTP real durante el desarrollo o la evaluación. |
| **Envío de correo no bloqueante** | Ninguna operación de negocio (aprobar, rechazar, cancelar) debe fallar por una falla del servicio de correo; el estado se persiste antes de intentar el envío. |
| **Función pura para detección de traslapes** | Al no depender de la base de datos ni del framework, es directamente testeable con Jest sin mocks complejos. |
| **Soft delete en usuarios y sesiones** | Preserva el historial para reportes y auditoría, en vez de eliminar físicamente los registros. |
| **Gitflow con ramas `feature/<tarea>-<carnet>`** | Trazabilidad de qué integrante trabajó qué historia, y revisión por Pull Request antes de mergear a `develop`. |
| **Documentación en Markdown + PlantUML/DBML como código** | Los diagramas versionan junto con el código y su historial es auditable en Git. |

---

## 13. Estructura del repositorio

```
AYD1_2S_G5/
├── backend/
│   ├── database/            # schema.sql, seed.sql
│   ├── Documentacion/       # Notas técnicas por servicio (correo, reportes, notificaciones)
│   ├── src/
│   │   ├── config/          # db.js, mailer.js
│   │   ├── controllers/     # admin, auth, reportes, student, tutor, user
│   │   ├── middlewares/     # auth, role, tutor, upload
│   │   ├── routes/          # admin, auth, dev, reportes, student, tutor, user
│   │   ├── services/        # email, notificaciones (cuenta/sesión), reportes, session, schedule
│   │   └── utils/           # hash, overlap.helpers, reportesExport, schedule.validators, templates, validators
│   ├── tests/                # Jest: overlap, student.session, tutor.schedule
│   ├── uploads/               # auth_files (2FA), profiles (fotos)
│   ├── Dockerfile
│   ├── index.js
│   └── package.json
├── frontend/
│   ├── src/                  # app, entities, features, pages, shared, widgets
│   ├── Dockerfile
│   └── package.json
├── docs/
│   ├── casos_uso/             # 0.1 core, 0.2 primera descomposición, 0.3 cun expandidos + textuales, core_to_req/
│   ├── database/              # modelo_db.md + img (DER, DER_UML)
│   ├── manuales/              # manualTecnico.md, manualUsuario.md
│   ├── principios-nielsen/    # evidencia-nielsen.md + assets
│   ├── requerimientos/        # RfsRequerimientosFuncionalesyRestriccion.md, EACsRequerimientos.md
│   ├── scrumban/               # historias_usuario.md, sprint_backlog.md, tablero_kanban.md, scrum_meetings.md
│   ├── evaluacion.md
│   └── HistoriasUsuario.md
├── docker-compose.yml
└── README.md
```