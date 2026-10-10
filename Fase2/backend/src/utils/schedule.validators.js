// =====================================================================
// schedule.validators.js — Validaciones para horarios de tutores
// Funciones puras y testables para validar días, horas y rangos
// =====================================================================

/**
 * Valida si todos los días están en el enum permitido
 * @param {string[]} dias - Array de días (ej: ["lunes", "martes"])
 * @returns {boolean} true si todos son válidos
 */
const isValidDaysOfWeek = (dias) => {
  const diasValidos = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo'];
  if (!Array.isArray(dias) || dias.length === 0) return false;
  return dias.every(dia => typeof dia === 'string' && diasValidos.includes(dia.toLowerCase()));
};

/**
 * Valida si una hora está en formato HH:MM (24h)
 * @param {string} hora - Ej: "08:00", "17:30"
 * @returns {boolean}
 */
const isValidTimeFormat = (hora) => {
  if (typeof hora !== 'string') return false;
  const regex = /^([0-1][0-9]|2[0-3]):([0-5][0-9])$/;
  return regex.test(hora);
};

/**
 * Compara dos horas en formato HH:MM
 * @param {string} start - Hora inicio (ej: "08:00")
 * @param {string} end - Hora fin (ej: "17:00")
 * @returns {boolean} true si start < end
 */
const isTimeRangeValid = (start, end) => {
  if (!isValidTimeFormat(start) || !isValidTimeFormat(end)) return false;

  const [startH, startM] = start.split(':').map(Number);
  const [endH, endM] = end.split(':').map(Number);

  const startTotalMinutes = startH * 60 + startM;
  const endTotalMinutes = endH * 60 + endM;

  return startTotalMinutes < endTotalMinutes;
};

/**
 * Convierte "HH:MM" a TIME de PostgreSQL "HH:MM:00"
 * @param {string} tiempo - Ej: "08:00"
 * @returns {string} Ej: "08:00:00"
 */
const formatTimeToSQL = (tiempo) => {
  if (!isValidTimeFormat(tiempo)) return null;
  return `${tiempo}:00`;
};

/**
 * Comprueba si una hora cae dentro de un rango (inclusive en ambos extremos)
 * @param {string} hora - Ej: "14:30"
 * @param {string} inicio - Ej: "08:00"
 * @param {string} fin - Ej: "17:00"
 * @returns {boolean}
 */
const timeIsInRange = (hora, inicio, fin) => {
  if (!isValidTimeFormat(hora) || !isValidTimeFormat(inicio) || !isValidTimeFormat(fin)) {
    return false;
  }

  const [horaH, horaM] = hora.split(':').map(Number);
  const [inicioH, inicioM] = inicio.split(':').map(Number);
  const [finH, finM] = fin.split(':').map(Number);

  const horaTotalMinutes = horaH * 60 + horaM;
  const inicioTotalMinutes = inicioH * 60 + inicioM;
  const finTotalMinutes = finH * 60 + finM;

  return horaTotalMinutes >= inicioTotalMinutes && horaTotalMinutes <= finTotalMinutes;
};

/**
 * Normaliza un nombre de día (maneja tildes y mayúsculas)
 * @param {string} dia - Ej: "Lunes", "MARTES", "miércoles"
 * @returns {string} Día normalizado sin tildes y en minúsculas
 */
const normalizeDayName = (dia) => {
  if (typeof dia !== 'string') return '';

  return dia
    .toLowerCase()
    .replace('á', 'a')
    .replace('é', 'e')
    .replace('í', 'i')
    .replace('ó', 'o')
    .replace('ú', 'u')
    .trim();
};

/**
 * Obtiene el día de la semana a partir de una fecha
 * @param {Date|string} fecha - Ej: new Date("2026-09-05") o "2026-09-05"
 * @returns {string} Día en minúsculas normalizado (ej: "sabado")
 */
const getDayOfWeekFromDate = (fecha) => {
  let date;

  if (typeof fecha === 'string') {
    date = new Date(fecha);
  } else if (fecha instanceof Date) {
    date = fecha;
  } else {
    return null;
  }

  const dias = ['domingo', 'lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado'];
  const dayIndex = date.getUTCDay();

  return dias[dayIndex];
};

module.exports = {
  isValidDaysOfWeek,
  isValidTimeFormat,
  isTimeRangeValid,
  formatTimeToSQL,
  timeIsInRange,
  normalizeDayName,
  getDayOfWeekFromDate
};
