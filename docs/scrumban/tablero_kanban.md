# Tablero Kanban

> Kanban es un método visual para gestionar el flujo de trabajo. Cada tarjeta representa una actividad concreta y se mueve entre columnas conforme cambia su estado.

El tablero Kanban fue utilizado para llevar el control y seguimiento de todas las tareas desarrolladas durante el proyecto **EduConnect**. Este tablero permitió a los 6 integrantes del equipo visualizar el progreso de las actividades y coordinar el flujo de trabajo en cada sprint.

Se utilizó la herramienta Trello para implementar el tablero, organizando las tareas según el modelo Kanban con las siguientes columnas:

| Columna | Descripción y criterio de entrada | Responsable / Acción requerida |
| :--- | :--- | :--- |
| **1. TO-DO** | Historias de usuario y tareas priorizadas del Sprint Backlog, pendientes de iniciar. | Asignadas durante el Sprint Planning. |
| **2. BLOCKED** | Tareas detenidas por dependencias técnicas, dudas de requerimientos o fallos de entorno. | El equipo facilita la resolución inmediata en el Daily Scrum. |
| **3. IN PROGRESS** | Tareas en desarrollo activo en la rama `feature/carnet` del integrante. | Desarrollador asignado. Máximo 2 tareas simultáneas por integrante (WIP Limit). |
| **4. REVISION** | Código implementado con Pull Request creado hacia `develop`, pendiente de pruebas unitarias y de integración. | Revisado por un par (Peer Review) y probado en contenedor local. |
| **5. DEPLOY** | Funcionalidad probada, integrada (merge) a `develop` e incluida en el build de Docker. | Aprobación de la integración por el equipo. |

**Backlog:** En el tablero también se encuentra el backlog con el detalle de cada historia de usuario. Las tareas incluidas en el backlog fueron trasladadas a **TO-DO** a medida que se planificaban los sprints. A partir de ahí, se fueron moviendo por las distintas columnas conforme avanzaban en su desarrollo.

> Las tareas derivadas de cada historia de usuario y las personas responsables de realizarlas se encuentran en las tarjetas del tablero. Las dependencias y los criterios de aceptación de las historias se encuentran en el Product Backlog.


---

## Datos del Tablero

| Información | Detalle |
| :--- | :--- |
| Herramienta usada | Trello |
| Enlace al tablero | [Ver Tablero Trello](https://trello.com/invite/b/6a8fac6f46e9f9bb7799ec41/ATTIac65832ce32f5ba5a9a66895ffcf011288094BB8/ayd12sg5) |
| Repositorio | `AYD1_2S_G#` |

### Miembros del Equipo

| Integrante | Rol en el tablero |
| :--- | :--- |
| Kevin Andrés Alvarez Herrera | Scrum Master + Dev (Backend / Auth) |
| Ines Paula Alejandra Ruiz Hernández | Product Owner + Dev (Backend / Lógica de sesiones) |
| Bryan Christopher Ignacio Xoy  | Dev (Frontend Lead / UX-UI) |
| Eric David Rojas de León  | Dev (Backend / Notificaciones y Reportes) |
| Rebeca Ayline Torres Del Cid | Dev (Frontend / Módulo Estudiante-Tutor) |
| Samuel Nehemias Coyoy Perez | Dev (Base de Datos / QA / Documentación) |



## Prioridad en Historias de Usuario

Para facilitar el orden en el desarrollo, las historias de usuario y tareas técnicas fueron categorizadas por nivel de prioridad, utilizando un código de colores:

- 🟥 **Rojo:** Prioridad Alta
- 🟨 **Amarillo:** Prioridad Media
- 🟦 **Azul:** Prioridad Baja

---

# Sprint 1 (17/08/2026 — 30/08/2026)

### Descripción del Sprint Backlog

En este sprint se abordaron todas las historias y tareas técnicas de **prioridad alta (rojas)**: arquitectura base (repositorio, Docker, base de datos), autenticación de los tres roles (incluyendo 2FA del Administrador), aprobación de usuarios, gestión de horarios de tutor, diseño del sistema frontend y documentación de análisis.

### Historias de Usuario y Tareas Abordadas

|      |      |      |
|------|------|------|
| 🟥 Configuración de repositorio y Git Flow | 🟥 Docker Compose (Backend + Frontend + DB) | 🟥 [HU-001] Registro de Estudiante |
| 🟥 [HU-002] Registro de Tutor | 🟥 [HU-003] Inicio de sesión de Estudiante y Tutor | 🟥 [HU-004] / [HU-005] Inicio de sesión del Administrador (1FA + 2FA con archivo) |
| 🟥 [HU-032] Aprobación o Rechazo de Estudiantes y Tutores | 🟥 [HU-017] Configuración de Horarios de Tutor (establecer) | 🟥 [HU-017] Configuración de Horarios de Tutor (actualizar, validación de sesiones activas) |
| 🟥 Design System y configuración de Frontend (Tailwind) | 🟥 [HU-001]–[HU-005] UI de Registro y Login (Estudiante/Tutor/Admin) + carga de archivo 2FA | 🟥 [HU-032] / [HU-033] Envío de correo al Aprobar/Rechazar/Dar de baja usuarios |
| 🟥 [HU-033] Gestión de Bajas de Estudiantes y Tutores Activos | 🟥 [HU-023]–[HU-025] Base de Datos: Diagrama ER y scripts DDL/Seeders | 🟥 [HU-026] Requerimientos Funcionales y No Funcionales |
| 🟥 [HU-027] Diagrama de Casos de Uso (Core, Primera Descomposición, CUN Expandidos) | | |

### Estado del Tablero

[Sprint Planning 1 - Tablero Inicial](pdf/AYD1_2S_G5%20_%20Trello-Planning1.pdf)

#### Estado Inicial

[Sprint 1 - Tablero Inicial (Parte 1)](pdf/AYD1_2S_G5%20_%20TrelloDaily1.pdf)

[Sprint 1 - Tablero Inicial (Parte 2)](pdf/AYD1_2S_G5%20_%20TrelloDaily2.pdf)

#### Estado Intermedio

[Sprint 1 - Mitad de Sprint (Parte 1)](pdf/AYD1_2S_G5%20_%20TrelloDaily3.pdf)

[Sprint 1 - Mitad de Sprint (Parte 2)](pdf/AYD1_2S_G5%20_%20TrelloDaily4.pdf)

#### Estado Final

[Sprint 1 - Final de Sprint (Parte 1)](pdf/AYD1_2S_G5%20_%20TrelloDaily5.pdf)

[Sprint 1 - Final de Sprint (Parte 2)](pdf/AYD1_2S_G5%20_%20TrelloDaily6.pdf)


---

# Sprint 2 (31/08/2026 — 14/09/2026)

### Descripción del Sprint Backlog

En este sprint se completó la lógica central de programación de sesiones (**prioridad alta 🟥**), junto con historias de **prioridad media (🟨)** de funcionalidad complementaria (búsqueda, cancelación, reportes, manuales) y de **prioridad baja (🟦)** correspondientes al cierre y pulido del proyecto.

### Historias de Usuario y Tareas Abordadas

| Prioridad | HU | Historia de Usuario / Tarea |
| :--- | :--- | :--- |
| 🟨 | HU-006 | Visualización de tutores disponibles en página principal |
| 🟨 | HU-007 | Búsqueda avanzada de tutores (filtros: materia, experiencia, sexo, edad, universidad) |
| 🟨 | HU-008 | Consulta de horarios y disponibilidad del tutor por fecha |
| 🟥 | HU-009 | Programación de sesión de tutoría (motor de validación anti-traslapes) |
| 🟨 | HU-010 | Visualización de sesiones activas |
| 🟨 | HU-011 | Cancelación de sesión por parte del estudiante, con liberación inmediata del slot |
| 🟨 | HU-014 | Visualización de sesiones pendientes del tutor |
| 🟨 | HU-015 | Registro de atención y resumen de sesión |
| 🟨 | HU-016 | Cancelación de sesión con notificación al estudiante (Tutor → Estudiante) |
| 🟨 | HU-012 | Historial de sesiones del estudiante |
| 🟨 | HU-018 | Historial de sesiones del tutor |
| 🟦 | HU-013 | Visualización y actualización de perfil del estudiante |
| 🟦 | HU-019 | Gestión de perfil del tutor |
| 🟨 | HU-020 | Dashboard general del administrador |
| 🟨 | HU-021 | Generación y exportación de reportes |
| 🟨 | HU-022 | Estadísticas de rendimiento por tutor |
| 🟨 | HU-035 | Aplicación de los principios heurísticos de Jakob Nielsen + documento de evidencia |
| 🟦 | — | Prototipado en Figma para el Manual Técnico |
| 🟨 | HU-028 | Manual Técnico |
| 🟨 | HU-029 | Manual de Usuario |
| 🟦 | HU-030 | README principal con índice y enlaces |
| 🟨 | HU-031 | Formulario de evaluación de desempeño del equipo |
| 🟥 | HU-034 | Documentación de Dailies y Sprint Planning (evidencias Scrum) |

### Estado del Tablero

[Sprint Planning 2 - Tablero Inicial](pdf/AYD1_2S_G5%20_%20Trello-Planning2.pdf)

#### Estado Inicial

[Sprint 2 - Tablero Inicial (Parte 1)](pdf/AYD1_2S_G5%20_%20TrelloDaily7.pdf)

[Sprint 2 - Tablero Inicial (Parte 2)](pdf/AYD1_2S_G5%20_%20TrelloDaily8.pdf)

#### Estado Intermedio


[Sprint 2 - Mitad de Sprint (Parte 1)](img/Daily9.png)

[Sprint 2 - Mitad de Sprint (Parte 2)](img/Daily10.png)

#### Estado Final

[Sprint 2 - Final de Sprint (Parte 1)](pdf/AYD1_2S_G5%20_%20TrelloDaily11.pdf)

[Sprint 2 - Final de Sprint (Parte 2)](pdf/AYD1_2S_G5%20_%20TrelloDaily12.pdf)

---

### Ejemplo de tablero Kanban con tareas de ejemplo

![Ejemplo de tablero Kanban](img/ejemplo1.png)