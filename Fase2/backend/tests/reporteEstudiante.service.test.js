// =====================================================================
// reporteEstudiante.service.test.js — Pruebas unitarias para el servicio
// de reportes/denuncias de estudiantes por tutores (EduConnect - Fase 2 · HU-045)
// =====================================================================

const {
  CATEGORIAS_VALIDAS,
  registrarReporteEstudiante
} = require('../src/services/reporteEstudiante.service');
const db = require('../src/config/db');

jest.mock('../src/config/db');

describe('reporteEstudiante.service - Pruebas Unitarias de Reportes de Estudiantes', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Constantes y Categorías Predefinidas', () => {
    test('Debe contener las categorías requeridas por la especificación de HU-045', () => {
      expect(CATEGORIAS_VALIDAS).toContain('Conducta inapropiada');
      expect(CATEGORIAS_VALIDAS).toContain('Falsificación de documentos');
      expect(CATEGORIAS_VALIDAS).toContain('Agresión verbal o física');
      expect(CATEGORIAS_VALIDAS).toContain('Robo o daño a las instalaciones');
    });
  });

  describe('registrarReporteEstudiante - Validaciones y Almacenamiento', () => {
    test('TC-REP-01: Debe registrar exitosamente un reporte para una sesión atendida', async () => {
      db.query
        .mockResolvedValueOnce({
          rows: [{ id: 10, estudiante_id: 1, tutor_id: 2, estado: 'atendida' }]
        })
        .mockResolvedValueOnce({ rows: [] })
        .mockResolvedValueOnce({
          rows: [{
            id: 1,
            sesion_id: 10,
            estudiante_id: 1,
            tutor_id: 2,
            categoria: 'Conducta inapropiada',
            motivo_detalle: 'El estudiante interrumpió la sesión repetidamente de forma irrespetuosa.',
            estado: 'pendiente',
            fecha_creacion: '2026-10-04T21:00:00.000Z'
          }]
        });

      const result = await registrarReporteEstudiante(
        10,
        2,
        'Conducta inapropiada',
        'El estudiante interrumpió la sesión repetidamente de forma irrespetuosa.'
      );

      expect(result.ok).toBe(true);
      expect(result.statusCode).toBe(201);
      expect(result.data.id).toBe(1);
      expect(result.data.estado).toBe('pendiente');
      expect(result.data.categoria).toBe('Conducta inapropiada');
    });

    test('TC-REP-02: Debe fallar con 400 si el sesion_id es inválido', async () => {
      const result = await registrarReporteEstudiante('invalido', 2, 'Conducta inapropiada', 'Motivo suficientemente largo.');
      expect(result.ok).toBe(false);
      expect(result.statusCode).toBe(400);
      expect(result.error).toMatch(/número entero positivo/i);
    });

    test('TC-REP-03: Debe fallar con 400 si la categoría no pertenece a la lista predefinida', async () => {
      const result = await registrarReporteEstudiante(10, 2, 'CategoriaInexistente', 'Explicación con suficiente longitud.');
      expect(result.ok).toBe(false);
      expect(result.statusCode).toBe(400);
      expect(result.error).toMatch(/Categoría inválida/i);
    });

    test('TC-REP-04: Debe fallar con 400 si la explicación del motivo tiene menos de 15 caracteres', async () => {
      const result = await registrarReporteEstudiante(10, 2, 'Conducta inapropiada', 'Muy corto');
      expect(result.ok).toBe(false);
      expect(result.statusCode).toBe(400);
      expect(result.error).toMatch(/al menos 15 caracteres/i);
    });

    test('TC-REP-05: Debe fallar con 400 si la explicación del motivo excede los 2000 caracteres', async () => {
      const motivoLargo = 'a'.repeat(2001);
      const result = await registrarReporteEstudiante(10, 2, 'Conducta inapropiada', motivoLargo);
      expect(result.ok).toBe(false);
      expect(result.statusCode).toBe(400);
      expect(result.error).toMatch(/no puede exceder los 2000 caracteres/i);
    });

    test('TC-REP-06: Debe fallar con 404 si la sesión no existe en la base de datos', async () => {
      db.query.mockResolvedValueOnce({ rows: [] });

      const result = await registrarReporteEstudiante(999, 2, 'Conducta inapropiada', 'Explicación detallada del reporte.');
      expect(result.ok).toBe(false);
      expect(result.statusCode).toBe(404);
      expect(result.error).toMatch(/Sesión no encontrada/i);
    });

    test('TC-REP-07: Debe fallar con 403 si el tutor autenticado no es el dueño de la sesión', async () => {
      db.query.mockResolvedValueOnce({
        rows: [{ id: 10, estudiante_id: 1, tutor_id: 2, estado: 'atendida' }]
      });

      const result = await registrarReporteEstudiante(10, 99, 'Conducta inapropiada', 'Explicación detallada del reporte.');
      expect(result.ok).toBe(false);
      expect(result.statusCode).toBe(403);
      expect(result.error).toMatch(/No tienes permiso para reportar/i);
    });

    test('TC-REP-08: Debe fallar con 400 si la sesión está en estado pendiente (activa)', async () => {
      db.query.mockResolvedValueOnce({
        rows: [{ id: 10, estudiante_id: 1, tutor_id: 2, estado: 'pendiente' }]
      });

      const result = await registrarReporteEstudiante(10, 2, 'Agresión verbal o física', 'Explicación detallada del reporte.');
      expect(result.ok).toBe(false);
      expect(result.statusCode).toBe(400);
      expect(result.error).toMatch(/pendiente o activa/i);
    });

    test('TC-REP-09: Debe fallar con 400 si la sesión está cancelada por estudiante o tutor', async () => {
      db.query.mockResolvedValueOnce({
        rows: [{ id: 10, estudiante_id: 1, tutor_id: 2, estado: 'cancelada_tutor' }]
      });

      const result = await registrarReporteEstudiante(10, 2, 'Agresión verbal o física', 'Explicación detallada del reporte.');
      expect(result.ok).toBe(false);
      expect(result.statusCode).toBe(400);
      expect(result.error).toMatch(/fue cancelada/i);
    });

    test('TC-REP-10: Debe fallar con 409 si la sesión ya cuenta con un reporte previo', async () => {
      db.query
        .mockResolvedValueOnce({
          rows: [{ id: 10, estudiante_id: 1, tutor_id: 2, estado: 'atendida' }]
        })
        .mockResolvedValueOnce({
          rows: [{ id: 1, sesion_id: 10 }]
        });

      const result = await registrarReporteEstudiante(10, 2, 'Robo o daño a las instalaciones', 'Segundo reporte sobre la misma sesión atendida.');
      expect(result.ok).toBe(false);
      expect(result.statusCode).toBe(409);
      expect(result.error).toMatch(/ya cuenta con un reporte/i);
    });
  });
});
