# Manual Técnico — EduConnect
`[HU-028]` Fase 1

---

## 1. Requisitos previos

- Docker y Docker Compose (v2) instalados.
- Git.
- Node.js 18+ (solo si se ejecutará backend/frontend fuera de Docker para debugging).

---

## 2. Instalación y arranque

```bash
# 1. Clonar el repositorio
git clone <url-del-repositorio>
cd AYD1_2S_G5

# 2. Copiar las variables de entorno de ejemplo
cp backend/.env.example backend/.env
# Editar backend/.env si se requiere un usuario/contraseña distinto al de ejemplo

# 3. Levantar los servicios
docker compose up -d

# 4. Verificar que los contenedores están corriendo
docker compose ps
```

⚠️ Actualmente solo el servicio `postgres` está definido en `docker-compose.yml`.
Cuando `backend` y `frontend` tengan su `Dockerfile` funcional, se agregan como
servicios adicionales (ver plantilla comentada en el propio `docker-compose.yml`)
y este manual se actualiza con sus puertos y comandos reales.

### Verificar la base de datos

```bash
docker compose exec postgres psql -U educonnect_user -d educonnect_db -c "\dt"
```

Debe mostrar las 5 tablas: `usuarios`, `tutores`, `administradores`,
`horarios_tutor`, `sesiones`. Los datos de prueba (seeders) se cargan
automáticamente la primera vez que se crea el volumen (ver credenciales de
prueba en `backend/database/seed.sql`).

### Detener los servicios

```bash
docker compose down        # detiene los contenedores, conserva los datos
docker compose down -v     # detiene y borra el volumen (reinicia la BD desde cero)
```

---

## 3. Arquitectura del sistema

```plantuml
@startuml Arquitectura_EduConnect
skinparam componentStyle rectangle

package "Docker Compose" {
  [Frontend\n⚠️ pendiente de Dockerfile] as FE
  [Backend (Node.js)\n⚠️ pendiente de Dockerfile] as BE
  database "PostgreSQL 16\n(postgres)" as DB
}

actor "Estudiante / Tutor / Administrador" as User

User --> FE : HTTP (navegador)
FE --> BE : REST API
BE --> DB : SQL (puerto 5432)

note bottom of DB
  Persistencia via volumen
  Docker: postgres_data
  Inicializa con schema.sql
  y seed.sql automáticamente
end note
@enduml
```

**Componentes:**
- **Frontend**: interfaz web consumida por los 3 roles de usuario.
- **Backend**: API REST (Node.js) que expone los endpoints de negocio y se conecta a PostgreSQL.
- **PostgreSQL**: base de datos relacional, corre en contenedor con volumen persistente.

---

## 4. Decisiones técnicas

| Decisión | Justificación |
| :--- | :--- |
| **PostgreSQL como motor de base de datos** | El dominio del proyecto (usuarios, tutores, sesiones, horarios) tiene relaciones claras y estructuradas (1:1, 1:N) que se benefician de un modelo relacional normalizado (ver `docs/database/normalizacion-3fn.md`), en vez de un modelo documental sin relaciones estrictas. |
| **Separación de tablas `usuarios` / `tutores` / `administradores`** | Evita columnas NULL innecesarias cuando el rol no aplica a ciertos campos (ej. `especialidad` no existe para un Estudiante). Ver justificación completa en `docs/database/entities.md`. |
| **bcrypt para el hash de contraseñas** | Estándar de la industria para almacenamiento de contraseñas; incluye salt automático y es resistente a ataques de fuerza bruta por su costo computacional configurable (costo 10 usado en los seeders). |
| **Segundo factor de autenticación del Administrador vía archivo** | Requisito explícito del enunciado de Fase 1 (HU-004, HU-005): se separa el password de 2FA del password de login en la tabla `administradores`, evitando que ambos coincidan. |
| **Docker + docker-compose** | Garantiza un entorno reproducible para todo el equipo (mismo motor y versión de Postgres, sin necesidad de instalarlo localmente), y facilita la evaluación por parte del auxiliar/catedrático. |
| **Inicialización automática con `docker-entrypoint-initdb.d`** | Evita pasos manuales de configuración: `schema.sql` y `seed.sql` se ejecutan solos la primera vez que se crea el volumen, dejando el entorno listo para pruebas. |
| **Gitflow con ramas `feature/<tarea>-<carnet>`** | Permite trazabilidad de quién trabajó qué historia de usuario, facilita revisión por Pull Request antes de mergear a `develop`, y evita conflictos al trabajar 6 personas en paralelo. |
| **Documentación en Markdown + PlantUML/DBML como código** | Los diagramas versionan junto con el código (texto plano en Git), permitiendo ver su historial de cambios y evitando archivos binarios pesados en el repositorio. |

---

## 5. Estructura del repositorio

```
AYD1_2S_G5/
├── backend/
│   ├── database/
│   │   ├── schema.sql
│   │   └── seed.sql
│   ├── Dockerfile
│   ├── index.js
│   └── package.json
├── frontend/
│   ├── Dockerfile
│   └── package.json
├── docs/
│   ├── database/
│   │   ├── entities.md
│   │   ├── der.dbml
│   │   ├── DER.png
│   │   ├── der-validacion.md
│   │   └── normalizacion-3fn.md
│   ├── requerimientos/
│   │   └── requerimientos.md
│   ├── casos-uso/
│   │   └── casos-uso.md
│   └── manual-tecnico/
│       └── MANUAL_TECNICO.md
├── .gitignore
├── docker-compose.yml
└── README.md
```