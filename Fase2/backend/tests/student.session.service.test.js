// =====================================================================
// student.session.service.test.js — Tests para validaciones de sesión
// =====================================================================

const { validarProgramacionSesion } = require('../src/services/student.session.service');
const db = require('../src/config/db');

// Mock de db.query para tests
jest.mock('../src/config/db');

describe('validarProgramacionSesion - Validaciones de programación', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  // Test 1: Validación 1 fallida - Día no atiende
  test('debe fallar validación 1 si el tutor no atiende ese día', async () => {
    db.query.mockResolvedValueOnce({ rows: [] }); // No hay horario

    const result = await validarProgramacionSesion(5, 8, '2026-09-15', '14:00', '15:00', 'Cálculo', 'Dudas');

    expect(result.ok).toBe(false);
    expect(result.validacionFallida).toBe(1);
    expect(result.error).toContain('días que atiende');
  });

  // Test 2: Validación 2 fallida - Hora fuera de rango
  test('debe fallar validación 2 si la hora está fuera del rango de atención', async () => {
    db.query.mockResolvedValueOnce({ rows: [{ hora_inicio: '08:00:00', hora_fin: '12:00:00' }] });

    const result = await validarProgramacionSesion(5, 8, '2026-09-15', '14:00', '15:00', 'Cálculo', 'Dudas');

    expect(result.ok).toBe(false);
    expect(result.validacionFallida).toBe(2);
  });

  // Test 3: Validación 2 fallida - Hora ocupada
  test('debe fallar validación 2 si hay otra sesión en ese horario', async () => {
    db.query
      .mockResolvedValueOnce({ rows: [{ hora_inicio: '08:00:00', hora_fin: '17:00:00' }] })
      .mockResolvedValueOnce({ rows: [{ id: 1, hora: '14:00:00' }] }); // Sesión conflictiva

    const result = await validarProgramacionSesion(5, 8, '2026-09-15', '14:00', '15:00', 'Cálculo', 'Dudas');

    expect(result.ok).toBe(false);
    expect(result.validacionFallida).toBe(2);
  });

  // Test 4: Validación 3 fallida - Ya tiene sesión con ese tutor
  test('debe fallar validación 3 si ya tiene una sesión activa con ese tutor', async () => {
    db.query
      .mockResolvedValueOnce({ rows: [{ hora_inicio: '08:00:00', hora_fin: '17:00:00' }] })
      .mockResolvedValueOnce({ rows: [] }) // Sin conflicto de hora
      .mockResolvedValueOnce({ rows: [{ id: 99 }] }); // Sesión duplicada

    const result = await validarProgramacionSesion(5, 8, '2026-09-15', '14:00', '15:00', 'Cálculo', 'Dudas');

    expect(result.ok).toBe(false);
    expect(result.validacionFallida).toBe(3);
    expect(result.error).toContain('sesión activa');
  });

  // Test 5: Validación 4 fallida - Traslape con otra tutoría
  test('debe fallar validación 4 si hay traslape con otra tutoría del mismo día', async () => {
    db.query
      .mockResolvedValueOnce({ rows: [{ hora_inicio: '08:00:00', hora_fin: '17:00:00' }] })
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({ rows: [{ id: 42, hora: '14:30:00' }] }); // Traslape

    const result = await validarProgramacionSesion(5, 8, '2026-09-15', '14:00', '15:00', 'Cálculo', 'Dudas');

    expect(result.ok).toBe(false);
    expect(result.validacionFallida).toBe(4);
    expect(result.error).toContain('otra tutoría');
  });

  // Test 6: Todas las validaciones pasan
  test('debe pasar todas las validaciones', async () => {
    db.query
      .mockResolvedValueOnce({ rows: [{ hora_inicio: '08:00:00', hora_fin: '17:00:00' }] })
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({ rows: [] })
      .mockResolvedValueOnce({ rows: [] });

    const result = await validarProgramacionSesion(5, 8, '2026-09-15', '14:00', '15:00', 'Cálculo', 'Dudas');

    expect(result.ok).toBe(true);
  });
});
