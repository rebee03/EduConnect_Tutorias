// =====================================================================
// overlap.helpers.test.js — Tests para función de traslape
// =====================================================================

const { haySolapamiento } = require('../src/utils/overlap.helpers');

describe('haySolapamiento - Detección de traslapes', () => {
  // Test 1: Traslape total
  test('debe retornar true para traslape total', () => {
    expect(haySolapamiento('08:00', '17:00', '08:00', '17:00')).toBe(true);
  });

  // Test 2: Traslape parcial al inicio
  test('debe retornar true para traslape parcial al inicio', () => {
    expect(haySolapamiento('08:00', '12:00', '10:00', '14:00')).toBe(true);
  });

  // Test 3: Traslape parcial al final
  test('debe retornar true para traslape parcial al final', () => {
    expect(haySolapamiento('10:00', '14:00', '08:00', '12:00')).toBe(true);
  });

  // Test 4: Sin traslape
  test('debe retornar false para horarios sin traslape', () => {
    expect(haySolapamiento('08:00', '12:00', '14:00', '17:00')).toBe(false);
  });

  // Test 5: Horarios consecutivos (NO traslape)
  test('debe retornar false para horarios consecutivos', () => {
    expect(haySolapamiento('08:00', '10:00', '10:00', '12:00')).toBe(false);
  });

  // Test 6: B dentro de A
  test('debe retornar true cuando B está completamente dentro de A', () => {
    expect(haySolapamiento('08:00', '17:00', '10:00', '12:00')).toBe(true);
  });

  // Test 7: A dentro de B
  test('debe retornar true cuando A está completamente dentro de B', () => {
    expect(haySolapamiento('10:00', '12:00', '08:00', '17:00')).toBe(true);
  });

  // Test 8: Orden inverso (A después de B)
  test('debe retornar false cuando A está completamente después de B', () => {
    expect(haySolapamiento('14:00', '17:00', '08:00', '12:00')).toBe(false);
  });

  // Test 9: Traslape en 1 minuto
  test('debe retornar true para traslape de 1 minuto', () => {
    expect(haySolapamiento('08:00', '10:01', '10:00', '12:00')).toBe(true);
  });

  // Test 10: Mismo horario exacto
  test('debe retornar true para el mismo horario exacto', () => {
    expect(haySolapamiento('09:30', '11:30', '09:30', '11:30')).toBe(true);
  });
});
