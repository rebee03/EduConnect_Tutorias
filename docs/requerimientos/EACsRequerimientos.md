# Escenarios de Atributos de Calidad (EAC) — EduConnect

Este documento consolida los Escenarios de Atributos de Calidad del sistema, derivados del análisis de atributos de calidad sobre los CDU expandidos (`core_to_requirements.md`, sección 8). Cada escenario sigue la plantilla completa de EAC: ID, atributo de calidad, escenario crudo, estímulo, fuente del estímulo, entorno, artefacto, respuesta esperada, medida de la respuesta y objetivo de negocio.

---

## EAC-01 — Desempeño

| Campo | Detalle |
| :--- | :--- |
| **ID** | EAC-01 |
| **Atributo de Calidad** | 02. Rendimiento (Desempeño) |
| **Escenario crudo** | Un estudiante busca y filtra tutores durante la semana de exámenes parciales, cuando muchos estudiantes usan la plataforma simultáneamente. |
| **Estímulo** | Búsqueda y filtrado de tutores. |
| **Fuente del estímulo** | Estudiante. |
| **Entorno** | Operación normal, con alta concurrencia de usuarios. |
| **Artefacto** | Módulo de búsqueda de tutores (CU2-1). |
| **Respuesta esperada** | El sistema procesa la búsqueda y muestra los resultados filtrados correctamente. |
| **Medida de la respuesta** | Tiempo de respuesta ≤ 2 segundos en el 95% de las solicitudes. |
| **Objetivo de negocio** | ON-01 — Facilitar el acceso de los estudiantes a apoyo académico personalizado, incluso en periodos de alta demanda. |
| **Preguntas abiertas** | ¿Cuántas búsquedas simultáneas se consideran pico? |
| **Problema identificado** | Saturación de consultas concurrentes a la base de datos. |

---

## EAC-02 — Disponibilidad

| Campo | Detalle |
| :--- | :--- |
| **ID** | EAC-02 |
| **Atributo de Calidad** | 03. Disponibilidad |
| **Escenario crudo** | El contenedor de PostgreSQL se reinicia inesperadamente durante el uso normal del sistema. |
| **Estímulo** | Reinicio inesperado del contenedor de base de datos. |
| **Fuente del estímulo** | Infraestructura (Docker). |
| **Entorno** | Operación normal. |
| **Artefacto** | Contenedor `postgres` y volumen `postgres_data`. |
| **Respuesta esperada** | El sistema recupera los datos desde el volumen persistente sin pérdida de información confirmada. |
| **Medida de la respuesta** | Recuperación completa en ≤ 1 minuto, sin pérdida de datos confirmados. |
| **Objetivo de negocio** | ON-05 — Entregar un sistema funcional y desplegable de forma reproducible y confiable. |
| **Preguntas abiertas** | ¿Se requiere un mecanismo de respaldo adicional al volumen Docker? |
| **Problema identificado** | Dependencia de un único contenedor de base de datos. |

---

## EAC-03 — Seguridad

| Campo | Detalle |
| :--- | :--- |
| **ID** | EAC-03 |
| **Atributo de Calidad** | 07. Seguridad |
| **Escenario crudo** | Un tercero intenta acceder al panel de administrador sin poseer el archivo de segundo factor. |
| **Estímulo** | Intento de acceso sin segundo factor válido. |
| **Fuente del estímulo** | Atacante externo o usuario no autorizado. |
| **Entorno** | Operación normal. |
| **Artefacto** | Módulo de autenticación del Administrador (CU1-3). |
| **Respuesta esperada** | El sistema deniega el acceso al panel principal. |
| **Medida de la respuesta** | 100% de los intentos sin archivo válido son rechazados. |
| **Objetivo de negocio** | ON-03 — Garantizar la integridad y confiabilidad de los usuarios y del acceso administrativo de la plataforma. |
| **Preguntas abiertas** | ¿Se debe registrar (log) cada intento fallido de 2FA? |
| **Problema identificado** | Riesgo de acceso no autorizado al panel administrativo. |

---

## EAC-04 — Usabilidad

| Campo | Detalle |
| :--- | :--- |
| **ID** | EAC-04 |
| **Atributo de Calidad** | 01. Usabilidad |
| **Escenario crudo** | Un tutor configura su horario de atención por primera vez, sin haber recibido capacitación previa. |
| **Estímulo** | Interacción inicial del tutor con el formulario de horario. |
| **Fuente del estímulo** | Tutor. |
| **Entorno** | Operación normal, primer uso. |
| **Artefacto** | Interfaz de configuración de horario (CU3-4). |
| **Respuesta esperada** | El sistema guía al tutor y valida sus selecciones sin errores confusos. |
| **Medida de la respuesta** | El tutor completa la configuración en ≤ 3 interacciones sin ayuda externa. |
| **Objetivo de negocio** | ON-02 — Permitir a los tutores gestionar de forma autónoma su disponibilidad. |
| **Preguntas abiertas** | ¿Se requiere un tutorial guiado la primera vez? |
| **Problema identificado** | Dificultad de uso para usuarios no familiarizados con el sistema. |

---

## EAC-05 — Modificabilidad

| Campo | Detalle |
| :--- | :--- |
| **ID** | EAC-05 |
| **Atributo de Calidad** | 05. Mantenibilidad (Modificabilidad) |
| **Escenario crudo** | El equipo necesita agregar un nuevo criterio de búsqueda de tutores (por ejemplo, calificación promedio). |
| **Estímulo** | Solicitud de un nuevo filtro de búsqueda. |
| **Fuente del estímulo** | Equipo de Desarrollo / Product Owner. |
| **Entorno** | Sistema en desarrollo o mantenimiento. |
| **Artefacto** | Módulo de búsqueda y esquema de base de datos (CU2-1). |
| **Respuesta esperada** | El sistema incorpora el nuevo filtro sin alterar la estructura existente. |
| **Medida de la respuesta** | El cambio se implementa agregando una columna, sin migraciones destructivas. |
| **Objetivo de negocio** | ON-01 — Facilitar el acceso de los estudiantes a apoyo académico personalizado. |
| **Preguntas abiertas** | ¿Qué otros filtros se esperan agregar a futuro? |
| **Problema identificado** | Rigidez del esquema ante nuevos criterios de búsqueda. |

---

## EAC-06 — Mantenibilidad / Testeabilidad

| Campo | Detalle |
| :--- | :--- |
| **ID** | EAC-06 |
| **Atributo de Calidad** | 05. Mantenibilidad |
| **Escenario crudo** | Un nuevo integrante del equipo clona el repositorio y necesita un entorno de prueba funcional para continuar el desarrollo. |
| **Estímulo** | Necesidad de un entorno de desarrollo reproducible. |
| **Fuente del estímulo** | Integrante del equipo de desarrollo. |
| **Entorno** | Configuración inicial del entorno. |
| **Artefacto** | `docker-compose.yml`, `schema.sql`, `seed.sql`, Manual Técnico. |
| **Respuesta esperada** | El sistema completo (incluyendo base de datos con datos de prueba) queda funcional siguiendo el Manual Técnico. |
| **Medida de la respuesta** | Entorno funcional en ≤ 5 minutos, sin configuración manual adicional. |
| **Objetivo de negocio** | ON-05 — Entregar un sistema funcional, documentado y desplegable de forma reproducible. |
| **Preguntas abiertas** | ¿Se requiere automatizar también el levantamiento de backend/frontend? |
| **Problema identificado** | Backend y frontend aún no cuentan con Dockerfile funcional. |

---

## Trazabilidad EAC → CU / ON

| EAC | CU relacionado | ON asociado |
| :--- | :--- | :--- |
| EAC-01 | CU2-1 | ON-01 |
| EAC-02 | CU1, CU2, CU3, CU4 | ON-05 |
| EAC-03 | CU1-3 | ON-03 |
| EAC-04 | CU3-4 | ON-02 |
| EAC-05 | CU2-1 | ON-01 |
| EAC-06 | CU1–CU4 (infraestructura general) | ON-05 |