// =====================================================================
// plan.estudio.service.js — Registro y consulta del plan de estudio
// estructurado de una sesión (HU-039 / HU-043)
// =====================================================================

const db = require('../config/db');

const TIPOS_RECURSO_VALIDOS = ['Texto', 'Video', 'PDF', 'Enlace'];

/**
 * Formatea una columna DATE de Postgres a 'YYYY-MM-DD'.
 * `pg` parsea DATE como un Date en medianoche UTC; usar sus getters
 * locales (o interpolarlo directo en un string) puede correr el día
 * según la zona horaria del proceso, así que se leen los componentes UTC.
 * @param {Date|string} fecha
 * @returns {string}
 */
const formatearFecha = (fecha) => {
  if (fecha instanceof Date) {
    const y = fecha.getUTCFullYear();
    const m = String(fecha.getUTCMonth() + 1).padStart(2, '0');
    const d = String(fecha.getUTCDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
  return String(fecha).slice(0, 10);
};

/**
 * Valida la forma del array de recursos recomendados.
 * @param {any} recursos
 * @returns {{ok: boolean, error?: string}}
 */
const validarRecursos = (recursos) => {
  if (!Array.isArray(recursos) || recursos.length === 0) {
    return { ok: false, error: 'Debes incluir al menos un recurso recomendado.' };
  }

  for (const recurso of recursos) {
    if (!recurso || typeof recurso !== 'object') {
      return { ok: false, error: 'Cada recurso debe ser un objeto con nombre, tipo y descripcion.' };
    }

    const { nombre, tipo, descripcion } = recurso;

    if (!nombre || typeof nombre !== 'string' || !nombre.trim()) {
      return { ok: false, error: 'Cada recurso debe incluir un nombre.' };
    }
    if (!TIPOS_RECURSO_VALIDOS.includes(tipo)) {
      return {
        ok: false,
        error: `Tipo de recurso inválido: "${tipo}". Permitidos: ${TIPOS_RECURSO_VALIDOS.join(', ')}.`
      };
    }
    if (!descripcion || typeof descripcion !== 'string' || !descripcion.trim()) {
      return { ok: false, error: 'Cada recurso debe incluir una descripción de uso.' };
    }
  }

  return { ok: true };
};

/**
 * [HU-043] Marca una sesión como atendida y registra su plan de estudio
 * estructurado (dificultades + recursos recomendados) de forma atómica:
 * si cualquier paso falla, no se persiste nada.
 * @param {number} sesionId
 * @param {number} tutorId
 * @param {string} resumen
 * @param {string} dificultades
 * @param {Array<{nombre: string, tipo: string, descripcion: string}>} recursos
 * @returns {Promise<{ok: boolean, data?: any, error?: string, notFound?: boolean}>}
 */
const registrarPlanEstudio = async (sesionId, tutorId, resumen, dificultades, recursos) => {
  const validacionRecursos = validarRecursos(recursos);
  if (!validacionRecursos.ok) {
    return validacionRecursos;
  }

  try {
    await db.query('BEGIN');

    const sesionResult = await db.query(
      "UPDATE sesiones SET estado = 'atendida', resumen = $1 WHERE id = $2 AND tutor_id = $3 RETURNING id",
      [resumen, sesionId, tutorId]
    );

    if (sesionResult.rowCount === 0) {
      await db.query('ROLLBACK');
      return { ok: false, error: 'Sesión no encontrada o no pertenece al tutor.', notFound: true };
    }

    const planResult = await db.query(
      'INSERT INTO planes_estudio (sesion_id, dificultades) VALUES ($1, $2) RETURNING id',
      [sesionId, dificultades]
    );
    const planEstudioId = planResult.rows[0].id;

    const recursosGuardados = [];
    for (const recurso of recursos) {
      const recursoResult = await db.query(
        `INSERT INTO recursos_recomendados (plan_estudio_id, nombre, tipo, descripcion)
         VALUES ($1, $2, $3, $4)
         RETURNING id, nombre, tipo, descripcion`,
        [planEstudioId, recurso.nombre.trim(), recurso.tipo, recurso.descripcion.trim()]
      );
      recursosGuardados.push(recursoResult.rows[0]);
    }

    await db.query('COMMIT');

    return {
      ok: true,
      data: {
        sesion_id: Number(sesionId),
        plan_estudio_id: planEstudioId,
        dificultades,
        recursos: recursosGuardados
      }
    };
  } catch (error) {
    await db.query('ROLLBACK');
    console.error('[plan.estudio.service] Error en registrarPlanEstudio:', error);
    return { ok: false, error: 'Error al registrar el plan de estudio.' };
  }
};

/**
 * [HU-039] Obtiene el detalle del plan de estudio de una sesión atendida,
 * verificando que la sesión pertenezca al estudiante autenticado.
 * @param {number} sesionId
 * @param {number} estudianteId
 * @returns {Promise<{ok: boolean, data?: any, error?: string, notFound?: boolean}>}
 */
const obtenerPlanEstudioDetalle = async (sesionId, estudianteId) => {
  try {
    const sesionResult = await db.query(
      `SELECT s.id, s.fecha,
              tu.nombre AS tutor_nombre, tu.apellido AS tutor_apellido,
              t.especialidad, t.numero_identificacion_tutor
       FROM sesiones s
       JOIN tutores  t  ON s.tutor_id = t.id
       JOIN usuarios tu ON t.usuario_id = tu.id
       WHERE s.id = $1 AND s.estudiante_id = $2`,
      [sesionId, estudianteId]
    );

    if (sesionResult.rows.length === 0) {
      return { ok: false, error: 'Sesión no encontrada o no pertenece al estudiante.', notFound: true };
    }

    const sesion = sesionResult.rows[0];

    const planResult = await db.query(
      'SELECT id, dificultades FROM planes_estudio WHERE sesion_id = $1',
      [sesionId]
    );

    if (planResult.rows.length === 0) {
      return { ok: false, error: 'Esta sesión todavía no tiene un plan de estudio registrado.', notFound: true };
    }

    const plan = planResult.rows[0];

    const recursosResult = await db.query(
      'SELECT nombre, tipo, descripcion FROM recursos_recomendados WHERE plan_estudio_id = $1 ORDER BY id',
      [plan.id]
    );

    return {
      ok: true,
      data: {
        sesion_id: sesion.id,
        fecha: formatearFecha(sesion.fecha),
        tutor: {
          nombre_completo: `${sesion.tutor_nombre} ${sesion.tutor_apellido}`,
          especialidad: sesion.especialidad,
          numero_identificacion: sesion.numero_identificacion_tutor
        },
        dificultades: plan.dificultades,
        recursos: recursosResult.rows
      }
    };
  } catch (error) {
    console.error('[plan.estudio.service] Error en obtenerPlanEstudioDetalle:', error);
    return { ok: false, error: 'Error al obtener el plan de estudio.' };
  }
};

module.exports = {
  TIPOS_RECURSO_VALIDOS,
  validarRecursos,
  registrarPlanEstudio,
  obtenerPlanEstudioDetalle
};
