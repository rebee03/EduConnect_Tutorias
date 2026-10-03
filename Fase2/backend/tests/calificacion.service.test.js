// =====================================================================
// calificacion.service.test.js — Tests unitarios para el servicio de calificaciones (Fase 2)
// =====================================================================

const {
  registrarCalificacion,
  obtenerEstadisticasTutor
} = require('../src/services/calificacion.service');
const db = require('../src/config/db');

jest.mock('../src/config/db');

describe('calificacion.service - Pruebas de Registro y Estadísticas', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('registrarCalificacion - Validaciones de Estrellas y Comentarios', () => {
    test('TC-01: debe registrar exitosamente una calificación de 5 estrellas con comentario', async () => {
      // 1. Sesión existe y es 'atendida'
      db.query
        .mockResolvedValueOnce({
          rows: [{ id: 10, estudiante_id: 1, tutor_id: 2, estado: 'atendida' }]
        })
        // 2. No tiene calificación previa
        .mockResolvedValueOnce({ rows: [] })
        // 3. Inserción exitosa
        .mockResolvedValueOnce({
          rows: [{
            id: 1,
            sesion_id: 10,
            estrellas: 5,
            comentario: 'Excelente tutoría y explicación.',
            fecha_creacion: '2026-10-02T20:00:00.000Z'
          }]
        });

      const result = await registrarCalificacion(10, 1, 5, 'Excelente tutoría y explicación.');

      expect(result.ok).toBe(true);
      expect(result.statusCode).toBe(201);
      expect(result.data.estrellas).toBe(5);
      expect(result.data.comentario).toBe('Excelente tutoría y explicación.');
    });

    test('TC-02: debe registrar exitosamente una calificación de 0 estrellas sin comentario', async () => {
      db.query
        .mockResolvedValueOnce({
          rows: [{ id: 11, estudiante_id: 1, tutor_id: 2, estado: 'atendida' }]
        })
        .mockResolvedValueOnce({ rows: [] })
        .mockResolvedValueOnce({
          rows: [{
            id: 2,
            sesion_id: 11,
            estrellas: 0,
            comentario: null,
            fecha_creacion: '2026-10-02T20:00:00.000Z'
          }]
        });

      const result = await registrarCalificacion(11, 1, 0, null);

      expect(result.ok).toBe(true);
      expect(result.statusCode).toBe(201);
      expect(result.data.estrellas).toBe(0);
      expect(result.data.comentario).toBeNull();
    });

    test('TC-03: debe fallar si las estrellas superan el máximo permitido (> 5)', async () => {
      const result = await registrarCalificacion(10, 1, 6, 'Comentario');

      expect(result.ok).toBe(false);
      expect(result.statusCode).toBe(400);
      expect(result.error).toMatch(/entre 0 y 5/i);
    });

    test('TC-04: debe fallar si las estrellas son negativas (< 0)', async () => {
      const result = await registrarCalificacion(10, 1, -1, 'Comentario');

      expect(result.ok).toBe(false);
      expect(result.statusCode).toBe(400);
      expect(result.error).toMatch(/entre 0 y 5/i);
    });

    test('TC-05: debe fallar si las estrellas no son un número entero', async () => {
      const result = await registrarCalificacion(10, 1, 4.5, 'Comentario');

      expect(result.ok).toBe(false);
      expect(result.statusCode).toBe(400);
      expect(result.error).toMatch(/número entero entre 0 y 5/i);
    });

    test('TC-06: debe fallar si el comentario excede los 500 caracteres', async () => {
      const comentarioLargo = 'a'.repeat(501);
      const result = await registrarCalificacion(10, 1, 4, comentarioLargo);

      expect(result.ok).toBe(false);
      expect(result.statusCode).toBe(400);
      expect(result.error).toMatch(/no puede exceder los 500 caracteres/i);
    });
  });

  describe('registrarCalificacion - Reglas de Negocio y Restricciones de Estado', () => {
    test('TC-07: debe fallar con 404 si la sesión no existe', async () => {
      db.query.mockResolvedValueOnce({ rows: [] });

      const result = await registrarCalificacion(999, 1, 5, 'Excelente');

      expect(result.ok).toBe(false);
      expect(result.statusCode).toBe(404);
      expect(result.error).toMatch(/sesión no encontrada/i);
    });

    test('TC-08: debe fallar con 403 si el estudiante que califica no es el dueño de la sesión', async () => {
      db.query.mockResolvedValueOnce({
        rows: [{ id: 10, estudiante_id: 2, tutor_id: 1, estado: 'atendida' }]
      });

      const result = await registrarCalificacion(10, 1, 5, 'Excelente'); // estudianteId 1 != 2

      expect(result.ok).toBe(false);
      expect(result.statusCode).toBe(403);
      expect(result.error).toMatch(/no tienes permiso/i);
    });

    test('TC-09 (Criterio 2): debe fallar con 400 si la sesión está en estado "pendiente" (activa)', async () => {
      db.query.mockResolvedValueOnce({
        rows: [{ id: 10, estudiante_id: 1, tutor_id: 1, estado: 'pendiente' }]
      });

      const result = await registrarCalificacion(10, 1, 5, 'Excelente');

      expect(result.ok).toBe(false);
      expect(result.statusCode).toBe(400);
      expect(result.error).toMatch(/pendiente o activa/i);
    });

    test('TC-10 (Criterio 2): debe fallar con 400 si la sesión fue cancelada por el estudiante', async () => {
      db.query.mockResolvedValueOnce({
        rows: [{ id: 10, estudiante_id: 1, tutor_id: 1, estado: 'cancelada_estudiante' }]
      });

      const result = await registrarCalificacion(10, 1, 5, 'Excelente');

      expect(result.ok).toBe(false);
      expect(result.statusCode).toBe(400);
      expect(result.error).toMatch(/sesión que fue cancelada/i);
    });

    test('TC-11 (Criterio 2): debe fallar con 400 si la sesión fue cancelada por el tutor', async () => {
      db.query.mockResolvedValueOnce({
        rows: [{ id: 10, estudiante_id: 1, tutor_id: 1, estado: 'cancelada_tutor' }]
      });

      const result = await registrarCalificacion(10, 1, 5, 'Excelente');

      expect(result.ok).toBe(false);
      expect(result.statusCode).toBe(400);
      expect(result.error).toMatch(/sesión que fue cancelada/i);
    });

    test('TC-12: debe fallar con 409 si la sesión ya fue calificada previamente', async () => {
      db.query
        .mockResolvedValueOnce({
          rows: [{ id: 10, estudiante_id: 1, tutor_id: 1, estado: 'atendida' }]
        })
        .mockResolvedValueOnce({
          rows: [{ id: 1, sesion_id: 10 }] // Ya existe
        });

      const result = await registrarCalificacion(10, 1, 5, 'Segunda calificación');

      expect(result.ok).toBe(false);
      expect(result.statusCode).toBe(409);
      expect(result.error).toMatch(/ya ha sido calificada/i);
    });
  });

  describe('obtenerEstadisticasTutor - Métricas Globales del Tutor', () => {
    test('TC-13 (Criterio 3): debe calcular correctamente el promedio, conteo y distribución de estrellas', async () => {
      db.query
        .mockResolvedValueOnce({
          rows: [{
            total_calificaciones: 4,
            calificacion_promedio: 4.5,
            sesiones_atendidas: 5,
            estrellas_5: 2,
            estrellas_4: 2,
            estrellas_3: 0,
            estrellas_2: 0,
            estrellas_1: 0,
            estrellas_0: 0
          }]
        })
        .mockResolvedValueOnce({
          rows: [
            { estrellas: 5, comentario: 'Excelente tutor', fecha: '2026-10-01', materia: 'Matemática', estudiante_nombre: 'Ana' },
            { estrellas: 4, comentario: 'Buena sesión', fecha: '2026-09-28', materia: 'Matemática', estudiante_nombre: 'Luis' }
          ]
        });

      const result = await obtenerEstadisticasTutor(1);

      expect(result.ok).toBe(true);
      expect(result.data.resumen.calificacion_promedio).toBe(4.5);
      expect(result.data.resumen.total_calificaciones).toBe(4);
      expect(result.data.distribucion.estrellas_5).toBe(2);
      expect(result.data.distribucion.estrellas_4).toBe(2);
      expect(result.data.ultimas_resenas).toHaveLength(2);
    });
  });
});
