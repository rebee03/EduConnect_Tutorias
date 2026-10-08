const {
  calcularEficienciaTutorias,
  obtenerDatosEstudiantes,
  obtenerDatosTutores,
  analizarRegistros,
} = require('../services/reportes.service');
const db = require('../config/db');

jest.mock('../config/db');

describe('reportes.service - Sprint 2', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // =====================================================================
  // Test 1: Cálculo de tasa de asistencia en eficiencia de tutorías
  // =====================================================================
  describe('calcularEficienciaTutorias - tasa de asistencia', () => {
    test('debe calcular correctamente tasa de asistencia', async () => {
      db.query
        .mockResolvedValueOnce({ rows: [{ tasa: 94.2 }] })
        .mockResolvedValueOnce({ rows: [{ programadas: '156', completadas: '147', canceladas: '9' }] })
        .mockResolvedValueOnce({ rows: [{ materia: 'Matemáticas', count: '42' }] })
        .mockResolvedValueOnce({ rows: [{ id: 1, nombre: 'Carlos', apellido: 'López', especialidad: 'Matemáticas', sesiones: '18', calificacion: 4.7 }] });

      const resultado = await calcularEficienciaTutorias();

      expect(resultado.ok).toBe(true);
      expect(resultado.data.metricas_generales.tasa_asistencia).toBe(94.2);
      expect(resultado.data.metricas_generales.sesiones_programadas).toBe(156);
      expect(resultado.data.metricas_generales.sesiones_completadas).toBe(147);
      expect(db.query).toHaveBeenCalledTimes(4);
    });
  });

  // =====================================================================
  // Test 2: Filtro de fechas en reporte de estudiantes
  // =====================================================================
  describe('obtenerDatosEstudiantes - filtro de fechas', () => {
    test('debe retornar solo estudiantes registrados en rango de fechas', async () => {
      const mockEstudiantes = [
        {
          id: 1,
          nombre: 'Juan',
          apellido: 'Pérez',
          correo: 'juan@example.com',
          carnet_id: '202201234',
          estado_aprobacion: 'aprobado',
          fecha_registro: '2024-09-15',
          sesiones_completadas: '5',
          promedio_calificacion: '85.5',
          ultima_actividad: '2024-10-06',
        },
      ];

      db.query
        .mockResolvedValueOnce({ rows: [{ total: '1' }] })
        .mockResolvedValueOnce({ rows: mockEstudiantes });

      const resultado = await obtenerDatosEstudiantes({
        fecha_inicio: '2024-09-01',
        fecha_fin: '2024-09-30',
      });

      expect(resultado.ok).toBe(true);
      expect(resultado.total).toBe(1);
      expect(resultado.data).toHaveLength(1);
      expect(resultado.data[0].fecha_registro).toContain('2024-09');
    });
  });

  // =====================================================================
  // Test 3: Obtención de datos de tutores sin errores de formato
  // =====================================================================
  describe('obtenerDatosTutores - formato de datos', () => {
    test('debe retornar datos de tutores con formato correcto', async () => {
      const mockTutores = [
        {
          id: 1,
          nombre: 'Carlos',
          apellido: 'López',
          correo: 'carlos@example.com',
          especialidad: 'Matemáticas',
          sesiones_completadas: '18',
          calificacion_promedio: '4.7',
        },
        {
          id: 2,
          nombre: 'María',
          apellido: 'González',
          correo: 'maria@example.com',
          especialidad: 'Inglés',
          sesiones_completadas: '12',
          calificacion_promedio: '4.5',
        },
      ];

      db.query
        .mockResolvedValueOnce({ rows: [{ total: '2' }] })
        .mockResolvedValueOnce({ rows: mockTutores });

      const resultado = await obtenerDatosTutores();

      expect(resultado.ok).toBe(true);
      expect(resultado.total).toBe(2);
      expect(resultado.data).toHaveLength(2);
      expect(resultado.data[0].sesiones_completadas).toBe(18);
      expect(resultado.data[1].calificacion_promedio).toBe(4.7);
    });
  });

  // =====================================================================
  // Test 4: Cálculo de tasa de rechazo en análisis de registros
  // =====================================================================
  describe('analizarRegistros - tasa de rechazo', () => {
    test('debe calcular correctamente tasa de rechazo', async () => {
      db.query
        .mockResolvedValueOnce({ rows: [
          { total_registros: '100', total_aprobados: '88', total_rechazados: '12' }
        ] })
        .mockResolvedValueOnce({ rows: [
          { fecha: '2024-09-01', registros: '5', aprobados: '4', rechazados: '1' },
          { fecha: '2024-09-02', registros: '6', aprobados: '5', rechazados: '1' },
        ] })
        .mockResolvedValueOnce({ rows: [
          { registrados: '100', pendientes: '0', aprobados: '88', rechazados: '12' }
        ] });

      const resultado = await analizarRegistros();

      expect(resultado.ok).toBe(true);
      expect(resultado.data.resumen.total_registros).toBe(100);
      expect(resultado.data.resumen.total_aprobados).toBe(88);
      expect(resultado.data.resumen.total_rechazados).toBe(12);
      expect(resultado.data.resumen.tasa_rechazo).toBe(12);
      expect(resultado.data.embudo_registros.conversion_rate).toBe(88);
    });
  });

  // =====================================================================
  // Test 5: Análisis de registros con paginación y filtros
  // =====================================================================
  describe('analizarRegistros - embudo de conversión', () => {
    test('debe retornar embudo de registros correcto', async () => {
      db.query
        .mockResolvedValueOnce({ rows: [
          { total_registros: '124', total_aprobados: '110', total_rechazados: '14' }
        ] })
        .mockResolvedValueOnce({ rows: [
          { fecha: '2024-09-01', registros: '8', aprobados: '7', rechazados: '1' },
          { fecha: '2024-09-02', registros: '10', aprobados: '9', rechazados: '1' },
        ] })
        .mockResolvedValueOnce({ rows: [
          { registrados: '124', pendientes: '0', aprobados: '110', rechazados: '14' }
        ] });

      const resultado = await analizarRegistros({
        fecha_inicio: '2024-09-01',
        fecha_fin: '2024-09-30',
      });

      expect(resultado.ok).toBe(true);
      expect(resultado.data.embudo_registros.registrados).toBe(124);
      expect(resultado.data.embudo_registros.aprobados).toBe(110);
      expect(resultado.data.embudo_registros.rechazados).toBe(14);
      expect(resultado.data.registros_por_dia).toHaveLength(2);
    });
  });
});
