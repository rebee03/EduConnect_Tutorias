-- =====================================================================
-- schema.sql — EduConnect
-- [HU-023] Crear tablas en PostgreSQL con llaves primarias y foráneas
-- [HU-037] Agregar campos de token y fecha de expiración en usuarios
-- Basado en el diseño documentado en docs/database/entities.md
-- =====================================================================

-- Limpieza (útil en desarrollo; quitar o comentar en producción)
-- DROP TABLE IF EXISTS reportes_tutores CASCADE;
-- DROP TABLE IF EXISTS calificaciones_sesion CASCADE;
-- DROP TABLE IF EXISTS recursos_recomendados CASCADE;
-- DROP TABLE IF EXISTS planes_estudio CASCADE;
-- DROP TABLE IF EXISTS sesiones CASCADE;
-- DROP TABLE IF EXISTS horarios_tutor CASCADE;
-- DROP TABLE IF EXISTS administradores CASCADE;
-- DROP TABLE IF EXISTS tutores CASCADE;
-- DROP TABLE IF EXISTS usuarios CASCADE;

-- =====================================================================
-- 1. usuarios (tabla base: Estudiante, Tutor y Administrador)
-- =====================================================================
CREATE TABLE usuarios (
    id                    SERIAL PRIMARY KEY,
    nombre                VARCHAR(100) NOT NULL,
    apellido              VARCHAR(100) NOT NULL,
    carnet_id             VARCHAR(50)  NOT NULL UNIQUE,
    correo                VARCHAR(150) NOT NULL UNIQUE,
    contrasena_hash       VARCHAR(255) NOT NULL,
    telefono              VARCHAR(20),
    direccion             VARCHAR(255),
    fecha_nacimiento      DATE,
    genero                VARCHAR(20),
    foto_url              VARCHAR(255),
    documento_pdf_url     VARCHAR(255),
    rol                   VARCHAR(20)  NOT NULL,
    estado_aprobacion     VARCHAR(20)  NOT NULL DEFAULT 'pendiente',
    fecha_registro        TIMESTAMP    NOT NULL DEFAULT NOW(),
    token_recuperacion    VARCHAR(255),
    token_expiracion      TIMESTAMP,

    CONSTRAINT chk_usuarios_rol
        CHECK (rol IN ('estudiante', 'tutor', 'administrador')),
    CONSTRAINT chk_usuarios_estado_aprobacion
    CHECK (estado_aprobacion IN ('pendiente', 'aprobado', 'rechazado', 'inactivo'))
);

-- =====================================================================
-- 2. tutores (extiende usuarios, relación 1 a 1)
-- =====================================================================
CREATE TABLE tutores (
    id                             SERIAL PRIMARY KEY,
    usuario_id                     INTEGER NOT NULL UNIQUE,
    numero_identificacion_tutor    VARCHAR(50) NOT NULL UNIQUE,
    especialidad                   VARCHAR(100) NOT NULL,
    direccion_tutoria              VARCHAR(255) NOT NULL,
    anio_inicio_tutorias           INTEGER,
    universidad_graduacion         VARCHAR(150),

    CONSTRAINT fk_tutores_usuario
        FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

-- =====================================================================
-- 3. administradores (extiende usuarios, relación 1 a 1)
-- =====================================================================
CREATE TABLE administradores (
    id                  SERIAL PRIMARY KEY,
    usuario_id          INTEGER NOT NULL UNIQUE,
    password_2fa_hash   VARCHAR(255) NOT NULL,

    CONSTRAINT fk_administradores_usuario
        FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

-- =====================================================================
-- 4. horarios_tutor (relación 1 a N con tutores)
-- =====================================================================
CREATE TABLE horarios_tutor (
    id           SERIAL PRIMARY KEY,
    tutor_id     INTEGER NOT NULL,
    dia_semana   VARCHAR(15) NOT NULL,
    hora_inicio  TIME NOT NULL,
    hora_fin     TIME NOT NULL,

    CONSTRAINT fk_horarios_tutor_tutor
        FOREIGN KEY (tutor_id) REFERENCES tutores(id) ON DELETE CASCADE,
    CONSTRAINT chk_horarios_dia_semana
        CHECK (dia_semana IN ('lunes','martes','miercoles','jueves','viernes','sabado','domingo')),
    CONSTRAINT chk_horarios_rango
        CHECK (hora_fin > hora_inicio)
);

-- =====================================================================
-- 5. sesiones (relación N a 1 con usuarios/estudiante y tutores)
-- =====================================================================
CREATE TABLE sesiones (
    id                 SERIAL PRIMARY KEY,
    estudiante_id      INTEGER NOT NULL,
    tutor_id           INTEGER NOT NULL,
    fecha              DATE NOT NULL,
    hora               TIME NOT NULL,
    materia            VARCHAR(100) NOT NULL,
    motivo             TEXT NOT NULL,
    estado             VARCHAR(30) NOT NULL DEFAULT 'pendiente',
    resumen            TEXT,
    fecha_creacion     TIMESTAMP NOT NULL DEFAULT NOW(),

    CONSTRAINT fk_sesiones_estudiante
        FOREIGN KEY (estudiante_id) REFERENCES usuarios(id) ON DELETE RESTRICT,
    CONSTRAINT fk_sesiones_tutor
        FOREIGN KEY (tutor_id) REFERENCES tutores(id) ON DELETE RESTRICT,
    CONSTRAINT chk_sesiones_estado
        CHECK (estado IN ('pendiente', 'atendida', 'cancelada_estudiante', 'cancelada_tutor'))
);

-- =====================================================================
-- 6. planes_estudio (HU-043 · relación 1 a 1 con sesiones)
-- Se crea al marcar una sesión como "atendida" con el formulario
-- estructurado de dificultades + recursos recomendados.
-- =====================================================================
CREATE TABLE planes_estudio (
    id               SERIAL PRIMARY KEY,
    sesion_id        INTEGER NOT NULL UNIQUE,
    dificultades     TEXT NOT NULL,
    fecha_creacion   TIMESTAMP NOT NULL DEFAULT NOW(),

    CONSTRAINT fk_planes_estudio_sesion
        FOREIGN KEY (sesion_id) REFERENCES sesiones(id) ON DELETE CASCADE
);

-- =====================================================================
-- 7. recursos_recomendados (HU-043 · relación 1 a N con planes_estudio)
-- =====================================================================
CREATE TABLE recursos_recomendados (
    id                SERIAL PRIMARY KEY,
    plan_estudio_id   INTEGER NOT NULL,
    nombre            VARCHAR(150) NOT NULL,
    tipo              VARCHAR(20) NOT NULL,
    descripcion       TEXT NOT NULL,

    CONSTRAINT fk_recursos_plan_estudio
        FOREIGN KEY (plan_estudio_id) REFERENCES planes_estudio(id) ON DELETE CASCADE,
    CONSTRAINT chk_recursos_tipo
        CHECK (tipo IN ('Texto', 'Video', 'PDF', 'Enlace'))
);

-- =====================================================================
-- 8. calificaciones_sesion (Relación 1 a 1 con sesiones atendidas)
-- =====================================================================
CREATE TABLE calificaciones_sesion (
    id                SERIAL PRIMARY KEY,
    sesion_id         INTEGER NOT NULL UNIQUE,
    estrellas         SMALLINT NOT NULL,
    comentario        TEXT,
    fecha_creacion    TIMESTAMP NOT NULL DEFAULT NOW(),

    CONSTRAINT fk_calificaciones_sesion
        FOREIGN KEY (sesion_id) REFERENCES sesiones(id) ON DELETE CASCADE,
    CONSTRAINT chk_calificaciones_estrellas
        CHECK (estrellas >= 0 AND estrellas <= 5)
);

-- =====================================================================
-- 9. reportes_tutores (Denuncias de estudiantes hacia tutores)
-- Relación 1 a 1 con sesiones atendidas (un reporte por sesión)
-- =====================================================================
CREATE TABLE reportes_tutores (
    id                    SERIAL PRIMARY KEY,
    sesion_id             INTEGER NOT NULL UNIQUE,
    estudiante_id         INTEGER NOT NULL,
    tutor_id              INTEGER NOT NULL,
    categoria             VARCHAR(100) NOT NULL,
    motivo_detalle        TEXT NOT NULL,
    estado                VARCHAR(30) NOT NULL DEFAULT 'pendiente',
    resolucion_admin      TEXT,
    accion_tomada         VARCHAR(50),
    administrador_id      INTEGER,
    fecha_resolucion      TIMESTAMP,
    fecha_creacion        TIMESTAMP NOT NULL DEFAULT NOW(),

    CONSTRAINT fk_reportes_sesion
        FOREIGN KEY (sesion_id) REFERENCES sesiones(id) ON DELETE CASCADE,
    CONSTRAINT fk_reportes_estudiante
        FOREIGN KEY (estudiante_id) REFERENCES usuarios(id) ON DELETE RESTRICT,
    CONSTRAINT fk_reportes_tutor
        FOREIGN KEY (tutor_id) REFERENCES tutores(id) ON DELETE RESTRICT,
    CONSTRAINT fk_reportes_admin
        FOREIGN KEY (administrador_id) REFERENCES usuarios(id) ON DELETE SET NULL,

    CONSTRAINT chk_reportes_categoria
        CHECK (categoria IN (
            'Ética y profesionalismo',
            'Negligencia académica',
            'Abuso y conducta inapropiada',
            'Falsificación de información',
            'Incumplimiento de horario o asistencia'
        )),

    CONSTRAINT chk_reportes_estado
        CHECK (estado IN ('pendiente', 'en_revision', 'resuelto', 'desestimado'))
);

-- =====================================================================
-- 10. calificaciones_estudiante (HU-044 · Relación 1 a 1 con sesiones
-- atendidas) — Calificación que el tutor asigna al estudiante tras la
-- sesión, simétrica a calificaciones_sesion (estudiante → tutor).
-- =====================================================================
CREATE TABLE calificaciones_estudiante (
    id                SERIAL PRIMARY KEY,
    sesion_id         INTEGER NOT NULL UNIQUE,
    estudiante_id     INTEGER NOT NULL,
    tutor_id          INTEGER NOT NULL,
    estrellas         SMALLINT NOT NULL,
    comentario        TEXT,
    fecha_creacion    TIMESTAMP NOT NULL DEFAULT NOW(),

    CONSTRAINT fk_calificaciones_estudiante_sesion
        FOREIGN KEY (sesion_id) REFERENCES sesiones(id) ON DELETE CASCADE,
    CONSTRAINT fk_calificaciones_estudiante_estudiante
        FOREIGN KEY (estudiante_id) REFERENCES usuarios(id) ON DELETE RESTRICT,
    CONSTRAINT fk_calificaciones_estudiante_tutor
        FOREIGN KEY (tutor_id) REFERENCES tutores(id) ON DELETE RESTRICT,
    CONSTRAINT chk_calificaciones_estudiante_estrellas
        CHECK (estrellas >= 0 AND estrellas <= 5)
);

-- =====================================================================
-- 11. reportes_estudiantes (HU-045 · Denuncias de tutores hacia
-- estudiantes) — Simétrica a reportes_tutores (estudiante → tutor).
-- Relación 1 a 1 con sesiones atendidas (un reporte por sesión)
-- =====================================================================
CREATE TABLE reportes_estudiantes (
    id                    SERIAL PRIMARY KEY,
    sesion_id             INTEGER NOT NULL UNIQUE,
    estudiante_id         INTEGER NOT NULL,
    tutor_id              INTEGER NOT NULL,
    categoria             VARCHAR(100) NOT NULL,
    motivo_detalle        TEXT NOT NULL,
    estado                VARCHAR(30) NOT NULL DEFAULT 'pendiente',
    resolucion_admin      TEXT,
    accion_tomada         VARCHAR(50),
    administrador_id      INTEGER,
    fecha_resolucion      TIMESTAMP,
    fecha_creacion        TIMESTAMP NOT NULL DEFAULT NOW(),

    CONSTRAINT fk_reportes_estudiantes_sesion
        FOREIGN KEY (sesion_id) REFERENCES sesiones(id) ON DELETE CASCADE,
    CONSTRAINT fk_reportes_estudiantes_estudiante
        FOREIGN KEY (estudiante_id) REFERENCES usuarios(id) ON DELETE RESTRICT,
    CONSTRAINT fk_reportes_estudiantes_tutor
        FOREIGN KEY (tutor_id) REFERENCES tutores(id) ON DELETE RESTRICT,
    CONSTRAINT fk_reportes_estudiantes_admin
        FOREIGN KEY (administrador_id) REFERENCES usuarios(id) ON DELETE SET NULL,

    CONSTRAINT chk_reportes_estudiantes_categoria
        CHECK (categoria IN (
            'Conducta inapropiada',
            'Falsificación de documentos',
            'Agresión verbal o física',
            'Robo o daño a las instalaciones'
        )),

    CONSTRAINT chk_reportes_estudiantes_estado
        CHECK (estado IN ('pendiente', 'en_revision', 'resuelto', 'desestimado'))
);

-- =====================================================================
-- Índices de apoyo (mejoran las búsquedas más frecuentes del sistema)
-- =====================================================================
CREATE INDEX idx_usuarios_rol ON usuarios(rol);
CREATE INDEX idx_usuarios_estado_aprobacion ON usuarios(estado_aprobacion);
CREATE INDEX idx_usuarios_token ON usuarios(token_recuperacion);
CREATE INDEX idx_sesiones_estudiante ON sesiones(estudiante_id);
CREATE INDEX idx_sesiones_tutor ON sesiones(tutor_id);
CREATE INDEX idx_recursos_plan_estudio ON recursos_recomendados(plan_estudio_id);
CREATE INDEX idx_sesiones_estado ON sesiones(estado);
CREATE INDEX idx_horarios_tutor ON horarios_tutor(tutor_id);
CREATE INDEX idx_calificaciones_sesion ON calificaciones_sesion(sesion_id);
CREATE INDEX idx_reportes_tutores_sesion ON reportes_tutores(sesion_id);
CREATE INDEX idx_reportes_tutores_tutor ON reportes_tutores(tutor_id);
CREATE INDEX idx_reportes_tutores_estudiante ON reportes_tutores(estudiante_id);
CREATE INDEX idx_reportes_tutores_estado ON reportes_tutores(estado);
CREATE INDEX idx_calificaciones_estudiante_sesion ON calificaciones_estudiante(sesion_id);
CREATE INDEX idx_calificaciones_estudiante_estudiante ON calificaciones_estudiante(estudiante_id);
CREATE INDEX idx_calificaciones_estudiante_tutor ON calificaciones_estudiante(tutor_id);
CREATE INDEX idx_reportes_estudiantes_sesion ON reportes_estudiantes(sesion_id);
CREATE INDEX idx_reportes_estudiantes_tutor ON reportes_estudiantes(tutor_id);
CREATE INDEX idx_reportes_estudiantes_estudiante ON reportes_estudiantes(estudiante_id);
CREATE INDEX idx_reportes_estudiantes_estado ON reportes_estudiantes(estado);
