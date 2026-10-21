// =====================================================================
// calificacionEstudiante.service.test.js — Tests unitarios para el
// servicio de calificación del estudiante por el tutor (Fase 2 · HU-044)
// =====================================================================

const {
  registrarCalificacionEstudiante
} = require('../src/services/calificacionEstudiante.service');
const db = require('../src/config/db');

jest.mock('../src/config/db');

describe('calificacionEstudiante.service - Pruebas de Registro', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('registrarCalificacionEstudiante - Validaciones de Estrellas y Comentarios', () => {
    test('TC-01: debe registrar exitosamente una calificación de 5 estrellas con comentario', async () => {
      db.query
        .mockResolvedValueOnce({
          rows: [{ id: 10, estudiante_id: 1, tutor_id: 2, estado: 'atendida' }]
        })
        .mockResolvedValueOnce({ rows: [] })
        .mockResolvedValueOnce({
          rows: [{
            id: 1,
            sesion_id: 10,
            estrellas: 5,
            comentario: 'Estudiante muy participativo.',
            fecha_creacion: '2026-10-02T20:00:00.000Z'
          }]
        });

      const result = await registrarCalificacionEstudiante(10, 2, 5, 'Estudiante muy participativo.');

      expect(result.ok).toBe(true);
      expect(result.statusCode).toBe(201);
      expect(result.data.estrellas).toBe(5);
      expect(result.data.comentario).toBe('Estudiante muy participativo.');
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

      const result = await registrarCalificacionEstudiante(11, 2, 0, null);

      expect(result.ok).toBe(true);
      expect(result.statusCode).toBe(201);
      expect(result.data.estrellas).toBe(0);
      expect(result.data.comentario).toBeNull();
    });

    test('TC-03: debe fallar si las estrellas superan el máximo permitido (> 5)', async () => {
      const result = await registrarCalificacionEstudiante(10, 2, 6, 'Comentario');

      expect(result.ok).toBe(false);
      expect(result.statusCode).toBe(400);
      expect(result.error).toMatch(/entre 0 y 5/i);
    });

    test('TC-04: debe fallar si las estrellas son negativas (< 0)', async () => {
      const result = await registrarCalificacionEstudiante(10, 2, -1, 'Comentario');

      expect(result.ok).toBe(false);
      expect(result.statusCode).toBe(400);
      expect(result.error).toMatch(/entre 0 y 5/i);
    });

    test('TC-05: debe fallar si las estrellas no son un número entero', async () => {
      const result = await registrarCalificacionEstudiante(10, 2, 4.5, 'Comentario');

      expect(result.ok).toBe(false);
      expect(result.statusCode).toBe(400);
      expect(result.error).toMatch(/número entero entre 0 y 5/i);
    });

    test('TC-06: debe fallar si el comentario excede los 500 caracteres', async () => {
      const comentarioLargo = 'a'.repeat(501);
      const result = await registrarCalificacionEstudiante(10, 2, 4, comentarioLargo);

      expect(result.ok).toBe(false);
      expect(result.statusCode).toBe(400);
      expect(result.error).toMatch(/no puede exceder los 500 caracteres/i);
    });
  });

  describe('registrarCalificacionEstudiante - Reglas de Negocio y Restricciones de Estado', () => {
    test('TC-07: debe fallar con 404 si la sesión no existe', async () => {
      db.query.mockResolvedValueOnce({ rows: [] });

      const result = await registrarCalificacionEstudiante(999, 2, 5, 'Excelente');

      expect(result.ok).toBe(false);
      expect(result.statusCode).toBe(404);
      expect(result.error).toMatch(/sesión no encontrada/i);
    });

    test('TC-08: debe fallar con 403 si el tutor que califica no es el dueño de la sesión', async () => {
      db.query.mockResolvedValueOnce({
        rows: [{ id: 10, estudiante_id: 1, tutor_id: 2, estado: 'atendida' }]
      });

      const result = await registrarCalificacionEstudiante(10, 99, 5, 'Excelente'); // tutorId 99 != 2

      expect(result.ok).toBe(false);
      expect(result.statusCode).toBe(403);
      expect(result.error).toMatch(/no tienes permiso/i);
    });

    test('TC-09: debe fallar con 400 si la sesión está en estado "pendiente" (activa)', async () => {
      db.query.mockResolvedValueOnce({
        rows: [{ id: 10, estudiante_id: 1, tutor_id: 2, estado: 'pendiente' }]
      });

      const result = await registrarCalificacionEstudiante(10, 2, 5, 'Excelente');

      expect(result.ok).toBe(false);
      expect(result.statusCode).toBe(400);
      expect(result.error).toMatch(/pendiente o activa/i);
    });

    test('TC-10: debe fallar con 400 si la sesión fue cancelada por el estudiante', async () => {
      db.query.mockResolvedValueOnce({
        rows: [{ id: 10, estudiante_id: 1, tutor_id: 2, estado: 'cancelada_estudiante' }]
      });

      const result = await registrarCalificacionEstudiante(10, 2, 5, 'Excelente');

      expect(result.ok).toBe(false);
      expect(result.statusCode).toBe(400);
      expect(result.error).toMatch(/sesión que fue cancelada/i);
    });

    test('TC-11: debe fallar con 400 si la sesión fue cancelada por el tutor', async () => {
      db.query.mockResolvedValueOnce({
        rows: [{ id: 10, estudiante_id: 1, tutor_id: 2, estado: 'cancelada_tutor' }]
      });

      const result = await registrarCalificacionEstudiante(10, 2, 5, 'Excelente');

      expect(result.ok).toBe(false);
      expect(result.statusCode).toBe(400);
      expect(result.error).toMatch(/sesión que fue cancelada/i);
    });

    test('TC-12: debe fallar con 409 si la sesión ya fue calificada previamente', async () => {
      db.query
        .mockResolvedValueOnce({
          rows: [{ id: 10, estudiante_id: 1, tutor_id: 2, estado: 'atendida' }]
        })
        .mockResolvedValueOnce({
          rows: [{ id: 1, sesion_id: 10 }] // Ya existe
        });

      const result = await registrarCalificacionEstudiante(10, 2, 5, 'Segunda calificación');

      expect(result.ok).toBe(false);
      expect(result.statusCode).toBe(409);
      expect(result.error).toMatch(/ya ha sido calificada/i);
    });
  });
});
