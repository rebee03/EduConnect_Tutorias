-- =====================================================================
-- seed.sql — EduConnect
-- [HU-025] Datos de prueba (Seeders)
-- Se ejecuta automáticamente después de schema.sql al inicializar Postgres.
--
-- Contraseña de prueba para TODOS los estudiantes y tutores: Test1234!
-- Contraseña de prueba para el administrador (1er factor):    Admin1234!
-- Contraseña de prueba del 2do factor (archivo auth2-ayd1): Segundo2024!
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
('Pedro',   'Castillo', '202200104', 'pedro.castillo@estudiante.edu',  '$2b$10$q5peQFsvVSuTQFaZP992lOZbTUCDeWffMBV35N.QHnqULO637aqHu', '50200000104', 'Zona 5, Ciudad de Guatemala',  '2002-06-11', 'masculino', 'estudiante', 'aprobado'),
('María',   'González', '202200105', 'maria.gonzalez@estudiante.edu',  '$2b$10$q5peQFsvVSuTQFaZP992lOZbTUCDeWffMBV35N.QHnqULO637aqHu', '50200000105', 'Zona 11, Ciudad de Guatemala', '2003-09-02', 'femenino',  'estudiante', 'aprobado'),
('Jorge',   'Pérez',    '202200106', 'jorge.perez@estudiante.edu',     '$2b$10$q5peQFsvVSuTQFaZP992lOZbTUCDeWffMBV35N.QHnqULO637aqHu', '50200000106', 'Zona 18, Ciudad de Guatemala', '2001-12-19', 'masculino', 'estudiante', 'aprobado'),
('Valeria', 'Cruz',     '202200107', 'valeria.cruz@estudiante.edu',    '$2b$10$q5peQFsvVSuTQFaZP992lOZbTUCDeWffMBV35N.QHnqULO637aqHu', '50200000107', 'Zona 2, Ciudad de Guatemala',  '2002-04-27', 'femenino',  'estudiante', 'aprobado'),
('Andrés',  'Molina',   '202200108', 'andres.molina@estudiante.edu',   '$2b$10$q5peQFsvVSuTQFaZP992lOZbTUCDeWffMBV35N.QHnqULO637aqHu', '50200000108', 'Zona 6, Ciudad de Guatemala',  '2000-08-15', 'masculino', 'estudiante', 'aprobado'),
-- Tutores
('Carlos', 'Gómez',    '202100201', 'carlos.gomez@tutor.edu',         '$2b$10$q5peQFsvVSuTQFaZP992lOZbTUCDeWffMBV35N.QHnqULO637aqHu', '50244444444', 'Zona 10, Ciudad de Guatemala', '1995-05-30', 'masculino', 'tutor', 'aprobado'),
('Sofía',  'Hernández','202100202', 'sofia.hernandez@tutor.edu',      '$2b$10$q5peQFsvVSuTQFaZP992lOZbTUCDeWffMBV35N.QHnqULO637aqHu', '50255555555', 'Zona 12, Ciudad de Guatemala', '1993-11-18', 'femenino', 'tutor', 'aprobado'),
('Diego',  'Morales',  '202100203', 'diego.morales@tutor.edu',        '$2b$10$q5peQFsvVSuTQFaZP992lOZbTUCDeWffMBV35N.QHnqULO637aqHu', '50266666666', 'Zona 9, Ciudad de Guatemala', '1997-02-25', 'masculino', 'tutor', 'pendiente'),
('Laura',  'Jiménez',  '202100204', 'laura.jimenez@tutor.edu',        '$2b$10$q5peQFsvVSuTQFaZP992lOZbTUCDeWffMBV35N.QHnqULO637aqHu', '50200000204', 'Zona 13, Ciudad de Guatemala', '1994-08-07', 'femenino',  'tutor', 'aprobado'),
('Roberto','Díaz',     '202100205', 'roberto.diaz@tutor.edu',         '$2b$10$q5peQFsvVSuTQFaZP992lOZbTUCDeWffMBV35N.QHnqULO637aqHu', '50200000205', 'Zona 4, Ciudad de Guatemala',  '1996-03-12', 'masculino', 'tutor', 'aprobado'),
('Elena',  'Vargas',   '202100206', 'elena.vargas@tutor.edu',         '$2b$10$q5peQFsvVSuTQFaZP992lOZbTUCDeWffMBV35N.QHnqULO637aqHu', '50200000206', 'Zona 14, Ciudad de Guatemala', '1992-10-21', 'femenino',  'tutor', 'aprobado'),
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
SELECT id, 'TUT-003', 'Física',            'Zona 9, Ciudad de Guatemala (presencial)',  2023, 'Universidad de San Carlos de Guatemala'  FROM usuarios WHERE correo = 'diego.morales@tutor.edu'
UNION ALL
SELECT id, 'TUT-004', 'Química',           'Modalidad online',                          2022, 'Universidad de San Carlos de Guatemala'  FROM usuarios WHERE correo = 'laura.jimenez@tutor.edu'
UNION ALL
SELECT id, 'TUT-005', 'Inglés',            'Zona 4, Ciudad de Guatemala (presencial)',  2019, 'Universidad Mariano Gálvez de Guatemala' FROM usuarios WHERE correo = 'roberto.diaz@tutor.edu'
UNION ALL
SELECT id, 'TUT-006', 'Estadística',       'Modalidad online',                          2020, 'Universidad Rafael Landívar'             FROM usuarios WHERE correo = 'elena.vargas@tutor.edu';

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

INSERT INTO horarios_tutor (tutor_id, dia_semana, hora_inicio, hora_fin)
SELECT t.id, dia, '10:00', '13:00'
FROM tutores t
JOIN usuarios u ON u.id = t.usuario_id
CROSS JOIN (VALUES ('lunes'), ('miercoles')) AS d(dia)
WHERE u.correo = 'laura.jimenez@tutor.edu';

INSERT INTO horarios_tutor (tutor_id, dia_semana, hora_inicio, hora_fin)
SELECT t.id, dia, '15:00', '18:00'
FROM tutores t
JOIN usuarios u ON u.id = t.usuario_id
CROSS JOIN (VALUES ('martes'), ('jueves')) AS d(dia)
WHERE u.correo = 'roberto.diaz@tutor.edu';

INSERT INTO horarios_tutor (tutor_id, dia_semana, hora_inicio, hora_fin)
SELECT t.id, dia, '08:00', '11:00'
FROM tutores t
JOIN usuarios u ON u.id = t.usuario_id
CROSS JOIN (VALUES ('viernes')) AS d(dia)
WHERE u.correo = 'elena.vargas@tutor.edu';

-- =====================================================================
-- SESIONES — set ampliado para los reportes analíticos del administrador
-- (HU-020 / HU-021 / HU-022). 35 sesiones sobre 8 estudiantes y 6 tutores.
--
-- Distribución buscada:
--   estado : ~57% atendida, ~20% pendiente, ~11% cancelada_tutor, ~11% cancelada_estudiante
--   materia: Programación 14, Matemática 10, Física 5, Química 4, Inglés 2
--   Reporte 1 (estudiantes DISTINTOS atendidos): Sofía 6, Carlos 4, Laura 2, Roberto 1, Diego 0, Elena 0
--   fechas : repartidas en ~3 meses; hay pendientes dentro y fuera del mes en curso
--            (para el filtro del dashboard y el rango del export)
--
-- dias_offset = días respecto de CURRENT_DATE (negativo = pasado, positivo = futuro).
-- El tutor se resuelve por correo -> usuarios.id -> tutores.id (sesiones.tutor_id apunta a tutores.id).
-- =====================================================================
INSERT INTO sesiones (estudiante_id, tutor_id, fecha, hora, materia, motivo, estado, resumen)
SELECT eu.id, t.id, CURRENT_DATE + v.dias_offset, v.hora, v.materia, v.motivo, v.estado, v.resumen
FROM (VALUES
    -- Sofía Hernández · Programación (14 sesiones · 6 estudiantes distintos atendidos)
    ('ana.martinez@estudiante.edu',   'sofia.hernandez@tutor.edu', -75, TIME '08:00', 'Programación', 'Repaso de recursividad',                'atendida',             'Se practicaron ejercicios de recursión y casos base.'),
    ('ana.martinez@estudiante.edu',   'sofia.hernandez@tutor.edu', -60, TIME '08:00', 'Programación', 'Depuración de un proyecto en Java',      'atendida',             'Se corrigieron errores de compilación y se explicó el stack trace.'),
    ('luis.ramirez@estudiante.edu',   'sofia.hernandez@tutor.edu', -55, TIME '09:00', 'Programación', 'Estructuras de datos: listas enlazadas', 'atendida',             'El estudiante implementó una lista enlazada simple sin ayuda.'),
    ('luis.ramirez@estudiante.edu',   'sofia.hernandez@tutor.edu', -48, TIME '09:00', 'Programación', 'Pilas y colas',                         'atendida',             'Se resolvieron cinco ejercicios de pilas; buen avance.'),
    ('pedro.castillo@estudiante.edu', 'sofia.hernandez@tutor.edu', -40, TIME '10:00', 'Programación', 'Introducción a POO',                    'atendida',             'Se cubrieron clases, objetos y encapsulamiento.'),
    ('maria.gonzalez@estudiante.edu', 'sofia.hernandez@tutor.edu', -35, TIME '08:00', 'Programación', 'Herencia y polimorfismo',               'atendida',             'Ejercicios de herencia resueltos correctamente.'),
    ('jorge.perez@estudiante.edu',    'sofia.hernandez@tutor.edu', -20, TIME '09:00', 'Programación', 'Manejo de excepciones',                 'atendida',             'Se explicó try/catch/finally con ejemplos.'),
    ('valeria.cruz@estudiante.edu',   'sofia.hernandez@tutor.edu', -15, TIME '10:00', 'Programación', 'Complejidad algorítmica',               'atendida',             'Se analizó la complejidad Big-O de varios algoritmos.'),
    ('ana.martinez@estudiante.edu',   'sofia.hernandez@tutor.edu',  -8, TIME '08:00', 'Programación', 'Preparación para examen parcial',        'atendida',             'Repaso general de todos los temas del curso.'),
    ('luis.ramirez@estudiante.edu',   'sofia.hernandez@tutor.edu',  -5, TIME '09:00', 'Programación', 'Recursión avanzada',                    'atendida',             'Se resolvieron problemas de backtracking.'),
    ('pedro.castillo@estudiante.edu', 'sofia.hernandez@tutor.edu',   2, TIME '10:00', 'Programación', 'Dudas sobre el proyecto final',         'pendiente',            NULL),
    ('maria.gonzalez@estudiante.edu', 'sofia.hernandez@tutor.edu',  -3, TIME '08:00', 'Programación', 'Repaso de estructuras de datos',        'pendiente',            NULL),
    ('jorge.perez@estudiante.edu',    'sofia.hernandez@tutor.edu', -10, TIME '09:00', 'Programación', 'Ejercicios de ordenamiento',            'cancelada_tutor',      NULL),
    ('valeria.cruz@estudiante.edu',   'sofia.hernandez@tutor.edu',  -3, TIME '10:00', 'Programación', 'Consulta sobre grafos',                 'cancelada_estudiante', NULL),

    -- Carlos Gómez · Matemática (10 sesiones · 4 estudiantes distintos atendidos)
    ('ana.martinez@estudiante.edu',   'carlos.gomez@tutor.edu', -90, TIME '14:00', 'Matemática', 'Repaso de derivadas',                    'atendida',             'Se cubrieron las reglas de derivación y la regla de la cadena.'),
    ('luis.ramirez@estudiante.edu',   'carlos.gomez@tutor.edu', -70, TIME '15:00', 'Matemática', 'Integrales definidas',                   'atendida',             'Se resolvieron integrales por sustitución.'),
    ('pedro.castillo@estudiante.edu', 'carlos.gomez@tutor.edu', -50, TIME '16:00', 'Matemática', 'Límites y continuidad',                  'atendida',             'El estudiante entendió el concepto de límite lateral.'),
    ('andres.molina@estudiante.edu',  'carlos.gomez@tutor.edu', -30, TIME '14:00', 'Matemática', 'Álgebra lineal: matrices',               'atendida',             'Se practicó multiplicación de matrices y determinantes.'),
    ('ana.martinez@estudiante.edu',   'carlos.gomez@tutor.edu', -12, TIME '15:00', 'Matemática', 'Preparación para el parcial de cálculo', 'atendida',             'Repaso de derivadas e integrales.'),
    ('luis.ramirez@estudiante.edu',   'carlos.gomez@tutor.edu',  -6, TIME '16:00', 'Matemática', 'Ecuaciones diferenciales básicas',       'atendida',             'Se resolvieron EDO de primer orden.'),
    ('maria.gonzalez@estudiante.edu', 'carlos.gomez@tutor.edu',   3, TIME '14:00', 'Matemática', 'Dudas de geometría analítica',           'pendiente',            NULL),
    ('jorge.perez@estudiante.edu',    'carlos.gomez@tutor.edu',  -5, TIME '15:00', 'Matemática', 'Repaso de trigonometría',                'pendiente',            NULL),
    ('ana.martinez@estudiante.edu',   'carlos.gomez@tutor.edu', -25, TIME '16:00', 'Matemática', 'Ejercicios de series',                   'cancelada_tutor',      NULL),
    ('pedro.castillo@estudiante.edu', 'carlos.gomez@tutor.edu', -18, TIME '14:00', 'Matemática', 'Consulta sobre vectores',                'cancelada_estudiante', NULL),

    -- Laura Jiménez · Química (4 sesiones · 2 estudiantes distintos atendidos)
    ('maria.gonzalez@estudiante.edu', 'laura.jimenez@tutor.edu', -22, TIME '10:00', 'Química', 'Estequiometría',            'atendida',  'Se resolvieron ejercicios de balanceo y de moles.'),
    ('jorge.perez@estudiante.edu',    'laura.jimenez@tutor.edu', -14, TIME '11:00', 'Química', 'Tabla periódica y enlaces', 'atendida',  'Se explicaron los enlaces iónicos y covalentes.'),
    ('maria.gonzalez@estudiante.edu', 'laura.jimenez@tutor.edu',  -7, TIME '10:00', 'Química', 'Reacciones ácido-base',     'atendida',  'Se practicó el cálculo de pH.'),
    ('valeria.cruz@estudiante.edu',   'laura.jimenez@tutor.edu',   5, TIME '11:00', 'Química', 'Dudas de química orgánica', 'pendiente', NULL),

    -- Roberto Díaz · Inglés (2 sesiones · 1 estudiante distinto atendido)
    ('andres.molina@estudiante.edu',  'roberto.diaz@tutor.edu', -16, TIME '15:00', 'Inglés', 'Grammar: past tenses', 'atendida',             'Se practicó past simple y past continuous.'),
    ('andres.molina@estudiante.edu',  'roberto.diaz@tutor.edu',  -9, TIME '16:00', 'Inglés', 'Speaking practice',    'cancelada_estudiante', NULL),

    -- Diego Morales · Física (5 sesiones · 0 atendidas: aparece en el Reporte 1 con cero; pendientes fuera del mes en curso)
    ('ana.martinez@estudiante.edu',   'diego.morales@tutor.edu', -45, TIME '15:00', 'Física', 'Cinemática: MRU y MRUV', 'pendiente',            NULL),
    ('luis.ramirez@estudiante.edu',   'diego.morales@tutor.edu', -40, TIME '16:00', 'Física', 'Leyes de Newton',        'pendiente',            NULL),
    ('pedro.castillo@estudiante.edu', 'diego.morales@tutor.edu', -33, TIME '15:00', 'Física', 'Trabajo y energía',      'cancelada_tutor',      NULL),
    ('maria.gonzalez@estudiante.edu', 'diego.morales@tutor.edu', -28, TIME '16:00', 'Física', 'Cantidad de movimiento', 'cancelada_tutor',      NULL),
    ('jorge.perez@estudiante.edu',    'diego.morales@tutor.edu', -21, TIME '15:00', 'Física', 'Electrostática',         'cancelada_estudiante', NULL)
) AS v(est_correo, tut_correo, dias_offset, hora, materia, motivo, estado, resumen)
JOIN usuarios eu ON eu.correo = v.est_correo
JOIN usuarios tu ON tu.correo = v.tut_correo
JOIN tutores  t  ON t.usuario_id = tu.id;

-- =====================================================================
-- PLANES DE ESTUDIO — HU-043 (registro estructurado al atender sesión)
-- Se enlazan a sesiones ya sembradas en estado 'atendida' para poder
-- probar manualmente HU-039 (detalle del plan) y HU-040 (PDF).
-- =====================================================================
WITH sesion_target AS (
    SELECT s.id
    FROM sesiones s
    JOIN tutores  t  ON s.tutor_id = t.id
    JOIN usuarios tu ON t.usuario_id = tu.id
    JOIN usuarios eu ON s.estudiante_id = eu.id
    WHERE tu.correo = 'sofia.hernandez@tutor.edu'
      AND eu.correo = 'ana.martinez@estudiante.edu'
      AND s.motivo = 'Repaso de recursividad'
),
plan AS (
    INSERT INTO planes_estudio (sesion_id, dificultades)
    SELECT id, 'Dificultad para identificar el caso base y para evitar recursión infinita en problemas con múltiples ramas de llamada.'
    FROM sesion_target
    RETURNING id
)
INSERT INTO recursos_recomendados (plan_estudio_id, nombre, tipo, descripcion)
SELECT plan.id, v.nombre, v.tipo, v.descripcion
FROM plan, (VALUES
    ('Recursion Visualized',                         'Video',  'Anima paso a paso la pila de llamadas para reforzar la identificación del caso base.'),
    ('Introduction to Algorithms - Cap. 4 (Cormen)',  'PDF',    'Lectura complementaria sobre la técnica de divide y vencerás.'),
    ('Banco de ejercicios de recursión',              'Enlace', 'Resolver 10 ejercicios adicionales antes de la siguiente sesión.')
) AS v(nombre, tipo, descripcion);

WITH sesion_target AS (
    SELECT s.id
    FROM sesiones s
    JOIN tutores  t  ON s.tutor_id = t.id
    JOIN usuarios tu ON t.usuario_id = tu.id
    JOIN usuarios eu ON s.estudiante_id = eu.id
    WHERE tu.correo = 'carlos.gomez@tutor.edu'
      AND eu.correo = 'ana.martinez@estudiante.edu'
      AND s.motivo = 'Repaso de derivadas'
),
plan AS (
    INSERT INTO planes_estudio (sesion_id, dificultades)
    SELECT id, 'Confusión al aplicar la regla de la cadena en funciones compuestas de varios niveles.'
    FROM sesion_target
    RETURNING id
)
INSERT INTO recursos_recomendados (plan_estudio_id, nombre, tipo, descripcion)
SELECT plan.id, v.nombre, v.tipo, v.descripcion
FROM plan, (VALUES
    ('Regla de la cadena explicada',   'Texto', 'Resumen escrito con ejemplos progresivos de funciones compuestas.'),
    ('Khan Academy - Regla de la cadena', 'Video', 'Videoclase de repaso con ejercicios guiados.')
) AS v(nombre, tipo, descripcion);

WITH sesion_target AS (
    SELECT s.id
    FROM sesiones s
    JOIN tutores  t  ON s.tutor_id = t.id
    JOIN usuarios tu ON t.usuario_id = tu.id
    JOIN usuarios eu ON s.estudiante_id = eu.id
    WHERE tu.correo = 'carlos.gomez@tutor.edu'
      AND eu.correo = 'luis.ramirez@estudiante.edu'
      AND s.motivo = 'Integrales definidas'
),
plan AS (
    INSERT INTO planes_estudio (sesion_id, dificultades)
    SELECT id, 'Dudas al aplicar el cambio de variable y determinar los nuevos límites de integración.'
    FROM sesion_target
    RETURNING id
)
INSERT INTO recursos_recomendados (plan_estudio_id, nombre, tipo, descripcion)
SELECT plan.id, v.nombre, v.tipo, v.descripcion
FROM plan, (VALUES
    ('Integración por sustitución paso a paso', 'Texto', 'Guía en PDF con ejemplos resueltos de integrales definidas.'),
    ('Canal Math2Me - Integrales Definidas',    'Video', 'Explicación detallada con 4 ejercicios clave.')
) AS v(nombre, tipo, descripcion);

WITH sesion_target AS (
    SELECT s.id
    FROM sesiones s
    JOIN tutores  t  ON s.tutor_id = t.id
    JOIN usuarios tu ON t.usuario_id = tu.id
    JOIN usuarios eu ON s.estudiante_id = eu.id
    WHERE tu.correo = 'sofia.hernandez@tutor.edu'
      AND eu.correo = 'luis.ramirez@estudiante.edu'
      AND s.motivo = 'Estructuras de datos: listas enlazadas'
),
plan AS (
    INSERT INTO planes_estudio (sesion_id, dificultades)
    SELECT id, 'Manejo de punteros al insertar y eliminar nodos en listas enlazadas simples.'
    FROM sesion_target
    RETURNING id
)
INSERT INTO recursos_recomendados (plan_estudio_id, nombre, tipo, descripcion)
SELECT plan.id, v.nombre, v.tipo, v.descripcion
FROM plan, (VALUES
    ('Visualizador de Listas Enlazadas (VisuAlgo)', 'Enlace', 'Animación interactiva de inserción y borrado de nodos.'),
    ('Guía práctica de Listas en Java',            'PDF',    'Código fuente comentado con implementación completa.')
) AS v(nombre, tipo, descripcion);

WITH sesion_target AS (
    SELECT s.id
    FROM sesiones s
    JOIN tutores  t  ON s.tutor_id = t.id
    JOIN usuarios tu ON t.usuario_id = tu.id
    JOIN usuarios eu ON s.estudiante_id = eu.id
    WHERE tu.correo = 'laura.jimenez@tutor.edu'
      AND eu.correo = 'maria.gonzalez@estudiante.edu'
      AND s.motivo = 'Estequiometría'
),
plan AS (
    INSERT INTO planes_estudio (sesion_id, dificultades)
    SELECT id, 'Cálculo de reactivo limitante y rendimiento porcentual de una reacción química.'
    FROM sesion_target
    RETURNING id
)
INSERT INTO recursos_recomendados (plan_estudio_id, nombre, tipo, descripcion)
SELECT plan.id, v.nombre, v.tipo, v.descripcion
FROM plan, (VALUES
    ('Reactivo Limitante Explicado', 'Video', 'Video explicativo con analogías cotidianas y problemas resueltos.'),
    ('Tabla de Pesos Moleculares y Fórmulas', 'PDF', 'Documento de referencia rápida.')
) AS v(nombre, tipo, descripcion);

-- =====================================================================
-- CALIFICACIONES DE SESIONES — FASE 2
-- Calificaciones asociadas a sesiones en estado 'atendida'
-- =====================================================================
INSERT INTO calificaciones_sesion (sesion_id, estrellas, comentario, fecha_creacion)
SELECT s.id, v.estrellas, v.comentario, NOW()
FROM (VALUES
    ('ana.martinez@estudiante.edu',   'carlos.gomez@tutor.edu', 'Repaso de derivadas', 5, 'Excelente dominio del tema y paciencia al resolver las derivadas.'),
    ('luis.ramirez@estudiante.edu',   'carlos.gomez@tutor.edu', 'Integrales definidas', 4, 'Buena sesión, quedaron claros los conceptos de integración por sustitución.'),
    ('pedro.castillo@estudiante.edu', 'carlos.gomez@tutor.edu', 'Límites y continuidad', 5, 'Muy claro y conciso.'),
    ('maria.gonzalez@estudiante.edu', 'laura.jimenez@tutor.edu', 'Estequiometría', 5, 'Muy recomendada la tutora.'),
    ('andres.molina@estudiante.edu',  'roberto.diaz@tutor.edu', 'Grammar: past tenses', 4, 'Buena pronunciación y dinámicas entretenidas.')
) AS v(est_correo, tut_correo, motivo, estrellas, comentario)
JOIN usuarios eu ON eu.correo = v.est_correo
JOIN usuarios tu ON tu.correo = v.tut_correo
JOIN tutores  t  ON t.usuario_id = tu.id
JOIN sesiones s  ON s.estudiante_id = eu.id AND s.tutor_id = t.id AND s.motivo = v.motivo AND s.estado = 'atendida';

-- =====================================================================
-- REPORTES / DENUNCIAS DE TUTORES — FASE 2
-- Denuncias asociadas a sesiones en estado 'atendida'
-- =====================================================================
INSERT INTO reportes_tutores (sesion_id, estudiante_id, tutor_id, categoria, motivo_detalle, estado, fecha_creacion)
SELECT s.id, eu.id, t.id, v.categoria, v.motivo_detalle, v.estado, NOW() - INTERVAL '1 day'
FROM (VALUES
    (
        'maria.gonzalez@estudiante.edu',
        'laura.jimenez@tutor.edu',
        'Reacciones ácido-base',
        'Incumplimiento de horario o asistencia',
        'La tutora ingresó con más de 20 minutos de retraso a la videollamada y finalizó la sesión antes de tiempo sin cubrir los puntos acordados.',
        'pendiente'
    )
) AS v(est_correo, tut_correo, motivo, categoria, motivo_detalle, estado)
JOIN usuarios eu ON eu.correo = v.est_correo
JOIN usuarios tu ON tu.correo = v.tut_correo
JOIN tutores  t  ON t.usuario_id = tu.id
JOIN sesiones s  ON s.estudiante_id = eu.id AND s.tutor_id = t.id AND s.motivo = v.motivo AND s.estado = 'atendida';