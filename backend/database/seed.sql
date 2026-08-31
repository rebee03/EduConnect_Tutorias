-- =====================================================================
-- seed.sql — EduConnect
-- [HU-025] Datos de prueba (Seeders)
-- Se ejecuta automáticamente después de schema.sql al inicializar Postgres.
--
-- Contraseña de prueba para TODOS los estudiantes y tutores: Test1234!
-- Contraseña de prueba para el administrador (1er factor):    Admin1234!
-- Contraseña de prueba del 2do factor (archivo auth2-ayd1.txt): Segundo2024!
-- (Hashes generados con bcrypt, costo 10 — funcionan con bcrypt.compare real)
-- =====================================================================

-- =====================================================================
-- USUARIOS — Estudiantes (3), Tutores (3), Administrador (1)
-- =====================================================================
INSERT INTO usuarios (nombre, apellido, carnet_id, correo, contrasena_hash, telefono, direccion, fecha_nacimiento, genero, rol, estado_aprobacion) VALUES
-- Estudiantes
('Ana',    'Martínez', '202200101', 'ana.martinez@estudiante.edu',    '$2b$10$q5peQFsvVSuTQFaZP992lOZbTUCDeWffMBV35N.QHnqULO637aqHu', '50211111111', 'Zona 1, Ciudad de Guatemala', '2002-03-14', 'femenino', 'estudiante', 'aprobado'),
('Luis',   'Ramírez',  '202200102', 'luis.ramirez@estudiante.edu',    '$2b$10$q5peQFsvVSuTQFaZP992lOZbTUCDeWffMBV35N.QHnqULO637aqHu', '50222222222', 'Zona 7, Ciudad de Guatemala', '2001-07-22', 'masculino', 'estudiante', 'aprobado'),
('Karla',  'López',    '202200103', 'karla.lopez@estudiante.edu',     '$2b$10$q5peQFsvVSuTQFaZP992lOZbTUCDeWffMBV35N.QHnqULO637aqHu', '50233333333', 'Zona 15, Ciudad de Guatemala', '2003-01-09', 'femenino', 'estudiante', 'pendiente'),
-- Tutores
('Carlos', 'Gómez',    '202100201', 'carlos.gomez@tutor.edu',         '$2b$10$q5peQFsvVSuTQFaZP992lOZbTUCDeWffMBV35N.QHnqULO637aqHu', '50244444444', 'Zona 10, Ciudad de Guatemala', '1995-05-30', 'masculino', 'tutor', 'aprobado'),
('Sofía',  'Hernández','202100202', 'sofia.hernandez@tutor.edu',      '$2b$10$q5peQFsvVSuTQFaZP992lOZbTUCDeWffMBV35N.QHnqULO637aqHu', '50255555555', 'Zona 12, Ciudad de Guatemala', '1993-11-18', 'femenino', 'tutor', 'aprobado'),
('Diego',  'Morales',  '202100203', 'diego.morales@tutor.edu',        '$2b$10$q5peQFsvVSuTQFaZP992lOZbTUCDeWffMBV35N.QHnqULO637aqHu', '50266666666', 'Zona 9, Ciudad de Guatemala', '1997-02-25', 'masculino', 'tutor', 'pendiente'),
-- Administrador
('Admin',  'EduConnect','ADMIN-001', 'admin@educonnect.edu',          '$2b$10$EjH/3ZX5cXUnVZvQ6NlGM.5hy9AvWr2e/LULwm0GgedJ9wXp7Egem', '50277777777', 'Zona 1, Ciudad de Guatemala', '1990-01-01', 'otro', 'administrador', 'aprobado');

-- =====================================================================
-- TUTORES (extensión) — vinculados por correo a usuarios.id
-- =====================================================================
INSERT INTO tutores (usuario_id, numero_identificacion_tutor, especialidad, direccion_tutoria, anio_inicio_tutorias, universidad_graduacion)
SELECT id, 'TUT-001', 'Matemática',        'Zona 10, Ciudad de Guatemala (presencial)', 2021, 'Universidad de San Carlos de Guatemala' FROM usuarios WHERE correo = 'carlos.gomez@tutor.edu'
UNION ALL
SELECT id, 'TUT-002', 'Programación',      'Modalidad online',                          2020, 'Universidad del Valle de Guatemala'     FROM usuarios WHERE correo = 'sofia.hernandez@tutor.edu'
UNION ALL
SELECT id, 'TUT-003', 'Física',            'Zona 9, Ciudad de Guatemala (presencial)',  2023, 'Universidad de San Carlos de Guatemala' FROM usuarios WHERE correo = 'diego.morales@tutor.edu';

-- =====================================================================
-- ADMINISTRADORES (extensión) — segundo factor de autenticación
-- =====================================================================
INSERT INTO administradores (usuario_id, password_2fa_hash)
SELECT id, '$2b$10$Wj8PdIl.VXJscDLdQyOcoOwCmfWzngp3FTIHds7ZLlp41yt36PUoq' FROM usuarios WHERE correo = 'admin@educonnect.edu';

-- =====================================================================
-- HORARIOS_TUTOR — disponibilidad de cada tutor
-- =====================================================================
INSERT INTO horarios_tutor (tutor_id, dia_semana, hora_inicio, hora_fin)
SELECT t.id, dia, '14:00', '18:00'
FROM tutores t
JOIN usuarios u ON u.id = t.usuario_id
CROSS JOIN (VALUES ('lunes'), ('miercoles'), ('viernes')) AS d(dia)
WHERE u.correo = 'carlos.gomez@tutor.edu';

INSERT INTO horarios_tutor (tutor_id, dia_semana, hora_inicio, hora_fin)
SELECT t.id, dia, '08:00', '12:00'
FROM tutores t
JOIN usuarios u ON u.id = t.usuario_id
CROSS JOIN (VALUES ('martes'), ('jueves')) AS d(dia)
WHERE u.correo = 'sofia.hernandez@tutor.edu';

INSERT INTO horarios_tutor (tutor_id, dia_semana, hora_inicio, hora_fin)
SELECT t.id, dia, '15:00', '17:00'
FROM tutores t
JOIN usuarios u ON u.id = t.usuario_id
CROSS JOIN (VALUES ('sabado')) AS d(dia)
WHERE u.correo = 'diego.morales@tutor.edu';

-- =====================================================================
-- SESIONES — ejemplos en distintos estados (para probar cada flujo)
-- =====================================================================
INSERT INTO sesiones (estudiante_id, tutor_id, fecha, hora, materia, motivo, estado, resumen)
SELECT
    (SELECT id FROM usuarios WHERE correo = 'ana.martinez@estudiante.edu'),
    (SELECT t.id FROM tutores t JOIN usuarios u ON u.id = t.usuario_id WHERE u.correo = 'carlos.gomez@tutor.edu'),
    CURRENT_DATE + INTERVAL '2 days', '14:00', 'Matemática', 'Repaso de derivadas para el examen parcial', 'pendiente', NULL;

INSERT INTO sesiones (estudiante_id, tutor_id, fecha, hora, materia, motivo, estado, resumen)
SELECT
    (SELECT id FROM usuarios WHERE correo = 'luis.ramirez@estudiante.edu'),
    (SELECT t.id FROM tutores t JOIN usuarios u ON u.id = t.usuario_id WHERE u.correo = 'sofia.hernandez@tutor.edu'),
    CURRENT_DATE - INTERVAL '3 days', '08:00', 'Programación', 'Dudas sobre estructuras de datos', 'atendida', 'Se revisaron listas enlazadas y pilas; el estudiante quedó con buen entendimiento del tema.';

INSERT INTO sesiones (estudiante_id, tutor_id, fecha, hora, materia, motivo, estado, resumen)
SELECT
    (SELECT id FROM usuarios WHERE correo = 'ana.martinez@estudiante.edu'),
    (SELECT t.id FROM tutores t JOIN usuarios u ON u.id = t.usuario_id WHERE u.correo = 'sofia.hernandez@tutor.edu'),
    CURRENT_DATE - INTERVAL '1 day', '08:00', 'Programación', 'Introducción a POO', 'cancelada_tutor', NULL;