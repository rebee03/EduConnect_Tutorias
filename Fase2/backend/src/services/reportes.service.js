const db = require('../config/db');

// =====================================================================
// reportes.service.js — Consultas de agregación para el módulo de
// Reportes Analíticos del Administrador.
//
// [HU-020] Dashboard de métricas generales.
// [HU-022] Reporte 1: tutores que más estudiantes han atendido.
//          Reporte 2: materias con mayor demanda.
//          Rendimiento por tutor (atendidas / canceladas).
//
// Cada función devuelve { ok, data } y nunca lanza; ante error registra
// en consola y devuelve { ok: false, error }.
//
// Notas de esquema (NO cambiar sin coordinar):
//   sesiones.tutor_id       -> tutores.id      (NO usuarios.id)
//   sesiones.estudiante_id  -> usuarios.id     (no existe tabla estudiantes)
//   sesiones.estado IN ('pendiente','atendida','cancelada_estudiante','cancelada_tutor')
// =====================================================================

// pg devuelve COUNT() como string (bigint). Se normaliza a número.
const nInt = (v) => (v === null || v === undefined ? 0 : Number(v));
const nFloat = (v) => (v === null || v === undefined ? 0 : Number(v));

/**
 * [HU-020 / RF-023] Métricas del dashboard del administrador.
 * @returns {Promise<{ok: boolean, data?: {total_estudiantes:number,
 *   total_tutores_aprobados:number, sesiones_activas_mes:number}, error?: string}>}
 */
const metricasDashboard = async () => {
  try {
    const { rows } = await db.query(`
      SELECT
        (SELECT COUNT(*) FROM usuarios
           WHERE rol = 'estudiante' AND estado_aprobacion = 'aprobado') AS total_estudiantes,
        (SELECT COUNT(*) FROM usuarios
           WHERE rol = 'tutor' AND estado_aprobacion = 'aprobado')  AS total_tutores_aprobados,
        (SELECT COUNT(*) FROM sesiones
           WHERE date_trunc('month', fecha) = date_trunc('month', CURRENT_DATE))
                                                                    AS sesiones_activas_mes,
        (SELECT COUNT(*) FROM usuarios
           WHERE estado_aprobacion IN ('inactivo', 'rechazado'))    AS total_inactivos_rechazados
    `);

    const r = rows[0];
    return {
      ok: true,
      data: {
        total_estudiantes: nInt(r.total_estudiantes),
        total_tutores_aprobados: nInt(r.total_tutores_aprobados),
        sesiones_activas_mes: nInt(r.sesiones_activas_mes),
        total_inactivos_rechazados: nInt(r.total_inactivos_rechazados),
      },
    };
  } catch (error) {
    console.error('[reportes.service] Error en metricasDashboard:', error);
    return { ok: false, error: 'Error al calcular las métricas del dashboard.' };
  }
};

/**
 * [HU-022 · Reporte 1] Tutores que más estudiantes DISTINTOS han atendido.
 * Incluye a los tutores sin sesiones atendidas (conteo 0).
 * @param {{desde?: string, hasta?: string}} rango  Fechas 'YYYY-MM-DD' (opcionales).
 */
const tutoresMasAtienden = async ({ desde = null, hasta = null } = {}) => {
  try {
    const { rows } = await db.query(
      `
      SELECT
        t.id                                   AS tutor_id,
        u.nombre || ' ' || u.apellido          AS tutor,
        COUNT(s.id)                            AS sesiones_atendidas,
        COUNT(DISTINCT s.estudiante_id)        AS estudiantes_distintos
      FROM tutores t
      JOIN usuarios u ON u.id = t.usuario_id
      LEFT JOIN sesiones s
        ON s.tutor_id = t.id
       AND s.estado = 'atendida'
       AND ($1::date IS NULL OR s.fecha >= $1::date)
       AND ($2::date IS NULL OR s.fecha <= $2::date)
      GROUP BY t.id, u.nombre, u.apellido
      ORDER BY estudiantes_distintos DESC, sesiones_atendidas DESC, tutor ASC
      `,
      [desde, hasta]
    );

    return {
      ok: true,
      data: rows.map((r) => ({
        tutor_id: r.tutor_id,
        tutor: r.tutor,
        sesiones_atendidas: nInt(r.sesiones_atendidas),
        estudiantes_distintos: nInt(r.estudiantes_distintos),
      })),
    };
  } catch (error) {
    console.error('[reportes.service] Error en tutoresMasAtienden:', error);
    return { ok: false, error: 'Error al generar el reporte de tutores.' };
  }
};

/**
 * [HU-022 · Reporte 2] Materias con mayor demanda de tutorías.
 * "Demanda" = todas las sesiones solicitadas, sin importar el estado.
 * `porcentaje` suma 100 sobre el total del rango.
 * @param {{desde?: string, hasta?: string}} rango
 */
const materiasMasDemanda = async ({ desde = null, hasta = null } = {}) => {
  try {
    const { rows } = await db.query(
      `
      SELECT
        materia,
        COUNT(*)                                                       AS total_sesiones,
        ROUND(100.0 * COUNT(*) / NULLIF(SUM(COUNT(*)) OVER (), 0), 1)   AS porcentaje
      FROM sesiones
      WHERE ($1::date IS NULL OR fecha >= $1::date)
        AND ($2::date IS NULL OR fecha <= $2::date)
      GROUP BY materia
      ORDER BY total_sesiones DESC, materia ASC
      `,
      [desde, hasta]
    );

    return {
      ok: true,
      data: rows.map((r) => ({
        materia: r.materia,
        total_sesiones: nInt(r.total_sesiones),
        porcentaje: nFloat(r.porcentaje),
      })),
    };
  } catch (error) {
    console.error('[reportes.service] Error en materiasMasDemanda:', error);
    return { ok: false, error: 'Error al generar el reporte de materias.' };
  }
};

/**
 * [HU-022 / RF-025] Rendimiento por tutor: atendidas, canceladas, % de
 * cancelación, calificación promedio y total de calificaciones (Fase 2).
 * @param {{desde?: string, hasta?: string}} rango
 */
const rendimientoPorTutor = async ({ desde = null, hasta = null } = {}) => {
  try {
    const { rows } = await db.query(
      `
      SELECT
        t.id                          AS tutor_id,
        u.nombre || ' ' || u.apellido AS tutor,
        COUNT(DISTINCT s.id) FILTER (WHERE s.estado = 'atendida')                                  AS atendidas,
        COUNT(DISTINCT s.id) FILTER (WHERE s.estado IN ('cancelada_tutor','cancelada_estudiante')) AS canceladas,
        COUNT(DISTINCT s.id) FILTER (WHERE s.estado = 'cancelada_tutor')                           AS canceladas_por_tutor,
        ROUND(
          100.0 * COUNT(DISTINCT s.id) FILTER (WHERE s.estado IN ('cancelada_tutor','cancelada_estudiante'))
          / NULLIF(COUNT(DISTINCT s.id) FILTER (WHERE s.estado IN ('atendida','cancelada_tutor','cancelada_estudiante')), 0),
          1
        ) AS porcentaje_cancelacion,
        COALESCE(ROUND(AVG(cs.estrellas), 1), 0.0)                                                 AS calificacion_promedio,
        COUNT(cs.id)                                                                               AS total_calificaciones
      FROM tutores t
      JOIN usuarios u ON u.id = t.usuario_id
      LEFT JOIN sesiones s
        ON s.tutor_id = t.id
       AND ($1::date IS NULL OR s.fecha >= $1::date)
       AND ($2::date IS NULL OR s.fecha <= $2::date)
      LEFT JOIN calificaciones_sesion cs
        ON cs.sesion_id = s.id
      GROUP BY t.id, u.nombre, u.apellido
      ORDER BY atendidas DESC, tutor ASC
      `,
      [desde, hasta]
    );

    return {
      ok: true,
      data: rows.map((r) => ({
        tutor_id: r.tutor_id,
        tutor: r.tutor,
        atendidas: nInt(r.atendidas),
        canceladas: nInt(r.canceladas),
        canceladas_por_tutor: nInt(r.canceladas_por_tutor),
        porcentaje_cancelacion: nFloat(r.porcentaje_cancelacion),
        calificacion_promedio: nFloat(r.calificacion_promedio),
        total_calificaciones: nInt(r.total_calificaciones),
      })),
    };
  } catch (error) {
    console.error('[reportes.service] Error en rendimientoPorTutor:', error);
    return { ok: false, error: 'Error al generar el reporte de rendimiento.' };
  }
};

/**
 * [HU-021 / RF-024] Listado plano de sesiones para exportar a PDF / Excel,
 * filtrado por rango de fechas. A diferencia de los reportes de agregación,
 * aquí el rango SÍ recorta: lo que queda fuera del rango no se incluye.
 * Devuelve fecha y hora ya formateadas como texto ('YYYY-MM-DD', 'HH:MI').
 * @param {{desde?: string, hasta?: string}} rango
 */
const listadoSesiones = async ({ desde = null, hasta = null } = {}) => {
  try {
    const { rows } = await db.query(
      `
      SELECT
        s.id                                AS id,
        to_char(s.fecha, 'YYYY-MM-DD')      AS fecha,
        to_char(s.hora, 'HH24:MI')          AS hora,
        s.materia                           AS materia,
        eu.nombre || ' ' || eu.apellido     AS estudiante,
        tu.nombre || ' ' || tu.apellido     AS tutor,
        s.estado                            AS estado,
        COALESCE(s.resumen, '')             AS resumen
      FROM sesiones s
      JOIN usuarios eu ON eu.id = s.estudiante_id
      JOIN tutores  t  ON t.id  = s.tutor_id
      JOIN usuarios tu ON tu.id = t.usuario_id
      WHERE ($1::date IS NULL OR s.fecha >= $1::date)
        AND ($2::date IS NULL OR s.fecha <= $2::date)
      ORDER BY s.fecha ASC, s.hora ASC, s.id ASC
      `,
      [desde, hasta]
    );

    return { ok: true, data: rows };
  } catch (error) {
    console.error('[reportes.service] Error en listadoSesiones:', error);
    return { ok: false, error: 'Error al obtener el listado de sesiones.' };
  }
};

module.exports = {
  metricasDashboard,
  tutoresMasAtienden,
  materiasMasDemanda,
  rendimientoPorTutor,
  listadoSesiones,
};
