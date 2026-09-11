# Tablero Kanban

> Kanban es un método visual para gestionar el flujo de trabajo. Cada tarjeta representa una actividad concreta y se mueve entre columnas conforme cambia su estado.

El tablero Kanban fue utilizado para llevar el control y seguimiento de todas las tareas desarrolladas durante el proyecto **EduConnect**. Este tablero permitió a los 6 integrantes del equipo visualizar el progreso de las actividades y coordinar el flujo de trabajo en cada sprint.

Se utilizó la herramienta Trello para implementar el tablero, organizando las tareas según el modelo Kanban con las siguientes columnas:

| Columna | Descripción y criterio de entrada | Responsable / Acción requerida |
| :--- | :--- | :--- |
| **1. TO-DO** | Historias de usuario y tareas priorizadas del Sprint Backlog, pendientes de iniciar. | Asignadas durante el Sprint Planning. |
| **2. BLOCKED** | Tareas detenidas por dependencias técnicas, dudas de requerimientos o fallos de entorno. | El equipo facilita la resolución inmediata en el Daily Scrum. |
| **3. IN PROGRESS** | Tareas en desarrollo activo en la rama `feature/carnet` del integrante. | Desarrollador asignado. Máximo 2 tareas simultáneas por integrante (WIP Limit). |
| **4. TEST/QA** | Código implementado con Pull Request creado hacia `develop`, pendiente de pruebas unitarias y de integración. | Revisado por un par (Peer Review) y probado en contenedor local. |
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
| 🟥 [1] Configuración de repositorio y Git Flow | 🟥 [2] Docker Compose (Backend + Frontend + DB) | 🟥 [3] Registro de Estudiante |
| 🟥 [4] Registro de Tutor | 🟥 [5] Autenticación Estudiante/Tutor | 🟥 [6] Autenticación Administrador (1FA + 2FA con archivo) |
| 🟥 [7] Aprobar/Rechazar registro de usuarios (Admin) | 🟥 [8] Establecer Horarios de Tutor | 🟥 [9] Actualizar Horarios de Tutor (validación de sesiones activas) |
| 🟥 [10] Design System y configuración de Frontend (Tailwind) | 🟥 [11] UI de Registro y Login (Estudiante/Tutor/Admin) + carga de archivo 2FA | 🟥 [12] Envío de correo al Aprobar/Rechazar/Dar de baja usuarios |
| 🟥 [13] UI Módulo Tutor: sesiones pendientes, atender con resumen, cancelar sesión | 🟥 [14] UI de Horarios del Tutor | 🟥 [15] Base de Datos: Diagrama ER y scripts DDL/Seeders |
| 🟥 [16] Requerimientos Funcionales y No Funcionales | 🟥 [17] Casos de Uso (Core, Primera Descomposición, CUN Expandidos) | |

### Estado del Tablero

[Sprint Planning 1 - Tablero Inicial](pdf/AYD1_2S_G5%20_%20Trello-Planning1.pdf)

#### Estado Inicial

[Sprint 1 - Tablero Inicial (Parte 1)](pdf/AYD1_2S_G5%20_%20TrelloDaily1.pdf.pdf)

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
