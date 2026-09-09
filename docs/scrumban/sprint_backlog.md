## Sprint Backlog (Historias de Usuario)

> El Sprint Backlog contiene las historias de usuario y tareas técnicas seleccionadas para cada sprint. Las tareas derivadas de cada historia y el responsable de cada tarea se encuentran en las tarjetas del tablero Kanban. Los criterios de aceptación de las historias se encuentran en el Product Backlog.

## Leyenda de prioridad

- 🟥 **Rojo:** Prioridad Alta — núcleo del sistema
- 🟨 **Amarillo:** Prioridad Media — funcionalidad complementaria
- 🟦 **Azul:** Prioridad Baja — pulido, documentación y cierre

---

# Sprint 1 (17/08/2026 — 30/08/2026)

### Sprint Goal

> Construir la base funcional del sistema mediante la configuración de repositorio, Docker y base de datos, el registro y autenticación de estudiantes, tutores y administrador (incluyendo 2FA), la aprobación de usuarios y la gestión inicial de horarios de tutores.

### Descripción del Sprint Backlog

En este sprint se abordaron todas las historias y tareas técnicas de **prioridad alta (rojas)**, correspondientes a la arquitectura base del sistema: configuración de repositorio y contenedores, autenticación de los tres roles, aprobación administrativa, horarios de tutores, diseño del sistema frontend y documentación de análisis (requerimientos y casos de uso).

### Historias de Usuario y Tareas Abordadas

|      |      |      |
|------|------|------|
| 🟥 [1] Configuración de repositorio y Git Flow | 🟥 [2] Docker Compose (Backend + Frontend + DB) | 🟥 [3] Registro de Estudiante |
| 🟥 [4] Registro de Tutor | 🟥 [5] Autenticación Estudiante/Tutor | 🟥 [6] Autenticación Administrador (1FA + 2FA con archivo) |
| 🟥 [7] Aprobar/Rechazar registro de usuarios (Admin) | 🟥 [8] Establecer Horarios de Tutor | 🟥 [9] Actualizar Horarios de Tutor (validación de sesiones activas) |
| 🟥 [10] Design System y configuración de Frontend (Tailwind) | 🟥 [11] UI de Registro y Login (Estudiante/Tutor/Admin) + carga de archivo 2FA | 🟥 [12] Envío de correo al Aprobar/Rechazar/Dar de baja usuarios |
| 🟥 [13] UI Módulo Tutor: sesiones pendientes, atender con resumen, cancelar sesión | 🟥 [14] UI de Horarios del Tutor | 🟥 [15] Base de Datos: Diagrama ER y scripts DDL/Seeders |
| 🟥 [16] Requerimientos Funcionales y No Funcionales | 🟥 [17] Casos de Uso (Core, Primera Descomposición, CUN Expandidos) | |



---

# Sprint 2 (31/08/2026 — 14/09/2026)

### Sprint Goal

> Completar las funcionalidades de búsqueda avanzada, programación de sesiones con validación anti-traslapes, atención y cancelación de sesiones con notificaciones automáticas, reportes analíticos del administrador, aplicación de principios de usabilidad de Nielsen, y cerrar el proyecto con la documentación técnica y de usuario.

### Descripción del Sprint Backlog

En este sprint se abordaron las historias de **prioridad alta (🟥)** relacionadas con la lógica central de programación de sesiones, así como historias de **prioridad media (🟨)** de funcionalidad complementaria (búsqueda, cancelación, reportes, manuales) y de **prioridad baja (🟦)** correspondientes al cierre y pulido del proyecto (perfil, prototipado, README).

### Historias de Usuario y Tareas Abordadas

| Prioridad | ID | Historia de Usuario / Tarea |
| :--- | :--- | :--- |
| 🟨 | [18] | Buscar tutores (filtros: materia, experiencia, sexo, edad, universidad) |
| 🟨 | [19] | Ver disponibilidad de tutor por fecha |
| 🟥 | [20] | Programar sesión (motor de validación anti-traslapes) |
| 🟨 | [21] | Ver sesiones activas |
| 🟨 | [22] | Cancelar sesión (Estudiante/Tutor) con liberación inmediata del slot |
| 🟨 | [23] | Notificación por correo al cancelar sesión (Tutor → Estudiante) |
| 🟨 | [24] | Ver historial de sesiones (Estudiante/Tutor) |
| 🟦 | [25] | Ver y actualizar perfil (Estudiante/Tutor) |
| 🟨 | [26] | Dashboard y Reportes analíticos (Admin) |
| 🟨 | [27] | Aplicación de principios de usabilidad de Nielsen + documento de evidencia |
| 🟦 | [28] | Prototipado en Figma para el Manual Técnico |
| 🟨 | [29] | Manual Técnico |
| 🟨 | [30] | Manual de Usuario |
| 🟦 | [31] | README principal con índice y enlaces |
| 🟥 | [32] | Evidencias SCRUM (videos de Planning/Retro, consolidación de Dailies) |


---

## Resumen de cobertura

| Sprint | Fechas | Enfoque | IDs cubiertos |
| :--- | :--- | :--- | :--- |
| Sprint 1 | 17/08/2026 — 30/08/2026 | Arquitectura, Autenticación, Aprobación, Horarios, Análisis | [1] a [17] |
| Sprint 2 | 31/08/2026 — 14/09/2026 | Búsqueda, Programación de sesiones, Cierre y Documentación | [18] a [32] |