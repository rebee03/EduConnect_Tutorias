# Requerimientos Funcionales, No Funcionales y de Restricción — EduConnect

Este documento consolida **todos** los requerimientos del proyecto EduConnect: la versión detallada original de Requerimientos Funcionales (RF) y No Funcionales (RNF), y los Requerimientos de Restricción (RR) derivados posteriormente del análisis de Casos de Uso (`core_to_requirements.md`, sección 9 — Drivers de Restricción). Ambas fuentes se mantienen completas y se cruzan mediante columnas de trazabilidad.

---

## Parte 1 · Requerimientos Funcionales (RF)

### Módulo: Registro y Autenticación

| ID | Requerimiento | HU relacionada | CU origen |
| :--- | :--- | :--- | :--- |
| RF-001 | El sistema debe permitir el registro de estudiantes solicitando nombre, apellido, carnet, correo, contraseña, teléfono, dirección, fecha de nacimiento, género y fotografía (opcional). | HU-001 | CU1-1 |
| RF-002 | El sistema debe permitir el registro de tutores solicitando datos personales y profesionales (especialidad, dirección de tutoría, número de identificación, universidad de graduación, año de inicio de tutorías) y fotografía obligatoria. | HU-002 | CU1-1 |
| RF-003 | El sistema debe validar que la contraseña tenga mínimo 8 caracteres, incluyendo mayúscula, minúscula y número. | HU-001, HU-002 | CU1-1 |
| RF-004 | El sistema debe almacenar las contraseñas únicamente en forma encriptada. | HU-001, HU-002 | CU1-1 |
| RF-005 | El sistema debe impedir el inicio de sesión de usuarios cuyo estado sea "pendiente de aprobación". | HU-003 | CU1-2 |
| RF-006 | El sistema debe permitir el inicio de sesión de estudiantes y tutores mediante correo y contraseña. | HU-003 | CU1-2 |
| RF-007 | El sistema debe implementar un segundo factor de autenticación para el rol Administrador mediante la carga de un archivo con contraseña encriptada. | HU-004, HU-005 | CU1-3 |
| RF-008 | El sistema debe permitir al administrador aprobar o rechazar el registro de nuevos estudiantes y tutores. | HU-001/002/003 | CU1-4 |

### Módulo: Estudiante

| ID | Requerimiento | HU relacionada | CU origen |
| :--- | :--- | :--- | :--- |
| RF-009 | El sistema debe mostrar en la página principal del estudiante la lista de tutores aprobados disponibles. | HU-006 | CU2-1 |
| RF-010 | El sistema debe permitir filtrar tutores por materia, experiencia, sexo, edad y universidad. | HU-007 | CU2-1 |
| RF-011 | El sistema debe mostrar los horarios de disponibilidad de un tutor, filtrando por fecha. | HU-008 | CU2-2 |
| RF-012 | El sistema debe permitir programar una sesión de tutoría, validando disponibilidad del tutor y evitando traslapes de horario. | HU-009 | CU2-3 |
| RF-013 | El sistema debe permitir al estudiante visualizar sus sesiones activas. | HU-010 | CU2-4 |
| RF-014 | El sistema debe permitir al estudiante cancelar una sesión programada. | HU-011 | CU2-4 |
| RF-015 | El sistema debe mostrar al estudiante su historial de sesiones atendidas y canceladas. | HU-012 | CU2-5 |
| RF-016 | El sistema debe permitir al estudiante visualizar y actualizar los datos de su perfil. | HU-013 | CU2-6 |

### Módulo: Tutor

| ID | Requerimiento | HU relacionada | CU origen |
| :--- | :--- | :--- | :--- |
| RF-017 | El sistema debe mostrar al tutor sus sesiones pendientes ordenadas por fecha más próxima. | HU-014 | CU3-1 |
| RF-018 | El sistema debe permitir al tutor marcar una sesión como atendida y registrar un resumen de la tutoría. | HU-015 | CU3-2 |
| RF-019 | El sistema debe permitir al tutor cancelar una sesión programada y notificar automáticamente al estudiante por correo electrónico. | HU-016 | CU3-3 |
| RF-020 | El sistema debe permitir al tutor configurar y actualizar sus días y horario de atención. | HU-017 | CU3-4 |
| RF-021 | El sistema debe mostrar al tutor su historial completo de sesiones. | HU-018 | CU3-5 |
| RF-022 | El sistema debe permitir al tutor gestionar los datos de su perfil profesional. | HU-019 | CU3-6 |

### Módulo: Administrador

| ID | Requerimiento | HU relacionada | CU origen |
| :--- | :--- | :--- | :--- |
| RF-023 | El sistema debe mostrar un dashboard con métricas generales: total de estudiantes registrados, tutores aprobados y sesiones activas del mes. | HU-020 | CU4-1 |
| RF-024 | El sistema debe permitir generar y exportar reportes de sesiones en formato PDF y Excel, filtrados por rango de fechas. | HU-021 | CU4-2 |
| RF-025 | El sistema debe mostrar estadísticas de rendimiento por tutor (sesiones atendidas, canceladas, calificación promedio). | HU-022 | CU4-3 |

> Nota de trazabilidad: los RF-001 a RF-025 (numeración detallada por HU) corresponden en conjunto a los RF-01 a RF-19 del análisis por Casos de Uso Expandidos documentado en `core_to_requirements.md`. Se conserva la numeración `RF-0XX` por ser la más granular y la usada en el Product Backlog.

---

## Parte 2 · Requerimientos No Funcionales (RNF)

### Seguridad

| ID | Requerimiento |
| :--- | :--- |
| RNF-001 | Las contraseñas deben almacenarse únicamente en forma encriptada (bcrypt, costo mínimo 10). |
| RNF-002 | El sistema debe implementar autenticación de dos factores para el rol Administrador. |
| RNF-003 | El sistema no debe exponer información sensible (contraseñas, hashes, tokens) en logs ni en respuestas de la API. |

### Rendimiento

| ID | Requerimiento |
| :--- | :--- |
| RNF-004 | Las consultas de búsqueda y filtrado de tutores deben responder en menos de 2 segundos bajo condiciones normales de uso. |
| RNF-005 | El sistema debe soportar al menos 50 usuarios concurrentes sin degradación perceptible del servicio. |

### Usabilidad

| ID | Requerimiento |
| :--- | :--- |
| RNF-006 | La interfaz debe ser responsiva, funcionando correctamente en dispositivos móviles y de escritorio. |
| RNF-007 | Los mensajes de error deben ser claros y específicos, indicando al usuario la causa y, cuando aplique, una posible solución. |

### Disponibilidad

| ID | Requerimiento |
| :--- | :--- |
| RNF-008 | El sistema debe desplegarse mediante contenedores Docker, garantizando un entorno reproducible en cualquier máquina con Docker instalado. |
| RNF-009 | La base de datos debe persistir los datos entre reinicios del contenedor mediante volúmenes Docker. |

### Mantenibilidad

| ID | Requerimiento |
| :--- | :--- |
| RNF-010 | El desarrollo debe seguir el flujo Gitflow, con ramas `feature/` por tarea y convención de commits (`feat`, `fix`, `docs`, etc.) para mantener trazabilidad del proyecto. |
| RNF-011 | El sistema debe contar con documentación técnica y de usuario actualizada (Manual Técnico, Manual de Usuario, README) accesible desde la raíz del repositorio. |

> Nota de trazabilidad: RNF-001, RNF-004/005 y RNF-008/009 están respaldados con escenarios medibles completos (estímulo, respuesta, medida) en `EASCs-requerimientos-calidad.md` (EAC-03, EAC-01 y EAC-02 respectivamente).

---

## Parte 3 · Requerimientos de Restricción (RR)

Estos requerimientos son distintos de los RNF: mientras el RNF describe una condición de calidad que el sistema debe cumplir (medible mediante un escenario), el RR describe una **restricción externa** (tecnológica, legal, de presupuesto, de interfaz u organizacional) que limita las opciones de diseño del equipo, sin importar la calidad deseada. Derivados de los Drivers de Restricción (DR) en `core_to_requirements.md`, sección 9.

### RR-01

| Campo | Detalle |
| :--- | :--- |
| **Código** | RR-01 |
| **Descripción** | El proyecto debe cumplir con los lineamientos, rúbricas y fechas de entrega establecidos por el curso 283 - Análisis y Diseño de Sistemas 1, USAC. |
| **Justificación** | Es un requisito académico obligatorio; el incumplimiento afecta directamente la calificación de cada entrega parcial y final. |
| **Categoría** | Organizacional |
| **Impacto** | Obliga a planificar el cronograma interno del equipo alineado a las fechas del curso y a documentar cada entrega según el formato exigido por la rúbrica. |

### RR-02

| Campo | Detalle |
| :--- | :--- |
| **Código** | RR-02 |
| **Descripción** | El sistema debe utilizar PostgreSQL como motor de base de datos relacional. |
| **Justificación** | Decisión técnica establecida para el proyecto y documentada en el Manual Técnico; garantiza consistencia con el resto de la arquitectura definida. |
| **Categoría** | Tecnológica |
| **Impacto** | Todos los RF relacionados con persistencia de datos (RF-001 a RF-025) dependen del esquema relacional en PostgreSQL; no se puede optar por un motor NoSQL sin rediseñar el modelo de datos. |

### RR-03

| Campo | Detalle |
| :--- | :--- |
| **Código** | RR-03 |
| **Descripción** | El sistema completo (frontend, backend y base de datos) debe desplegarse mediante Docker y `docker-compose`. |
| **Justificación** | Requisito obligatorio del enunciado del proyecto para garantizar reproducibilidad del entorno durante la evaluación. |
| **Categoría** | Tecnológica |
| **Impacto** | Obliga a mantener Dockerfiles funcionales para cada servicio y a documentar el proceso de levantamiento en el Manual Técnico. Es la restricción que hace exigibles los RNF-008 y RNF-009. |

### RR-04

| Campo | Detalle |
| :--- | :--- |
| **Código** | RR-04 |
| **Descripción** | El desarrollo debe seguir el flujo Gitflow, con ramas `feature/<tarea>-<carnet>` por integrante. |
| **Justificación** | Permite dar trazabilidad individual del trabajo de cada integrante dentro de un proyecto grupal, requisito de evaluación del curso. |
| **Categoría** | Organizacional |
| **Impacto** | Cada integrante debe trabajar en ramas separadas y realizar pull requests antes de integrar a la rama principal. Complementa la convención de commits de RNF-010, agregando el formato obligatorio del nombre de rama. |

### RR-05

| Campo | Detalle |
| :--- | :--- |
| **Código** | RR-05 |
| **Descripción** | El proyecto debe gestionarse bajo la metodología Scrumban, con evidencia documentada de Dailies, Sprint Planning y Sprint Retrospective. |
| **Justificación** | Requisito de evaluación de la competencia específica del curso relacionada con metodologías ágiles. |
| **Categoría** | Organizacional |
| **Impacto** | El equipo debe destinar tiempo recurrente a ceremonias ágiles y mantener un tablero (Trello) actualizado como evidencia. |

### RR-06

| Campo | Detalle |
| :--- | :--- |
| **Código** | RR-06 |
| **Descripción** | El acceso del Administrador debe requerir obligatoriamente un segundo factor de autenticación basado en un archivo (`auth2-ayd1.txt`) con contraseña encriptada, distinta a la del primer factor. |
| **Justificación** | Exigencia explícita del enunciado de la Fase 1 del proyecto. |
| **Categoría** | Legal / Interfaz |
| **Impacto** | Es la restricción de origen de RF-007 y RNF-002; obliga a implementar una pantalla adicional de autenticación exclusiva para el rol Administrador. |

### RR-07

| Campo | Detalle |
| :--- | :--- |
| **Código** | RR-07 |
| **Descripción** | Las historias de usuario y el código fuente deben ser de elaboración propia del equipo, sin copiar de otros grupos ni fuentes externas. |
| **Justificación** | Aplicación directa del valor de Honestidad Académica establecido en el Marco Formativo del curso; su incumplimiento conlleva calificación cero. |
| **Categoría** | Legal |
| **Impacto** | Obliga a documentar decisiones de diseño propias y a evitar reutilizar plantillas o código de otros equipos sin adaptación ni comprensión real. |

### RR-08

| Campo | Detalle |
| :--- | :--- |
| **Código** | RR-08 |
| **Descripción** | El sistema debe poder ejecutarse en las computadoras personales de los integrantes, sin requerir infraestructura de servidor dedicada. |
| **Justificación** | Restricción de recursos propia de un proyecto académico de equipo, sin presupuesto para infraestructura en la nube. |
| **Categoría** | Presupuesto |
| **Impacto** | Limita el tamaño y complejidad de los servicios contenerizados; refuerza la necesidad de RR-03 (Docker liviano y reproducible en entornos locales). |

---

## Trazabilidad rápida DR → RR

| Driver de Restricción (DR) | RR asociado |
| :--- | :--- |
| DR-01 | RR-01 |
| DR-02 | RR-02 |
| DR-03 | RR-03 |
| DR-04 | RR-04 |
| DR-05 | RR-05 |
| DR-06 | RR-06 |
| DR-07 | RR-07 |
| DR-08 | RR-08 |