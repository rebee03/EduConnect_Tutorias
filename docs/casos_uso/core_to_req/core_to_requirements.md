# Core del Negocio hasta Requerimientos — EduConnect


---

# 1. Core del Negocio

## Identificación del Core del Negocio

```
@startuml Core_Negocio
left to right direction
title Core del Negocio

actor Estudiante
actor Tutor
actor Administrador

usecase "Gestión integral de tutorías académicas entre estudiantes y tutores" as core

Estudiante -- core
Tutor -- core
Administrador -- core

@enduml
```
![](./img/1.png)

### Descripción formal del Core

El core del negocio de EduConnect consiste en centralizar y facilitar la conexión entre estudiantes que requieren apoyo académico y tutores capaces de brindarlo, dentro de un entorno universitario. Permite que ambos roles gestionen de forma digital el ciclo completo de una tutoría —desde el registro y la búsqueda hasta la programación, atención y seguimiento de la sesión— bajo la supervisión de un Administrador que garantiza la validez de los usuarios y la visibilidad del uso de la plataforma. El valor generado es reducir la fricción de coordinar tutorías de forma informal, dejando trazabilidad completa de cada sesión y facilitando que la institución mida el impacto del programa de tutorías.

---

# 2. Primera Descomposición

## Identificación de Procesos de Negocio

1. **CU1 — Gestión de Registro y Autenticación**
2. **CU2 — Gestión de Tutorías del Estudiante**
3. **CU3 — Gestión de Tutorías del Tutor**
4. **CU4 — Administración y Supervisión de la Plataforma**

## CDU de Negocio — Primera Descomposición

```
@startuml Primera_Descomposicion_Negocio
left to right direction
title "Primera Descomposición del Core del Negocio"

actor Estudiante
actor Tutor
actor Administrador

rectangle EduConnect {
  usecase "CU1 - Gestión de Registro y Autenticación" as CU1
  usecase "CU2 - Gestión de Tutorías del Estudiante" as CU2
  usecase "CU3 - Gestión de Tutorías del Tutor" as CU3
  usecase "CU4 - Administración y Supervisión de la Plataforma" as CU4
}

Estudiante -- CU1
Tutor -- CU1

Estudiante -- CU2
Tutor -- CU3
Administrador -- CU1
Administrador -- CU4

@enduml
```
![](./img/2.png)

---

# 3. Tabla de Stakeholders

| **Nombre** | **Descripción** | **Responsabilidades** |
| :--- | :--- | :--- |
| **Auxiliar del Curso** | Evaluador académico y dueño del criterio de aceptación del proyecto | Aprobar el alcance del proyecto.<br>Evaluar cada entrega según la rúbrica.<br>Resolver dudas de metodología en el foro. |
| **Estudiante** | Usuario final que busca apoyo académico | Buscar y filtrar tutores.<br>Programar y cancelar sesiones.<br>Consultar su historial y gestionar su perfil. |
| **Tutor** | Usuario final que ofrece tutorías académicas | Configurar su disponibilidad.<br>Atender y registrar el resumen de sesiones.<br>Gestionar su perfil profesional. |
| **Administrador** | Supervisor operativo de la plataforma | Aprobar o rechazar el registro de usuarios.<br>Consultar métricas y reportes.<br>Garantizar la integridad del sistema. |
| **Scrum Master / Integrador** | Coordinador del equipo de desarrollo | Planificar sprints.<br>Consolidar el Product Backlog.<br>Dar seguimiento al tablero Scrumban. |
| **Equipo de Desarrollo** | Responsable técnico de la implementación | Implementar las historias de usuario.<br>Mantener la documentación técnica.<br>Aplicar Gitflow y buenas prácticas de código. |

---

# 4. Tabla de Objetivos de Negocio (ON)

| **ID** | **Descripción del objetivo de negocio** |
| :--- | :--- |
| **ON-01** | Facilitar el acceso de los estudiantes a apoyo académico personalizado mediante tutorías conectadas digitalmente. |
| **ON-02** | Permitir a los tutores gestionar de forma autónoma su disponibilidad y el seguimiento de las tutorías que imparten. |
| **ON-03** | Garantizar la integridad y confiabilidad de los usuarios de la plataforma mediante un proceso de aprobación administrativa. |
| **ON-04** | Proveer a la administración académica visibilidad sobre el uso y desempeño del programa de tutorías mediante métricas y reportes. |
| **ON-05** | Entregar un sistema funcional, documentado y desplegable de forma reproducible como parte de la evaluación del curso AYD1. |

---

# 5. Tabla de Características del Negocio / Sistema (CAR)

| **ID** | **Descripción** | **Prioridad** | **Objetivo de negocio asociado** |
| :--- | :--- | :--- | :--- |
| **CAR-01** | El sistema debe permitir el registro diferenciado de Estudiantes y Tutores con validación de datos. | Alta | ON-01, ON-02 |
| **CAR-02** | El sistema debe permitir al Estudiante buscar y filtrar tutores por múltiples criterios académicos. | Alta | ON-01 |
| **CAR-03** | El sistema debe permitir programar sesiones de tutoría validando disponibilidad y evitando traslapes. | Alta | ON-01 |
| **CAR-04** | El sistema debe permitir al Tutor gestionar su horario y el ciclo de vida completo de sus sesiones. | Alta | ON-02 |
| **CAR-05** | El sistema debe restringir el acceso de nuevos usuarios hasta su aprobación por un Administrador. | Alta | ON-03 |
| **CAR-06** | El sistema debe implementar autenticación de dos factores para el rol Administrador. | Alta | ON-03 |
| **CAR-07** | El sistema debe proveer un dashboard y reportes exportables sobre el uso de la plataforma. | Media | ON-04 |
| **CAR-08** | El sistema debe desplegarse mediante contenedores Docker con documentación técnica reproducible. | Alta | ON-05 |

---

# 6. CDU Expandidos

## CU1 — Gestión de Registro y Autenticación

Este proceso de negocio se encarga de dar de alta a los usuarios del sistema (Estudiante y Tutor) y de controlar el acceso de los tres roles a la plataforma. Incluye la captura y validación de los datos de registro, la verificación de credenciales al iniciar sesión, y un segundo factor de autenticación exclusivo para el Administrador. También abarca la aprobación o rechazo de nuevos usuarios, condición necesaria para que puedan operar en el resto del sistema.

### CDU Expandidos identificados

- CU1-1 Registrar Usuario
- CU1-2 Autenticar Usuario (Estudiante/Tutor)
- CU1-3 Autenticar Administrador (2FA)
- CU1-4 Aprobar o Rechazar Registro

### Trazabilidad

- ON-01, ON-02, ON-03
- CAR-01, CAR-05, CAR-06

### Diagrama CDU Expandido — CU1

```
@startuml CU1_Expandido
left to right direction

actor Estudiante
actor Tutor
actor Administrador

rectangle "CU1 - Gestión de Registro y Autenticación" {
  usecase "CU1-1 Registrar Usuario" as CU11
  usecase "CU1-2 Autenticar Usuario" as CU12
  usecase "CU1-3 Autenticar Administrador (2FA)" as CU13
  usecase "CU1-4 Aprobar o Rechazar Registro" as CU14
}

CU12 ..> CU14 : <<include>>

Estudiante -- CU11
Tutor -- CU11
Estudiante -- CU12
Tutor -- CU12
Administrador -- CU13
Administrador -- CU14
@enduml
```
![](./img/3.png)

---

## CU2 — Gestión de Tutorías del Estudiante

Este proceso de negocio permite al Estudiante encontrar un tutor adecuado a
sus necesidades y gestionar el ciclo completo de sus sesiones de tutoría.
Abarca desde la búsqueda y filtrado de tutores, la consulta de
disponibilidad, la programación de la sesión, hasta su seguimiento
(sesiones activas, cancelación e historial), además de la gestión del
propio perfil del estudiante.

### CDU Expandidos identificados

- CU2-1 Buscar y Filtrar Tutores
- CU2-2 Consultar Disponibilidad de Tutor
- CU2-3 Programar Sesión de Tutoría
- CU2-4 Gestionar Sesiones Activas (ver / cancelar)
- CU2-5 Consultar Historial de Sesiones
- CU2-6 Gestionar Perfil de Estudiante

### Trazabilidad

- ON-01
- CAR-02, CAR-03

### Diagrama CDU Expandido — CU2

```
@startuml CU2_Expandido
left to right direction

actor Estudiante

rectangle "CU2 - Gestión de Tutorías del Estudiante" {
  usecase "CU2-1 Buscar y Filtrar Tutores" as CU21
  usecase "CU2-2 Consultar Disponibilidad de Tutor" as CU22
  usecase "CU2-3 Programar Sesión de Tutoría" as CU23
  usecase "CU2-4 Gestionar Sesiones Activas" as CU24
  usecase "CU2-5 Consultar Historial de Sesiones" as CU25
  usecase "CU2-6 Gestionar Perfil de Estudiante" as CU26
}

CU23 ..> CU21 : <<include>>
CU23 ..> CU22 : <<include>>
CU25 ..> CU24 : <<extend>>

Estudiante -- CU21
Estudiante -- CU23
Estudiante -- CU24
Estudiante -- CU25
Estudiante -- CU26
@enduml
```
![](./img/4.png)

---

## CU3 — Gestión de Tutorías del Tutor

Este proceso de negocio permite al Tutor administrar su disponibilidad y dar seguimiento a las sesiones que le son programadas. Incluye la visualización de sesiones pendientes, la atención de cada sesión con su respectivo resumen, la cancelación con notificación automática al estudiante, la configuración del horario de atención, el historial de sesiones y lagestión de su perfil profesional.

### CDU Expandidos identificados

- CU3-1 Ver Sesiones Pendientes
- CU3-2 Atender Sesión y Registrar Resumen
- CU3-3 Cancelar Sesión con Notificación
- CU3-4 Configurar Horario de Atención
- CU3-5 Consultar Historial del Tutor
- CU3-6 Gestionar Perfil de Tutor

### Trazabilidad

- ON-02
- CAR-04

### Diagrama CDU Expandido — CU3

```
@startuml CU3_Expandido
left to right direction

actor Tutor

rectangle "CU3 - Gestión de Tutorías del Tutor" {
  usecase "CU3-1 Ver Sesiones Pendientes" as CU31
  usecase "CU3-2 Atender Sesión y Registrar Resumen" as CU32
  usecase "CU3-3 Cancelar Sesión con Notificación" as CU33
  usecase "CU3-4 Configurar Horario de Atención" as CU34
  usecase "CU3-5 Consultar Historial del Tutor" as CU35
  usecase "CU3-6 Gestionar Perfil de Tutor" as CU36
}

CU32 ..> CU31 : <<include>>
CU33 ..> CU31 : <<include>>
CU35 ..> CU32 : <<extend>>
CU35 ..> CU33 : <<extend>>

Tutor -- CU31
Tutor -- CU34
Tutor -- CU35
Tutor -- CU36
@enduml
```
![](./img/5.png)

---

## CU4 — Administración y Supervisión de la Plataforma

Este proceso de negocio permite al Administrador supervisar el funcionamiento general de EduConnect. Incluye la visualización de un dashboard con métricas globales, la generación y exportación de reportes de sesiones, y la consulta de estadísticas de rendimiento por tutor, brindándole a la institución visibilidad sobre el uso real del programa de tutorías.

### CDU Expandidos identificados

- CU4-1 Ver Dashboard General
- CU4-2 Generar y Exportar Reportes
- CU4-3 Ver Estadísticas de Rendimiento por Tutor

### Trazabilidad

- ON-04
- CAR-07

### Diagrama CDU Expandido — CU4

```
@startuml CU4_Expandido
left to right direction

actor Administrador

rectangle "CU4 - Administración y Supervisión de la Plataforma" {
  usecase "CU4-1 Ver Dashboard General" as CU41
  usecase "CU4-2 Generar y Exportar Reportes" as CU42
  usecase "CU4-3 Ver Estadísticas de Rendimiento por Tutor" as CU43
}

CU42 ..> CU41 : <<extend>>
CU43 ..> CU41 : <<extend>>

Administrador -- CU41
@enduml
```
![](./img/6.png)

---

# 7. Drivers Funcionales (RF)

## RF derivados de CU1

| **ID** | **Descripción del Driver Funcional** | **CU Expandido origen** | **CAR asociada** | **ON asociada** |
| :--- | :--- | :--- | :--- | :--- |
| **RF-01** | Permite a Estudiantes y Tutores registrarse indicando sus datos personales y credenciales, validando formato de contraseña y duplicados. | CU1-1 | CAR-01 | ON-01, ON-02 |
| **RF-02** | Permite a Estudiantes y Tutores autenticarse mediante correo y contraseña, verificando el estado de aprobación de la cuenta. | CU1-2 | CAR-05 | ON-03 |
| **RF-03** | Permite al Administrador autenticarse mediante usuario/contraseña y un segundo factor basado en archivo encriptado. | CU1-3 | CAR-06 | ON-03 |
| **RF-04** | Permite al Administrador aprobar o rechazar el registro de nuevos Estudiantes y Tutores. | CU1-4 | CAR-05 | ON-03 |

## RF derivados de CU2

| **ID** | **Descripción del Driver Funcional** | **CU Expandido origen** | **CAR asociada** | **ON asociada** |
| :--- | :--- | :--- | :--- | :--- |
| **RF-05** | Permite al Estudiante buscar y filtrar tutores por materia, experiencia, sexo, edad y universidad. | CU2-1 | CAR-02 | ON-01 |
| **RF-06** | Permite al Estudiante consultar la disponibilidad de un tutor filtrando por fecha. | CU2-2 | CAR-02 | ON-01 |
| **RF-07** | Permite al Estudiante programar una sesión de tutoría validando disponibilidad y evitando traslapes. | CU2-3 | CAR-03 | ON-01 |
| **RF-08** | Permite al Estudiante visualizar y cancelar sus sesiones activas. | CU2-4 | CAR-03 | ON-01 |
| **RF-09** | Permite al Estudiante consultar su historial de sesiones atendidas y canceladas. | CU2-5 | CAR-03 | ON-01 |
| **RF-10** | Permite al Estudiante visualizar y actualizar los datos de su perfil. | CU2-6 | CAR-01 | ON-01 |

## RF derivados de CU3

| **ID** | **Descripción del Driver Funcional** | **CU Expandido origen** | **CAR asociada** | **ON asociada** |
| :--- | :--- | :--- | :--- | :--- |
| **RF-11** | Permite al Tutor visualizar sus sesiones pendientes ordenadas por fecha más próxima. | CU3-1 | CAR-04 | ON-02 |
| **RF-12** | Permite al Tutor marcar una sesión como atendida y registrar un resumen. | CU3-2 | CAR-04 | ON-02 |
| **RF-13** | Permite al Tutor cancelar una sesión notificando automáticamente al estudiante. | CU3-3 | CAR-04 | ON-02 |
| **RF-14** | Permite al Tutor configurar y actualizar su horario de atención. | CU3-4 | CAR-04 | ON-02 |
| **RF-15** | Permite al Tutor consultar su historial completo de sesiones. | CU3-5 | CAR-04 | ON-02 |
| **RF-16** | Permite al Tutor gestionar los datos de su perfil profesional. | CU3-6 | CAR-01 | ON-02 |

## RF derivados de CU4

| **ID** | **Descripción del Driver Funcional** | **CU Expandido origen** | **CAR asociada** | **ON asociada** |
| :--- | :--- | :--- | :--- | :--- |
| **RF-17** | Permite al Administrador visualizar un dashboard con métricas generales de uso. | CU4-1 | CAR-07 | ON-04 |
| **RF-18** | Permite al Administrador generar y exportar reportes de sesiones en PDF y Excel. | CU4-2 | CAR-07 | ON-04 |
| **RF-19** | Permite al Administrador consultar estadísticas de rendimiento por tutor. | CU4-3 | CAR-07 | ON-04 |

---

# 8. Drivers de Atributos de Calidad (EAC)

## EAC-01 — Desempeño

| Campo | Descripción |
| :--- | :--- |
| **Escenario crudo** | Un estudiante busca y filtra tutores durante la semana de exámenes parciales, cuando muchos estudiantes usan la plataforma simultáneamente. |
| **Objetivos de negocio correspondientes** | CU2-1 (Buscar y Filtrar Tutores) |
| **Atributos de calidad relevantes** | Desempeño |
| **Estímulo** | Búsqueda y filtrado de tutores |
| **Fuente de estímulo** | Estudiante |
| **Entorno** | Operación normal con alta concurrencia |
| **Artefacto** | Módulo de búsqueda de tutores |
| **Respuesta** | El sistema procesa la búsqueda y muestra resultados filtrados |
| **Medida de la respuesta** | Tiempo de respuesta ≤ 2 segundos en el 95% de las solicitudes |
| **Preguntas** | ¿Cuántas búsquedas simultáneas se consideran pico? |
| **Problemas** | Saturación de consultas concurrentes a la base de datos |

## EAC-02 — Disponibilidad

| Campo | Descripción |
| :--- | :--- |
| **Escenario crudo** | El contenedor de PostgreSQL se reinicia inesperadamente durante el uso normal del sistema. |
| **Objetivos de negocio correspondientes** | CU1, CU2, CU3, CU4 (todos dependen de la base de datos) |
| **Atributos de calidad relevantes** | Disponibilidad |
| **Estímulo** | Reinicio inesperado del contenedor de base de datos |
| **Fuente de estímulo** | Infraestructura (Docker) |
| **Entorno** | Operación normal |
| **Artefacto** | Contenedor `postgres` y volumen `postgres_data` |
| **Respuesta** | El sistema recupera los datos desde el volumen persistente sin pérdida |
| **Medida de la respuesta** | Recuperación completa en ≤ 1 minuto, sin pérdida de datos confirmados |
| **Preguntas** | ¿Se requiere un mecanismo de respaldo adicional al volumen Docker? |
| **Problemas** | Dependencia de un único contenedor de base de datos |

## EAC-03 — Seguridad

| Campo | Descripción |
| :--- | :--- |
| **Escenario crudo** | Un tercero intenta acceder al panel de administrador sin poseer el archivo de segundo factor. |
| **Objetivos de negocio correspondientes** | CU1-3 (Autenticar Administrador 2FA) |
| **Atributos de calidad relevantes** | Seguridad |
| **Estímulo** | Intento de acceso sin segundo factor válido |
| **Fuente de estímulo** | Atacante externo o usuario no autorizado |
| **Entorno** | Operación normal |
| **Artefacto** | Módulo de autenticación del Administrador |
| **Respuesta** | El sistema deniega el acceso al panel principal |
| **Medida de la respuesta** | 100% de los intentos sin archivo válido son rechazados |
| **Preguntas** | ¿Se debe registrar (log) cada intento fallido de 2FA? |
| **Problemas** | Riesgo de acceso no autorizado al panel administrativo |

## EAC-04 — Usabilidad

| Campo | Descripción |
| :--- | :--- |
| **Escenario crudo** | Un tutor configura su horario de atención por primera vez, sin haber recibido capacitación previa. |
| **Objetivos de negocio correspondientes** | CU3-4 (Configurar Horario de Atención) |
| **Atributos de calidad relevantes** | Usabilidad |
| **Estímulo** | Interacción inicial del tutor con el formulario de horario |
| **Fuente de estímulo** | Tutor |
| **Entorno** | Operación normal, primer uso |
| **Artefacto** | Interfaz de configuración de horario |
| **Respuesta** | El sistema guía al tutor y valida sus selecciones sin errores confusos |
| **Medida de la respuesta** | El tutor completa la configuración en ≤ 3 interacciones sin ayuda externa |
| **Preguntas** | ¿Se requiere un tutorial guiado la primera vez? |
| **Problemas** | Dificultad de uso para usuarios no familiarizados con el sistema |

## EAC-05 — Modificabilidad

| Campo | Descripción |
| :--- | :--- |
| **Escenario crudo** | El equipo necesita agregar un nuevo criterio de búsqueda de tutores (por ejemplo, calificación promedio). |
| **Objetivos de negocio correspondientes** | CU2-1 (Buscar y Filtrar Tutores) |
| **Atributos de calidad relevantes** | Modificabilidad |
| **Estímulo** | Solicitud de un nuevo filtro de búsqueda |
| **Fuente de estímulo** | Equipo de Desarrollo / Product Owner |
| **Entorno** | Sistema en desarrollo o mantenimiento |
| **Artefacto** | Módulo de búsqueda y esquema de base de datos |
| **Respuesta** | El sistema incorpora el nuevo filtro sin alterar la estructura existente |
| **Medida de la respuesta** | El cambio se implementa agregando una columna, sin migraciones destructivas |
| **Preguntas** | ¿Qué otros filtros se esperan agregar a futuro? |
| **Problemas** | Rigidez del esquema ante nuevos criterios de búsqueda |

## EAC-06 — Testeabilidad / Mantenibilidad

| Campo | Descripción |
| :--- | :--- |
| **Escenario crudo** | Un nuevo integrante del equipo clona el repositorio y necesita un entorno de prueba funcional para continuar el desarrollo. |
| **Objetivos de negocio correspondientes** | Infraestructura general (CU1-CU4) |
| **Atributos de calidad relevantes** | Mantenibilidad, Testeabilidad |
| **Estímulo** | Necesidad de un entorno de desarrollo reproducible |
| **Fuente de estímulo** | Integrante del equipo de desarrollo |
| **Entorno** | Configuración inicial del entorno |
| **Artefacto** | docker-compose.yml, schema.sql, seed.sql, Manual Técnico |
| **Respuesta** | El sistema completo (base de datos con datos de prueba) queda funcional siguiendo el Manual Técnico |
| **Medida de la respuesta** | Entorno funcional en ≤ 5 minutos sin configuración manual adicional |
| **Preguntas** | ¿Se requiere automatizar también el levantamiento de backend/frontend? |
| **Problemas** | Backend y frontend aún no cuentan con Dockerfile funcional |

---

# 9. Drivers de Restricción (DR)

## Tabla de Drivers de Restricción

| **ID** | **Tipo de Restricción** | **Descripción** |
| :--- | :--- | :--- |
| **DR-01** | Cumplimiento Académico | El proyecto debe cumplir con los lineamientos, rúbricas y fechas de entrega establecidos por el curso AYD1 de la Facultad de Ingeniería, USAC. |
| **DR-02** | Tecnología de Base de Datos | Se debe utilizar PostgreSQL como motor relacional, según la decisión técnica documentada en el Manual Técnico. |
| **DR-03** | Contenerización Obligatoria | El sistema debe desplegarse mediante Docker y docker-compose para garantizar reproducibilidad en la evaluación. |
| **DR-04** | Control de Versiones | El desarrollo debe seguir el flujo Gitflow, con ramas `feature/<tarea>-<carnet>` por integrante, permitiendo trazabilidad individual. |
| **DR-05** | Metodología Ágil | El proyecto debe gestionarse bajo Scrumban, con evidencia documentada de Dailies, Sprint Planning y Sprint Retrospective. |
| **DR-06** | Segundo Factor Obligatorio | El acceso del Administrador debe requerir obligatoriamente un archivo de segundo factor (`auth2-ayd1.txt`), según el enunciado de la Fase 1. |
| **DR-07** | Honestidad Académica | Las historias de usuario y el código deben ser de elaboración propia del equipo, sin copiar de otros grupos ni fuentes externas. |
| **DR-08** | Recursos de Equipo Limitados | El sistema debe poder ejecutarse en las computadoras personales de los integrantes, sin requerir infraestructura de servidor dedicada. |

## Trazabilidad de los Drivers de Restricción

| **Driver de Restricción** | **Impacta directamente en** |
| :--- | :--- |
| DR-01 | Todas las entregas y fechas del backlog (Tarea #2, Sprint Planning) |
| DR-02 | RF-01 a RF-19 (esquema de base de datos), Manual Técnico |
| DR-03 | EAC-02, EAC-06, docker-compose.yml |
| DR-04 | Historial de commits, Trello (tablero Scrumban) |
| DR-05 | HU-032 (Dailies y Sprint Planning) |
| DR-06 | RF-03, EAC-03 |
| DR-07 | Marco Formativo del backlog (valores académicos) |
| DR-08 | DR-03, EAC-06 |

---

# 10. Matrices de Trazabilidad

## Matriz Stakeholders vs Requerimientos (RF)

| Stakeholder \ RF | RF-01 | RF-02 | RF-03 | RF-04 | RF-05 | RF-06 | RF-07 | RF-08 | RF-09 | RF-10 | RF-11 | RF-12 | RF-13 | RF-14 | RF-15 | RF-16 | RF-17 | RF-18 | RF-19 |
| :--- | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| **Estudiante** | X | X | | | X | X | X | X | X | X | | | | | | | | | |
| **Tutor** | X | X | | | | | | | | | X | X | X | X | X | X | | | |
| **Administrador** | | | X | X | | | | | | | | | | | | | X | X | X |
| **Auxiliar del Curso** | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |
| **Equipo de Desarrollo** | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X | X |

## Matriz Requerimientos vs Casos de Uso

| RF \ CUx-y | Origen |
| :--- | :--- |
| RF-01 | CU1-1 |
| RF-02 | CU1-2 |
| RF-03 | CU1-3 |
| RF-04 | CU1-4 |
| RF-05 | CU2-1 |
| RF-06 | CU2-2 |
| RF-07 | CU2-3 |
| RF-08 | CU2-4 |
| RF-09 | CU2-5 |
| RF-10 | CU2-6 |
| RF-11 | CU3-1 |
| RF-12 | CU3-2 |
| RF-13 | CU3-3 |
| RF-14 | CU3-4 |
| RF-15 | CU3-5 |
| RF-16 | CU3-6 |
| RF-17 | CU4-1 |
| RF-18 | CU4-2 |
| RF-19 | CU4-3 |

## Matriz Stakeholders vs Casos de Uso

| Stakeholder \ CU | CU1 | CU2 | CU3 | CU4 |
| :--- | :-: | :-: | :-: | :-: |
| **Estudiante** | X | X | | |
| **Tutor** | X | | X | |
| **Administrador** | X | | | X |
| **Auxiliar del Curso** | X | X | X | X |
| **Equipo de Desarrollo** | X | X | X | X |

## Matriz Requerimientos vs Requerimientos (dependencias funcionales)

| RF ↓ \ RF → | RF-01 | RF-02 | RF-04 | RF-05 | RF-06 | RF-07 | RF-08 | RF-09 | RF-10 | RF-11 | RF-12 | RF-13 | RF-14 | RF-15 | RF-16 | RF-17 | RF-18 | RF-19 |
| :--- | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: | :-: |
| **RF-01** | | X | X | | | | | | X | | | | | | | | | |
| **RF-02** | X | | | | | | | | X | X | | | X | | X | | | |
| **RF-04** | X | | | X | | | | | | X | | | | | | | | |
| **RF-05** | | | X | | X | | | | | | | | | | | | | |
| **RF-06** | | | | X | | X | | | | | | | | | | | | |
| **RF-07** | | | | | X | | X | | | | | | | | | | | |
| **RF-08** | | | | | | X | | X | | | | | | | | | | |
| **RF-09** | | | | | | | X | | | | | | | | | | | |
| **RF-10** | | X | | | | | | | | | | | | | | | | |
| **RF-11** | | X | X | | | | | | | | X | X | | X | | | | |
| **RF-12** | | | | | | | | | | X | | | | X | | | | |
| **RF-13** | | | | | | | | | | X | | | | X | | | | |
| **RF-14** | | X | | | | | | | | | | | | | | | | |
| **RF-15** | | | | | | | | | | | X | X | | | | | | |
| **RF-16** | | X | | | | | | | | | | | | | | | | |
| **RF-17** | | | | | | | | | | | | | | | | | X | X |
| **RF-18** | | | | | | | | | | | | | | | | X | | |
| **RF-19** | | | | | | | | | | | | | | | | X | | |

---

