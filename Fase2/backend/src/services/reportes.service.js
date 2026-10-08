const db = require('../config/db');

// =====================================================================
// reportes.service.js — Consultas de agregación para el módulo de
// Reportes Analíticos del Administrador.
//
// [HU-020] Dashboard de métricas generales.
// [HU-022] Reporte 1: tutores que más estudiantes han atendido.
//          Reporte 2: materias con mayor demanda.
//          Rendimiento por tutor (atendidas / canceladas).
// [Sprint 2] Reportes adicionales: estudiantes, tutores, eficiencia, registros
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

// =====================================================================
// NUEVAS FUNCIONES SPRINT 2 (sin afectar las existentes)
// =====================================================================

/**
 * obtenerDatosEstudiantes(filtros)
 * Retorna lista de estudiantes con sesiones y calificaciones
 */
const obtenerDatosEstudiantes = async (filtros = {}) => {
  const { estado, fecha_inicio, fecha_fin, limit = 100, offset = 0 } = filtros;

  try {
    const condiciones = ["u.rol = 'estudiante'"];
    const valores = [];
    let paramCount = 1;

    if (estado) {
      condiciones.push(`u.estado_aprobacion = $${paramCount}`);
      valores.push(estado);
      paramCount++;
    }

    if (fecha_inicio) {
      condiciones.push(`u.fecha_registro >= $${paramCount}`);
      valores.push(fecha_inicio);
      paramCount++;
    }

    if (fecha_fin) {
      condiciones.push(`u.fecha_registro <= $${paramCount}`);
      valores.push(fecha_fin);
      paramCount++;
    }

    const whereClause = condiciones.length > 0 ? `WHERE ${condiciones.join(' AND ')}` : '';

    // Contar total
    const { rows: countRows } = await db.query(
      `SELECT COUNT(*) as total FROM usuarios u ${whereClause}`,
      valores
    );
    const total = nInt(countRows[0].total);

    // Obtener datos paginados
    const { rows } = await db.query(
      `SELECT 
        u.id, u.nombre, u.apellido, u.correo, u.carnet_id, 
        u.estado_aprobacion, u.fecha_registro,
        COUNT(s.id) as sesiones_completadas,
        COALESCE(AVG(CAST(s.resumen AS FLOAT)), 0) as promedio_calificacion,
        MAX(s.fecha) as ultima_actividad
       FROM usuarios u
       LEFT JOIN sesiones s ON u.id = s.estudiante_id AND s.estado = 'atendida'
       ${whereClause}
       GROUP BY u.id
       ORDER BY u.fecha_registro DESC
       LIMIT $${paramCount} OFFSET $${paramCount + 1}`,
      [...valores, limit, offset]
    );

    return { ok: true, total, limit, offset, data: rows };
  } catch (error) {
    console.error('[reportes.service] Error en obtenerDatosEstudiantes:', error);
    return { ok: false, error: 'Error al obtener datos de estudiantes.' };
  }
};

/**
 * obtenerDatosTutores(filtros)
 * Retorna lista de tutores con sesiones y calificaciones
 */
const obtenerDatosTutores = async (filtros = {}) => {
  const { estado, especialidad, limit = 100, offset = 0 } = filtros;

  try {
    const condiciones = ["u.rol = 'tutor'"];
    const valores = [];
    let paramCount = 1;

    if (estado) {
      condiciones.push(`u.estado_aprobacion = $${paramCount}`);
      valores.push(estado);
      paramCount++;
    }

    if (especialidad) {
      condiciones.push(`t.especialidad ILIKE $${paramCount}`);
      valores.push(`%${especialidad}%`);
      paramCount++;
    }

    const whereClause = condiciones.length > 0 ? `WHERE ${condiciones.join(' AND ')}` : '';

    // Contar total
    const { rows: countRows } = await db.query(
      `SELECT COUNT(*) as total FROM usuarios u JOIN tutores t ON u.id = t.usuario_id ${whereClause}`,
      valores
    );
    const total = nInt(countRows[0].total);

    // Obtener datos
    const { rows } = await db.query(
      `SELECT
        u.id, u.nombre, u.apellido, u.correo,
        t.especialidad,
        COUNT(s.id) as sesiones_completadas,
        COALESCE(AVG(CAST(s.resumen AS FLOAT)), 0) as calificacion_promedio
       FROM usuarios u
       JOIN tutores t ON u.id = t.usuario_id
       LEFT JOIN sesiones s ON t.id = s.tutor_id AND s.estado = 'atendida'
       ${whereClause}
       GROUP BY u.id, t.id
       ORDER BY sesiones_completadas DESC
       LIMIT $${paramCount} OFFSET $${paramCount + 1}`,
      [...valores, limit, offset]
    );

    return {
      ok: true,
      total,
      limit,
      offset,
      data: rows.map(r => ({
        id: r.id,
        nombre: r.nombre,
        apellido: r.apellido,
        correo: r.correo,
        especialidad: r.especialidad,
        sesiones_completadas: nInt(r.sesiones_completadas),
        calificacion_promedio: nFloat(r.calificacion_promedio),
      }))
    };
  } catch (error) {
    console.error('[reportes.service] Error en obtenerDatosTutores:', error);
    return { ok: false, error: 'Error al obtener datos de tutores.' };
  }
};

/**
 * calcularEficienciaTutorias(filtros)
 * Análisis de eficiencia: asistencia, materias, tutores top
 */
const calcularEficienciaTutorias = async (filtros = {}) => {
  const { fecha_inicio = null, fecha_fin = null } = filtros;

  try {
    let whereClause = '';
    const valores = [];

    if (fecha_inicio) {
      whereClause += `s.fecha >= $1`;
      valores.push(fecha_inicio);
    }
    if (fecha_fin) {
      whereClause += (whereClause ? ' AND ' : '') + `s.fecha <= $${valores.length + 1}`;
      valores.push(fecha_fin);
    }

    whereClause = whereClause ? `WHERE ${whereClause}` : '';

    // Tasa de asistencia
    const { rows: asistenciaRows } = await db.query(
      `SELECT 
        COUNT(CASE WHEN estado = 'atendida' THEN 1 END)::FLOAT / COUNT(*) * 100 as tasa
       FROM sesiones ${whereClause}`,
      valores
    );
    const tasaAsistencia = nFloat(asistenciaRows[0].tasa || 0);

    // Sesiones programadas, completadas, canceladas
    const { rows: sesionesRows } = await db.query(
      `SELECT 
        COUNT(*) as programadas,
        COUNT(CASE WHEN estado = 'atendida' THEN 1 END) as completadas,
        COUNT(CASE WHEN estado IN ('cancelada_estudiante', 'cancelada_tutor') THEN 1 END) as canceladas
       FROM sesiones ${whereClause}`,
      valores
    );
    const sesiones = sesionesRows[0];

    // Materias más solicitadas
    const { rows: materiasRows } = await db.query(
      `SELECT materia, COUNT(*) as count
       FROM sesiones ${whereClause}
       GROUP BY materia
       ORDER BY count DESC
       LIMIT 10`,
      valores
    );
    const materiasMasSolicitadas = materiasRows.map(m => ({
      materia: m.materia,
      count: nInt(m.count),
    }));

    // Tutores destacados
    const { rows: tutoresRows } = await db.query(
      `SELECT 
        t.id, u.nombre, u.apellido, t.especialidad,
        COUNT(s.id) as sesiones,
        COALESCE(AVG(CAST(s.resumen AS FLOAT)), 0) as calificacion
       FROM tutores t
       JOIN usuarios u ON t.usuario_id = u.id
       LEFT JOIN sesiones s ON t.id = s.tutor_id AND s.estado = 'atendida' ${whereClause ? ` AND ${whereClause.replace('WHERE ', '')}` : ''}
       GROUP BY t.id, u.id
       ORDER BY sesiones DESC
       LIMIT 5`,
      valores
    );
    const tutoresDestacados = tutoresRows.map(t => ({
      tutor_id: t.id,
      nombre: t.nombre,
      apellido: t.apellido,
      especialidad: t.especialidad,
      sesiones: nInt(t.sesiones),
      calificacion: nFloat(t.calificacion),
    }));

    return {
      ok: true,
      data: {
        metricas_generales: {
          tasa_asistencia: tasaAsistencia,
          sesiones_programadas: nInt(sesiones.programadas),
          sesiones_completadas: nInt(sesiones.completadas),
          sesiones_canceladas: nInt(sesiones.canceladas),
        },
        materias_mas_solicitadas: materiasMasSolicitadas,
        tutores_destacados: tutoresDestacados,
      },
    };
  } catch (error) {
    console.error('[reportes.service] Error en calcularEficienciaTutorias:', error);
    return { ok: false, error: 'Error al calcular eficiencia de tutorías.' };
  }
};

/**
 * analizarRegistros(filtros)
 * Análisis de registros y rechazos: tendencias, embudo
 */
const analizarRegistros = async (filtros = {}) => {
  const { fecha_inicio = null, fecha_fin = null } = filtros;

  try {
    let whereClause = "WHERE rol IN ('estudiante', 'tutor')";
    const valores = [];
    let paramCount = 1;

    if (fecha_inicio) {
      whereClause += ` AND fecha_registro >= $${paramCount}`;
      valores.push(fecha_inicio);
      paramCount++;
    }
    if (fecha_fin) {
      whereClause += ` AND fecha_registro <= $${paramCount}`;
      valores.push(fecha_fin);
      paramCount++;
    }

    // Resumen general
    const { rows: resumenRows } = await db.query(
      `SELECT 
        COUNT(*) as total_registros,
        COUNT(CASE WHEN estado_aprobacion = 'aprobado' THEN 1 END) as total_aprobados,
        COUNT(CASE WHEN estado_aprobacion = 'rechazado' THEN 1 END) as total_rechazados
       FROM usuarios ${whereClause}`,
      valores
    );
    const resumen = resumenRows[0];
    const totalRechazados = nInt(resumen.total_rechazados);
    const tasaRechazo = totalRechazados > 0 
      ? ((totalRechazados / nInt(resumen.total_registros)) * 100).toFixed(1)
      : 0;

    // Registros por día
    const { rows: porDiaRows } = await db.query(
      `SELECT 
        DATE(fecha_registro) as fecha,
        COUNT(*) as registros,
        COUNT(CASE WHEN estado_aprobacion = 'aprobado' THEN 1 END) as aprobados,
        COUNT(CASE WHEN estado_aprobacion = 'rechazado' THEN 1 END) as rechazados
       FROM usuarios ${whereClause}
       GROUP BY DATE(fecha_registro)
       ORDER BY fecha`,
      valores
    );

    // Embudo de registros
    const { rows: embudoRows } = await db.query(
      `SELECT 
        COUNT(*) as registrados,
        COUNT(CASE WHEN estado_aprobacion = 'pendiente' THEN 1 END) as pendientes,
        COUNT(CASE WHEN estado_aprobacion = 'aprobado' THEN 1 END) as aprobados,
        COUNT(CASE WHEN estado_aprobacion = 'rechazado' THEN 1 END) as rechazados
       FROM usuarios ${whereClause}`,
      valores
    );
    const embudo = embudoRows[0];
    const conversionRate = ((nInt(embudo.aprobados) / nInt(embudo.registrados)) * 100).toFixed(1);

    return {
      ok: true,
      data: {
        resumen: {
          total_registros: nInt(resumen.total_registros),
          total_aprobados: nInt(resumen.total_aprobados),
          total_rechazados: totalRechazados,
          tasa_rechazo: nFloat(tasaRechazo),
        },
        registros_por_dia: porDiaRows.map(r => ({
          fecha: r.fecha,
          registros: nInt(r.registros),
          aprobados: nInt(r.aprobados),
          rechazados: nInt(r.rechazados),
        })),
        embudo_registros: {
          registrados: nInt(embudo.registrados),
          pendientes: nInt(embudo.pendientes),
          aprobados: nInt(embudo.aprobados),
          rechazados: nInt(embudo.rechazados),
          conversion_rate: nFloat(conversionRate),
        },
      },
    };
  } catch (error) {
    console.error('[reportes.service] Error en analizarRegistros:', error);
    return { ok: false, error: 'Error al analizar registros.' };
  }
};

module.exports = {
  // Funciones existentes
  metricasDashboard,
  tutoresMasAtienden,
  materiasMasDemanda,
  rendimientoPorTutor,
  listadoSesiones,
  // Nuevas funciones Sprint 2
  obtenerDatosEstudiantes,
  obtenerDatosTutores,
  calcularEficienciaTutorias,
  analizarRegistros,
};
