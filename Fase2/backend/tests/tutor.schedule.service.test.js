// =====================================================================
// tutor.schedule.service.test.js — Tests unitarios para validators
// =====================================================================

const {
  isValidDaysOfWeek,
  isValidTimeFormat,
  isTimeRangeValid,
  formatTimeToSQL,
  timeIsInRange,
  normalizeDayName,
  getDayOfWeekFromDate
} = require('../src/utils/schedule.validators');

describe('Schedule Validators', () => {
  // ===== isValidDaysOfWeek =====
  describe('isValidDaysOfWeek', () => {
    test('debe retornar true para días válidos', () => {
      expect(isValidDaysOfWeek(['lunes', 'martes', 'miercoles'])).toBe(true);
    });

    test('debe retornar false si hay un día inválido', () => {
      expect(isValidDaysOfWeek(['lunes', 'martes', 'invalid'])).toBe(false);
    });

    test('debe retornar false si no es un array', () => {
      expect(isValidDaysOfWeek('lunes')).toBe(false);
    });

    test('debe retornar true para todos los 7 días', () => {
      const allDays = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo'];
      expect(isValidDaysOfWeek(allDays)).toBe(true);
    });

    test('debe ignorar mayúsculas', () => {
      expect(isValidDaysOfWeek(['LUNES', 'Martes', 'MIERCOLES'])).toBe(true);
    });

    test('debe retornar false para array vacío', () => {
      expect(isValidDaysOfWeek([])).toBe(false);
    });
  });

  // ===== isValidTimeFormat =====
  describe('isValidTimeFormat', () => {
    test('debe retornar true para formato válido HH:MM', () => {
      expect(isValidTimeFormat('08:00')).toBe(true);
      expect(isValidTimeFormat('17:30')).toBe(true);
      expect(isValidTimeFormat('23:59')).toBe(true);
      expect(isValidTimeFormat('00:00')).toBe(true);
    });

    test('debe retornar false para formato inválido', () => {
      expect(isValidTimeFormat('8:00')).toBe(false);
      expect(isValidTimeFormat('25:00')).toBe(false);
      expect(isValidTimeFormat('08-00')).toBe(false);
      expect(isValidTimeFormat('invalid')).toBe(false);
    });

    test('debe retornar false si no es string', () => {
      expect(isValidTimeFormat(800)).toBe(false);
      expect(isValidTimeFormat(null)).toBe(false);
    });

    test('debe retornar false para minutos inválidos', () => {
      expect(isValidTimeFormat('08:60')).toBe(false);
      expect(isValidTimeFormat('08:99')).toBe(false);
    });
  });

  // ===== isTimeRangeValid =====
  describe('isTimeRangeValid', () => {
    test('debe retornar true si inicio < fin', () => {
      expect(isTimeRangeValid('08:00', '17:00')).toBe(true);
      expect(isTimeRangeValid('09:30', '16:45')).toBe(true);
      expect(isTimeRangeValid('00:00', '23:59')).toBe(true);
    });

    test('debe retornar false si inicio >= fin', () => {
      expect(isTimeRangeValid('17:00', '08:00')).toBe(false);
      expect(isTimeRangeValid('08:00', '08:00')).toBe(false);
    });

    test('debe retornar false si alguno no tiene formato válido', () => {
      expect(isTimeRangeValid('invalid', '17:00')).toBe(false);
      expect(isTimeRangeValid('08:00', 'invalid')).toBe(false);
    });
  });

  // ===== formatTimeToSQL =====
  describe('formatTimeToSQL', () => {
    test('debe convertir HH:MM a HH:MM:00', () => {
      expect(formatTimeToSQL('08:00')).toBe('08:00:00');
      expect(formatTimeToSQL('17:30')).toBe('17:30:00');
      expect(formatTimeToSQL('23:59')).toBe('23:59:00');
    });

    test('debe retornar null para formato inválido', () => {
      expect(formatTimeToSQL('invalid')).toBe(null);
      expect(formatTimeToSQL('25:00')).toBe(null);
    });
  });

  // ===== timeIsInRange =====
  describe('timeIsInRange', () => {
    test('debe retornar true si la hora está dentro del rango (inclusive)', () => {
      expect(timeIsInRange('12:00', '08:00', '17:00')).toBe(true);
      expect(timeIsInRange('08:00', '08:00', '17:00')).toBe(true); // Inicio inclusive
      expect(timeIsInRange('17:00', '08:00', '17:00')).toBe(true); // Fin inclusive
    });

    test('debe retornar false si la hora está fuera del rango', () => {
      expect(timeIsInRange('07:59', '08:00', '17:00')).toBe(false);
      expect(timeIsInRange('17:01', '08:00', '17:00')).toBe(false);
    });

    test('debe retornar false si alguno no tiene formato válido', () => {
      expect(timeIsInRange('invalid', '08:00', '17:00')).toBe(false);
      expect(timeIsInRange('12:00', 'invalid', '17:00')).toBe(false);
      expect(timeIsInRange('12:00', '08:00', 'invalid')).toBe(false);
    });
  });

  // ===== normalizeDayName =====
  describe('normalizeDayName', () => {
    test('debe normalizar a minúsculas', () => {
      expect(normalizeDayName('LUNES')).toBe('lunes');
      expect(normalizeDayName('Martes')).toBe('martes');
    });

    test('debe remover tildes', () => {
      expect(normalizeDayName('miércoles')).toBe('miercoles');
      expect(normalizeDayName('jueves')).toBe('jueves');
    });

    test('debe remover espacios', () => {
      expect(normalizeDayName('  lunes  ')).toBe('lunes');
    });

    test('debe retornar string vacío si no es string', () => {
      expect(normalizeDayName(null)).toBe('');
      expect(normalizeDayName(undefined)).toBe('');
    });
  });

  // ===== getDayOfWeekFromDate =====
  describe('getDayOfWeekFromDate', () => {
    test('debe retornar el día de la semana correcto (string)', () => {
      // 2026-09-05 es un sábado
      expect(getDayOfWeekFromDate('2026-09-05')).toBe('sabado');
      // 2026-09-07 es un lunes
      expect(getDayOfWeekFromDate('2026-09-07')).toBe('lunes');
    });

    test('debe retornar el día de la semana correcto (Date)', () => {
      const date = new Date('2026-09-05');
      expect(getDayOfWeekFromDate(date)).toBe('sabado');
    });

    test('debe retornar null si el tipo es inválido', () => {
      expect(getDayOfWeekFromDate(123)).toBe(null);
      expect(getDayOfWeekFromDate(null)).toBe(null);
    });
  });
});
