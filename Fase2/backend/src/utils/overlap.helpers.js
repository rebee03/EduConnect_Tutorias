/**
 * Detecta si dos rangos de tiempo se solapan
 * Horarios consecutivos (fin de A = inicio de B) NO cuentan como traslape
 * @param {string} inicioA - HH:MM (ej: "08:00")
 * @param {string} finA - HH:MM (ej: "10:00")
 * @param {string} inicioB - HH:MM (ej: "10:00")
 * @param {string} finB - HH:MM (ej: "12:00")
 * @returns {boolean} true si hay traslape, false si no
 */
const haySolapamiento = (inicioA, finA, inicioB, finB) => {
  // Convertir HH:MM a minutos totales
  const toMinutes = (time) => {
    const [h, m] = time.split(':').map(Number);
    return h * 60 + m;
  };

  const minA = toMinutes(inicioA);
  const maxA = toMinutes(finA);
  const minB = toMinutes(inicioB);
  const maxB = toMinutes(finB);

  // No hay traslape si:
  // - maxA <= minB (A termina antes o exactamente cuando B empieza) O
  // - maxB <= minA (B termina antes o exactamente cuando A empieza)
  // Hay traslape en cualquier otro caso
  return !(maxA <= minB || maxB <= minA);
};

/**
 * Normaliza una hora a formato HH:MM
 * @param {string} hora - Puede ser "8:30" o "08:30"
 * @returns {string} "08:30"
 */
const normalizeTime = (hora) => {
  const [h, m] = hora.split(':');
  return `${h.padStart(2, '0')}:${m.padStart(2, '0')}`;
};

module.exports = {
  haySolapamiento,
  normalizeTime
};
