# Scrumban: Documentación del proceso — EduConnect

Esta carpeta concentra la documentación práctica del proyecto **EduConnect** utilizando historias de usuario, Product Backlog, Sprint Backlog, tablero Kanban y eventos Scrum para las dos fases de desarrollo (**Fase 1** y **Fase 2**).

## Temas principales de la carpeta

- Historias de usuario y Product Backlog integral (Fase 1 y Fase 2).
- Priorización (código de colores), criterios de aceptación, estimación y dependencias.
- Selección y desglose de historias técnicas en cada Sprint Backlog (4 sprints en total).
- Flujo de trabajo en el tablero Kanban (Trello).
- Documentación de eventos Scrum: Sprint Planning, Daily Scrum y Sprint Retrospective.
- Evidencias gráficas: capturas diarias y PDFs del tablero Kanban en cada sprint.

## Estructura y qué se ve en cada archivo o carpeta

### Product Backlog

Qué abarca:
- Historias de usuario de la plataforma EduConnect (**HU-001 a HU-051**).
- **Fase 1 (HU-001 a HU-035):** Arquitectura base, autenticación (1FA y 2FA), gestión de usuarios y horarios, reserva y atención de tutorías, reportes y manuales técnicos/usuario.
- **Fase 2 (HU-036 a HU-051):** Carga obligatoria de Carnet y CV en PDF, generación y validación de tokens de verificación por correo, primer inicio de sesión condicional, planes de estudio en PDF, calificaciones y reportes disciplinarios cruzados, visor PDF embebido, analítica avanzada, pruebas E2E con Cypress y pipeline CI/CD en GitHub Actions.
- Prioridad de las historias mediante código visual (🔴 Alta, 🟡 Media, 🟢 Baja).
- Criterios de aceptación detallados, estimación de esfuerzo, módulos y dependencias.

Enlaces de referencia:
- Product Backlog: [historias_usuario.md](historias_usuario.md)

### Sprint Backlog

Qué abarca:
- Historias y tareas técnicas seleccionadas para cada uno de los cuatro sprints:
  - **Fase 1 — Sprint 1:** HU-001 a HU-005, HU-017, HU-023 a HU-027, HU-032, HU-033.
  - **Fase 1 — Sprint 2:** HU-006 a HU-016, HU-018 a HU-022, HU-028 a HU-031, HU-034, HU-035.
  - **Fase 2 — Sprint 1:** HU-036 a HU-038 (Registro con PDF, Tokens por correo, Primer login).
  - **Fase 2 — Sprint 2:** HU-039 a HU-051 (Planes de estudio, Calificaciones, Reportes, Visor PDF, E2E y CI/CD).
- Sprint Goal y descripción detallada de los objetivos técnicos de cada sprint.
- Desglose de tareas técnicas por rol (Backend, Frontend, DB, QA, DevOps) y su estado de cumplimiento.
- Tablas de resumen de cobertura por fase y sprint.

Enlaces de referencia:
- Sprint Backlog: [sprint_backlog.md](sprint_backlog.md)

### Tablero Kanban

Qué abarca:
- Flujo de trabajo organizado en Trello con columnas: *Por Hacer (TO-DO)*, *Bloqueo (BLOCKED)*, *En progreso (IN PROGRESS)*, *Revisión (REVIEW)* y *Hecho (DONE)*.
- Definición de roles del equipo y políticas de límites de trabajo simultáneo (WIP Limit).
- Mapeo y tarjetas de historias de usuario abordadas en cuadrícula de tres columnas por sprint.
- Evidencias del ciclo de vida del tablero:
  - **Fase 1:** Registros en PDF y capturas de avances (carpetas `pdf/` e `img/`).
  - **Fase 2:** Capturas diarias del tablero de Sprint 1 y Sprint 2 (carpeta `capturas-tablero-f2/`) documentando el estado inicial, intermedio y final.

Enlaces de referencia:
- Guía del tablero: [tablero_kanban.md](tablero_kanban.md)

### Eventos Scrum

Qué abarca:
- Planificación y registro formal de todas las ceremonias ágiles realizadas:
  - **4 Sprint Planning** (grabaciones en Drive).
  - **24 Daily Scrum** (12 por cada fase, respaldadas con capturas diarias del tablero Kanban).
  - **4 Sprint Retrospective** (grabaciones en Drive con análisis).
- Enlaces directos a las grabaciones en Google Drive de las sesiones de Planning y Retrospectivas de ambas fases.
- Tabla consolidada con el resumen de reuniones y fechas de ejecución.

Enlaces de referencia:
- Guía de eventos Scrum: [scrum_meetings.md](scrum_meetings.md)

## Qué tecnologías y herramientas se utilizan en estos ejemplos

- **Trello:** Gestión visual y seguimiento del flujo de trabajo Scrumban.
- **Markdown:** Documentación estructurada y estandarizada del ciclo de vida.
- **Google Drive:** Repositorio en la nube para las grabaciones oficiales de eventos Scrum.
- **Cypress:** Framework para automatización y ejecución de pruebas End-to-End (E2E).
- **GitHub Actions:** Orquestación del pipeline de Integración y Despliegue Continuo (CI/CD).
- **PostgreSQL y Docker Compose:** Infraestructura de persistencia y contenedores del sistema.

## Resultado de aprendizaje esperado

Al finalizar este bloque, el estudiante debería poder:
- Diferenciar y articular Product Backlog, Sprint Backlog y tablero Kanban.
- Redactar, estructurar y priorizar historias de usuario complejas con criterios de aceptación verificables.
- Planificar sprints iterativos e incrementales descomponiendo historias en tareas técnicas por rol.
- Gestionar el avance diario mediante ceremonias Scrum y tableros Kanban con evidencias visuales.
- Integrar prácticas modernas de aseguramiento de calidad (QA/E2E) y entrega continua (CI/CD) al proceso ágil.