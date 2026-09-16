# Universidad San Carlos de Guatemala
## Facultad de ingenieria
### Escuela en ciencias y sistemas
---
# Análisis y diseño 1
## Sección A
## Segundo semestre 2026
---
# Integrantes y Carnets
* **Kevin Andrés Alvares Herrera - 202203038 | Rol asignado:** SCRUM MASTER + Dev
* **Samuel Nehemias Coyoy Perez - 202200198 | Rol asignado:** DATABASE & QA DEV
* **Eric David Rojas de León - 202200331  | Rol asignado:** FULL-STACK DEV
* **Bryan Cristhopher Ignacio Xoy - 201602516 | Rol asignado:** FULL-STACK DEV
* **Ines Paula Alejandra Ruiz Hernández - 202201889 | Rol asignado:** PRODUCT OWNER + Dev
* **Rebeca Ayline Torres Del Cid - 202200341 | Rol asignado:** FRONTEND DEV
---


# EduConnect

Plataforma web para la gestión de tutorías académicas entre estudiantes y tutores, desarrollada como Proyecto (Fase 1) del curso **Análisis y Diseño de Sistemas 1**, Facultad de Ingeniería, Universidad de San Carlos de Guatemala.

EduConnect permite a los estudiantes buscar tutores por materia y disponibilidad, programar sesiones de tutoría, y a los tutores gestionar su agenda y dar seguimiento a las sesiones impartidas, todo bajo la supervisión de un rol Administrador.

---

## Roles de usuario

| Rol | Funcionalidad principal |
| :--- | :--- |
| **Estudiante** | Busca tutores, programa sesiones de tutoría y da seguimiento a su historial. |
| **Tutor** | Gestiona su horario de disponibilidad, atiende sesiones y registra resúmenes. |
| **Administrador** | Supervisa el sistema mediante dashboard, reportes y estadísticas (acceso con autenticación de dos factores). |

---

## Instalación rápida

```bash
git clone https://github.com/Kevin-alvarez1/AYD1_2S_G5.git
cd AYD1_2S_G5
cp backend/.env.example backend/.env
docker compose up -d
```

Guía completa de instalación, arquitectura y decisiones técnicas →
[Manual Técnico](docs/manual-tecnico/MANUAL_TECNICO.md)

---

## Índice de documentación

| Documento | Descripción |
| :--- | :--- |
| [Product Backlog](docs/HistoriasUsuario.md) | Historias de usuario completas del proyecto (Fase 1). |
| [Requerimientos Funcionales y No Funcionales](docs/requerimientos/RfsRequerimientosFuncionalesyRestriccion.md) | RF y RNF derivados del backlog, agrupados por módulo. |
| [Diagrama de Casos de Uso](docs/casos_uso/0.1%20core.md) | CUN Core, primera descomposición y CUN expandidos (PlantUML). |
| [Modelo de Base de Datos](docs/database/modelo_db.md) | Todas las entidades, atributos y relaciones del esquema relacional. |
| [Manual Técnico](docs/manuales/manualTecnico.md) | Instalación, arquitectura y decisiones técnicas. |
| [Manual de Usuario](docs/manuales/manualUsuario.md) | Guía paso a paso por rol (Estudiante, Tutor, Administrador). |
| [Scrum Meetings](docs/scrumban/readme.md) | Documentación de reuniones, retrospectivas y métricas de productividad. |
| [Drive de Evidencias](https://drive.google.com/drive/folders/1w3SC_qLIlcHldcvEiawO_utAUkihxPT7) | Carpeta compartida con grabaciones de reuniones. |
| [Evaluación de rendimiento de equipo](docs/evaluacion.md) | Métricas de productividad y desempeño del equipo, con base en el tablero Kanban. |
|[Historias de Usuario](docs/HistoriasUsuario.md)| Listado completo de historias de usuario y tareas técnicas, con prioridad y estado de desarrollo. |

---

## Estructura del repositorio

```
AYD1_2S_G5/
├── backend
│   ├── database
│   ├── Documentacion
│   ├── src
│   │   ├── config
│   │   ├── controllers
│   │   ├── middlewares
│   │   ├── routes
│   │   ├── services
│   │   └── utils
│   │       └── templates
│   ├── tests
│   └── uploads
│       ├── auth_files
│       └── profiles
├── docs
│   ├── casos_uso
│   │   ├── core_to_req
│   │   │   └── img
│   │   └── img
│   ├── database
│   │   └── img
│   ├── manuales
│   └── requerimientos
└── frontend
    ├── public
    └── src
        ├── app
        │   ├── providers
        │   │   └── router
        │   └── store
        ├── entities
        │   └── session
        │       └── model
        ├── features
        │   └── auth
        │       ├── api
        │       └── ui
        ├── pages
        │   ├── admin-home
        │   │   └── ui
        │   ├── login
        │   │   └── ui
        │   ├── not-found
        │   │   └── ui
        │   ├── register
        │   │   └── ui
        │   ├── student-home
        │   │   └── ui
        │   └── tutor-home
        │       └── ui
        ├── shared
        │   ├── api
        │   ├── lib
        │   └── ui
        └── widgets
            └── navbar
                └── ui
```

---
