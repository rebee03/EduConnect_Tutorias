// =====================================================================
// plan.estudio.service.test.js — Tests para el plan de estudio
// estructurado de una sesión (HU-039 / HU-043)
// =====================================================================

const {
  validarRecursos,
  registrarPlanEstudio,
  obtenerPlanEstudioDetalle,
  obtenerPlanesEstudioEstudiante,
  obtenerUltimoPlanEstudioEstudiante
} = require('../src/services/plan.estudio.service');
const db = require('../src/config/db');

jest.mock('../src/config/db');

describe('plan.estudio.service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // Test 1: validación de recursos vacíos
  test('validarRecursos debe fallar si el array de recursos está vacío', () => {
    const result = validarRecursos([]);

    expect(result.ok).toBe(false);
    expect(result.error).toMatch(/al menos un recurso/i);
  });

  // Test 2: validación de tipo de recurso inválido
  test('validarRecursos debe fallar si el tipo de recurso no es uno de los permitidos', () => {
    const result = validarRecursos([
      { nombre: 'Repaso de listas', tipo: 'Audio', descripcion: 'Un podcast sobre el tema.' }
    ]);

    expect(result.ok).toBe(false);
    expect(result.error).toMatch(/tipo de recurso inválido/i);
  });

  // Test 3: registro exitoso (HU-043) — transacción completa
  test('registrarPlanEstudio debe guardar el resumen, el plan y sus recursos en una sola transacción', async () => {
    db.query
      .mockResolvedValueOnce({}) // BEGIN
      .mockResolvedValueOnce({ rowCount: 1, rows: [{ id: 10 }] }) // UPDATE sesiones
      .mockResolvedValueOnce({ rows: [{ id: 99 }] }) // INSERT planes_estudio
      .mockResolvedValueOnce({
        rows: [{ id: 1, nombre: 'Video recursión', tipo: 'Video', descripcion: 'Repaso visual.' }]
      }) // INSERT recursos_recomendados
      .mockResolvedValueOnce({}); // COMMIT

    const recursos = [{ nombre: 'Video recursión', tipo: 'Video', descripcion: 'Repaso visual.' }];
    const result = await registrarPlanEstudio(10, 5, 'Buen avance en el tema.', 'No identifica el caso base.', recursos);

    expect(result.ok).toBe(true);
    expect(result.data.plan_estudio_id).toBe(99);
    expect(result.data.recursos).toHaveLength(1);
    expect(db.query).toHaveBeenNthCalledWith(1, 'BEGIN');
    expect(db.query).toHaveBeenLastCalledWith('COMMIT');
  });

  // Test 4: la sesión no pertenece al tutor → ROLLBACK, no se crea el plan
  test('registrarPlanEstudio debe hacer ROLLBACK y no crear el plan si la sesión no pertenece al tutor', async () => {
    db.query
      .mockResolvedValueOnce({}) // BEGIN
      .mockResolvedValueOnce({ rowCount: 0, rows: [] }) // UPDATE sesiones (no matchea tutor_id)
      .mockResolvedValueOnce({}); // ROLLBACK

    const recursos = [{ nombre: 'Guía', tipo: 'PDF', descripcion: 'Lectura complementaria.' }];
    const result = await registrarPlanEstudio(10, 999, 'Resumen', 'Dificultad X', recursos);

    expect(result.ok).toBe(false);
    expect(result.notFound).toBe(true);
    expect(db.query).toHaveBeenCalledTimes(3);
    expect(db.query).toHaveBeenLastCalledWith('ROLLBACK');
  });

  // Test 5: consulta de detalle (HU-039) — sesión atendida sin plan aún
  test('obtenerPlanEstudioDetalle debe fallar si la sesión aún no tiene plan de estudio registrado', async () => {
    db.query
      .mockResolvedValueOnce({
        rows: [{
          id: 10,
          fecha: '2026-09-01',
          tutor_nombre: 'Sofía',
          tutor_apellido: 'Hernández',
          especialidad: 'Programación',
          numero_identificacion_tutor: 'T-001'
        }]
      })
      .mockResolvedValueOnce({ rows: [] }); // No hay planes_estudio para esta sesión

    const result = await obtenerPlanEstudioDetalle(10, 3);

    expect(result.ok).toBe(false);
    expect(result.notFound).toBe(true);
    expect(result.error).toMatch(/todavía no tiene un plan/i);
  });

  // Test 6: listar planes de estudio del estudiante
  test('obtenerPlanesEstudioEstudiante debe retornar la lista formateada de planes de estudio', async () => {
    db.query.mockResolvedValueOnce({
      rows: [
        {
          plan_id: 1,
          sesion_id: 11,
          fecha: '2026-07-17',
          hora: '08:00:00',
          materia: 'Programación',
          estado: 'atendida',
          tutor_nombre: 'Sofía',
          tutor_apellido: 'Hernández',
          especialidad: 'Programación',
          numero_identificacion_tutor: 'TUT-002',
          dificultades: 'Dificultad con recursión.',
          total_recursos: 3
        }
      ]
    });

    const result = await obtenerPlanesEstudioEstudiante(1);

    expect(result.ok).toBe(true);
    expect(result.data).toHaveLength(1);
    expect(result.data[0].tutor.nombre_completo).toBe('Sofía Hernández');
    expect(result.data[0].tutor.numero_identificacion).toBe('TUT-002');
    expect(result.data[0].total_recursos).toBe(3);
  });

  // Test 7: obtener último plan de estudio cuando no existen planes
  test('obtenerUltimoPlanEstudioEstudiante debe retornar notFound si no hay planes', async () => {
    db.query.mockResolvedValueOnce({ rows: [] });

    const result = await obtenerUltimoPlanEstudioEstudiante(99);

    expect(result.ok).toBe(false);
    expect(result.notFound).toBe(true);
  });
});
