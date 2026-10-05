// =====================================================================
// reporteTutor.service.test.js — Pruebas unitarias para el servicio
// de reportes/denuncias de tutores por estudiantes (EduConnect - Fase 2)
// =====================================================================

const {
  CATEGORIAS_VALIDAS,
  registrarReporteTutor,
  obtenerReportesAdmin,
  obtenerDetalleReporte,
  resolverReporteTutor
} = require('../src/services/reporteTutor.service');
const db = require('../src/config/db');
const { enviarCorreoBaja } = require('../src/services/notificacionesCuenta.service');

jest.mock('../src/config/db');
jest.mock('../src/services/notificacionesCuenta.service');

describe('reporteTutor.service - Pruebas Unitarias de Reportes de Tutores', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Constantes y Categorías Predefinidas', () => {
    test('Debe contener las categorías requeridas por el grupo y especificación', () => {
      expect(CATEGORIAS_VALIDAS).toContain('Ética y profesionalismo');
      expect(CATEGORIAS_VALIDAS).toContain('Negligencia académica');
      expect(CATEGORIAS_VALIDAS).toContain('Abuso y conducta inapropiada');
      expect(CATEGORIAS_VALIDAS).toContain('Falsificación de información');
      expect(CATEGORIAS_VALIDAS).toContain('Incumplimiento de horario o asistencia');
    });
  });

  describe('registrarReporteTutor - Validaciones y Almacenamiento', () => {
    test('TC-REP-01: Debe registrar exitosamente un reporte para una sesión atendida', async () => {
      // 1. Mock consulta de sesión (existe y es 'atendida')
      db.query
        .mockResolvedValueOnce({
          rows: [{ id: 10, estudiante_id: 1, tutor_id: 2, estado: 'atendida' }]
        })
        // 2. Mock verificación de reporte previo (no existe)
        .mockResolvedValueOnce({ rows: [] })
        // 3. Mock inserción exitosa
        .mockResolvedValueOnce({
          rows: [{
            id: 1,
            sesion_id: 10,
            estudiante_id: 1,
            tutor_id: 2,
            categoria: 'Ética y profesionalismo',
            motivo_detalle: 'El tutor utilizó lenguaje inapropiado durante la sesión virtual.',
            estado: 'pendiente',
            fecha_creacion: '2026-10-04T21:00:00.000Z'
          }]
        });

      const result = await registrarReporteTutor(
        10,
        1,
        'Ética y profesionalismo',
        'El tutor utilizó lenguaje inapropiado durante la sesión virtual.'
      );

      expect(result.ok).toBe(true);
      expect(result.statusCode).toBe(201);
      expect(result.data.id).toBe(1);
      expect(result.data.estado).toBe('pendiente');
      expect(result.data.categoria).toBe('Ética y profesionalismo');
    });

    test('TC-REP-02: Debe fallar con 400 si el sesion_id es inválido', async () => {
      const result = await registrarReporteTutor('invalido', 1, 'Ética y profesionalismo', 'Motivo suficientemente largo.');
      expect(result.ok).toBe(false);
      expect(result.statusCode).toBe(400);
      expect(result.error).toMatch(/número entero positivo/i);
    });

    test('TC-REP-03: Debe fallar con 400 si la categoría no pertenece a la lista predefinida', async () => {
      const result = await registrarReporteTutor(10, 1, 'CategoriaInexistente', 'Explicación con suficiente longitud.');
      expect(result.ok).toBe(false);
      expect(result.statusCode).toBe(400);
      expect(result.error).toMatch(/Categoría inválida/i);
    });

    test('TC-REP-04: Debe fallar con 400 si la explicación del motivo tiene menos de 15 caracteres', async () => {
      const result = await registrarReporteTutor(10, 1, 'Ética y profesionalismo', 'Muy corto');
      expect(result.ok).toBe(false);
      expect(result.statusCode).toBe(400);
      expect(result.error).toMatch(/al menos 15 caracteres/i);
    });

    test('TC-REP-05: Debe fallar con 400 si la explicación del motivo excede los 2000 caracteres', async () => {
      const motivoLargo = 'a'.repeat(2001);
      const result = await registrarReporteTutor(10, 1, 'Ética y profesionalismo', motivoLargo);
      expect(result.ok).toBe(false);
      expect(result.statusCode).toBe(400);
      expect(result.error).toMatch(/no puede exceder los 2000 caracteres/i);
    });

    test('TC-REP-06: Debe fallar con 404 si la sesión no existe en la base de datos', async () => {
      db.query.mockResolvedValueOnce({ rows: [] });

      const result = await registrarReporteTutor(999, 1, 'Ética y profesionalismo', 'Explicación detallada del reporte.');
      expect(result.ok).toBe(false);
      expect(result.statusCode).toBe(404);
      expect(result.error).toMatch(/Sesión no encontrada/i);
    });

    test('TC-REP-07: Debe fallar con 403 si el usuario autenticado no es el estudiante de la sesión', async () => {
      db.query.mockResolvedValueOnce({
        rows: [{ id: 10, estudiante_id: 2, tutor_id: 1, estado: 'atendida' }]
      });

      const result = await registrarReporteTutor(10, 1, 'Ética y profesionalismo', 'Explicación detallada del reporte.');
      expect(result.ok).toBe(false);
      expect(result.statusCode).toBe(403);
      expect(result.error).toMatch(/No tienes permiso para reportar/i);
    });

    test('TC-REP-08: Debe fallar con 400 si la sesión está en estado pendiente (activa)', async () => {
      db.query.mockResolvedValueOnce({
        rows: [{ id: 10, estudiante_id: 1, tutor_id: 2, estado: 'pendiente' }]
      });

      const result = await registrarReporteTutor(10, 1, 'Negligencia académica', 'Explicación detallada del reporte.');
      expect(result.ok).toBe(false);
      expect(result.statusCode).toBe(400);
      expect(result.error).toMatch(/pendiente o activa/i);
    });

    test('TC-REP-09: Debe fallar con 400 si la sesión está cancelada por estudiante o tutor', async () => {
      db.query.mockResolvedValueOnce({
        rows: [{ id: 10, estudiante_id: 1, tutor_id: 2, estado: 'cancelada_estudiante' }]
      });

      const result = await registrarReporteTutor(10, 1, 'Negligencia académica', 'Explicación detallada del reporte.');
      expect(result.ok).toBe(false);
      expect(result.statusCode).toBe(400);
      expect(result.error).toMatch(/fue cancelada/i);
    });

    test('TC-REP-10: Debe fallar con 409 si la sesión ya fue reportada previamente', async () => {
      db.query
        .mockResolvedValueOnce({
          rows: [{ id: 10, estudiante_id: 1, tutor_id: 2, estado: 'atendida' }]
        })
        .mockResolvedValueOnce({
          rows: [{ id: 5 }] // Ya existe reporte previo
        });

      const result = await registrarReporteTutor(10, 1, 'Abuso y conducta inapropiada', 'Explicación detallada del reporte.');
      expect(result.ok).toBe(false);
      expect(result.statusCode).toBe(409);
      expect(result.error).toMatch(/ya cuenta con un reporte registrado/i);
    });
  });

  describe('obtenerReportesAdmin y obtenerDetalleReporte', () => {
    test('TC-REP-11: Debe retornar la lista de reportes para el administrador', async () => {
      const mockList = [
        {
          id: 1,
          sesion_id: 10,
          categoria: 'Ética y profesionalismo',
          motivo_detalle: 'Comportamiento no profesional.',
          estado: 'pendiente',
          estudiante: { id: 1, nombre: 'Ana', apellido: 'Martínez' },
          tutor: { id: 2, nombre: 'Carlos', apellido: 'Gómez' }
        }
      ];

      db.query.mockResolvedValueOnce({ rows: mockList });

      const result = await obtenerReportesAdmin({ estado: 'pendiente' });
      expect(result.ok).toBe(true);
      expect(result.statusCode).toBe(200);
      expect(result.data.length).toBe(1);
      expect(result.data[0].categoria).toBe('Ética y profesionalismo');
    });

    test('TC-REP-12: Debe obtener el detalle de un reporte por ID', async () => {
      db.query.mockResolvedValueOnce({
        rows: [{
          id: 1,
          sesion_id: 10,
          categoria: 'Falsificación de información',
          motivo_detalle: 'Información incorrecta provista por el tutor.',
          estado: 'pendiente'
        }]
      });

      const result = await obtenerDetalleReporte(1);
      expect(result.ok).toBe(true);
      expect(result.statusCode).toBe(200);
      expect(result.data.id).toBe(1);
    });

    test('TC-REP-13: Debe retornar 404 al consultar un reporte inexistente', async () => {
      db.query.mockResolvedValueOnce({ rows: [] });

      const result = await obtenerDetalleReporte(999);
      expect(result.ok).toBe(false);
      expect(result.statusCode).toBe(404);
      expect(result.error).toMatch(/Reporte no encontrado/i);
    });
  });

  describe('resolverReporteTutor - Acciones Administrativas', () => {
    test('TC-REP-14: Debe resolver un reporte sin dar de baja al tutor si la acción es "advertencia"', async () => {
      db.query
        // 1. Buscar reporte
        .mockResolvedValueOnce({
          rows: [{
            id: 1,
            tutor_id: 2,
            tutor_usuario_id: 15,
            tutor_estado: 'aprobado'
          }]
        })
        // 2. Update reporte
        .mockResolvedValueOnce({
          rows: [{
            id: 1,
            estado: 'resuelto',
            resolucion_admin: 'Se envió un llamado de atención formal al tutor.',
            accion_tomada: 'advertencia'
          }]
        });

      const result = await resolverReporteTutor({
        reporteId: 1,
        administradorId: 99,
        nuevoEstado: 'resuelto',
        resolucionAdmin: 'Se envió un llamado de atención formal al tutor.',
        accion: 'advertencia'
      });

      expect(result.ok).toBe(true);
      expect(result.statusCode).toBe(200);
      expect(result.data.reporte.estado).toBe('resuelto');
      expect(result.data.tutor_dado_de_baja).toBe(false);
      expect(enviarCorreoBaja).not.toHaveBeenCalled();
    });

    test('TC-REP-15: Debe dar de baja al tutor e invocar el envío de correo de baja cuando accion="dar_de_baja"', async () => {
      enviarCorreoBaja.mockResolvedValueOnce({ ok: true });

      db.query
        // 1. Buscar reporte
        .mockResolvedValueOnce({
          rows: [{
            id: 1,
            tutor_id: 2,
            tutor_usuario_id: 15,
            tutor_nombre: 'Carlos',
            tutor_apellido: 'Gómez',
            tutor_correo: 'carlos@tutor.edu',
            tutor_estado: 'aprobado'
          }]
        })
        // 2. Update tutor a 'inactivo'
        .mockResolvedValueOnce({
          rows: [{
            id: 15,
            nombre: 'Carlos',
            apellido: 'Gómez',
            correo: 'carlos@tutor.edu',
            estado_aprobacion: 'inactivo'
          }]
        })
        // 3. Update reporte a 'resuelto'
        .mockResolvedValueOnce({
          rows: [{
            id: 1,
            estado: 'resuelto',
            resolucion_admin: 'Conducta grave constatada. Se procede con la baja definitiva.',
            accion_tomada: 'dar_de_baja'
          }]
        });

      const result = await resolverReporteTutor({
        reporteId: 1,
        administradorId: 99,
        nuevoEstado: 'resuelto',
        resolucionAdmin: 'Conducta grave constatada. Se procede con la baja definitiva.',
        accion: 'dar_de_baja'
      });

      expect(result.ok).toBe(true);
      expect(result.statusCode).toBe(200);
      expect(result.data.tutor_dado_de_baja).toBe(true);
      expect(enviarCorreoBaja).toHaveBeenCalledWith(
        expect.objectContaining({ correo: 'carlos@tutor.edu' }),
        'Conducta grave constatada. Se procede con la baja definitiva.'
      );
    });
  });
});
