// =====================================================================
// reporteTutor.service.js — Servicio de gestión de reportes/denuncias
// de estudiantes hacia tutores (EduConnect - Fase 2)
// =====================================================================

const db = require('../config/db');
const { enviarCorreoBaja } = require('./notificacionesCuenta.service');

// Categorías predefinidas acordadas por el equipo de desarrollo
const CATEGORIAS_VALIDAS = [
  'Ética y profesionalismo',
  'Negligencia académica',
  'Abuso y conducta inapropiada',
  'Falsificación de información',
  'Incumplimiento de horario o asistencia'
];

const ESTADOS_VALIDOS = ['pendiente', 'en_revision', 'resuelto', 'desestimado'];

/**
 * Registra un reporte o denuncia de un estudiante hacia un tutor
 * @param {number} sesionId 
 * @param {number} estudianteId 
 * @param {string} categoria 
 * @param {string} motivoDetalle 
 * @returns {Promise<{ok: boolean, statusCode: number, data?: object, error?: string}>}
 */
const registrarReporteTutor = async (sesionId, estudianteId, categoria, motivoDetalle) => {
  try {
    // 1. Validar ID de sesión
    const sId = Number(sesionId);
    if (!sId || !Number.isInteger(sId) || sId <= 0) {
      return {
        ok: false,
        statusCode: 400,
        error: 'El ID de la sesión debe ser un número entero positivo válido.'
      };
    }

    // 2. Validar categoría contra lista predefinida
    if (!categoria || typeof categoria !== 'string') {
      return {
        ok: false,
        statusCode: 400,
        error: 'Debe especificar una categoría válida de la lista predefinida.'
      };
    }

    const categoriaLimpia = categoria.trim();
    const categoriaCoincidente = CATEGORIAS_VALIDAS.find(
      (cat) => cat.toLowerCase() === categoriaLimpia.toLowerCase()
    );

    if (!categoriaCoincidente) {
      return {
        ok: false,
        statusCode: 400,
        error: `Categoría inválida. Opciones permitidas: ${CATEGORIAS_VALIDAS.join(', ')}.`
      };
    }

    // 3. Validar explicación del motivo (mínimo 15 caracteres, máximo 2000)
    if (!motivoDetalle || typeof motivoDetalle !== 'string') {
      return {
        ok: false,
        statusCode: 400,
        error: 'Debe proporcionar una explicación detallada del motivo del reporte.'
      };
    }

    const motivoLimpio = motivoDetalle.trim();
    if (motivoLimpio.length < 15) {
      return {
        ok: false,
        statusCode: 400,
        error: 'La explicación del motivo debe contener al menos 15 caracteres.'
      };
    }

    if (motivoLimpio.length > 2000) {
      return {
        ok: false,
        statusCode: 400,
        error: 'La explicación del motivo no puede exceder los 2000 caracteres.'
      };
    }

    // 4. Verificar existencia de la sesión
    const sesionResult = await db.query(
      'SELECT id, estudiante_id, tutor_id, estado FROM sesiones WHERE id = $1',
      [sId]
    );

    if (sesionResult.rows.length === 0) {
      return {
        ok: false,
        statusCode: 404,
        error: 'Sesión no encontrada.'
      };
    }

    const sesion = sesionResult.rows[0];

    // 5. Validar pertenencia: solo el estudiante que reservó la tutoría puede reportarla
    if (Number(sesion.estudiante_id) !== Number(estudianteId)) {
      return {
        ok: false,
        statusCode: 403,
        error: 'No tienes permiso para reportar esta sesión.'
      };
    }

    // 6. Restricciones de estado de sesión (Criterio 2)
    if (sesion.estado === 'pendiente') {
      return {
        ok: false,
        statusCode: 400,
        error: 'No se puede reportar una sesión pendiente o activa. La sesión debe haber sido atendida.'
      };
    }

    if (sesion.estado === 'cancelada_estudiante' || sesion.estado === 'cancelada_tutor') {
      return {
        ok: false,
        statusCode: 400,
        error: 'No se puede reportar una sesión que fue cancelada.'
      };
    }

    if (sesion.estado !== 'atendida') {
      return {
        ok: false,
        statusCode: 400,
        error: 'El reporte solo puede realizarse para sesiones con estado "Atendido".'
      };
    }

    // 7. Validar si ya existe un reporte registrado para esta sesión
    const reportePrevio = await db.query(
      'SELECT id FROM reportes_tutores WHERE sesion_id = $1',
      [sId]
    );

    if (reportePrevio.rows.length > 0) {
      return {
        ok: false,
        statusCode: 409,
        error: 'Esta sesión ya cuenta con un reporte registrado previamente.'
      };
    }

    // 8. Insertar el nuevo reporte con estado 'pendiente' para revisión del administrador
    const insertResult = await db.query(
      `INSERT INTO reportes_tutores (sesion_id, estudiante_id, tutor_id, categoria, motivo_detalle, estado, fecha_creacion)
       VALUES ($1, $2, $3, $4, $5, 'pendiente', NOW())
       RETURNING id, sesion_id, estudiante_id, tutor_id, categoria, motivo_detalle, estado, fecha_creacion`,
      [sId, estudianteId, sesion.tutor_id, categoriaCoincidente, motivoLimpio]
    );

    return {
      ok: true,
      statusCode: 201,
      data: insertResult.rows[0]
    };

  } catch (error) {
    console.error('[reporteTutor.service] Error en registrarReporteTutor:', error);
    return {
      ok: false,
      statusCode: 500,
      error: 'Error interno del servidor al procesar el reporte.'
    };
  }
};

/**
 * Obtiene el listado de reportes para el panel de administración
 * @param {object} filtros 
 * @returns {Promise<{ok: boolean, statusCode: number, data?: Array, error?: string}>}
 */
const obtenerReportesAdmin = async ({ estado = null, limit = 50, offset = 0 } = {}) => {
  try {
    const params = [];
    let whereClause = '';

    if (estado && typeof estado === 'string') {
      const estadoLimpio = estado.trim().toLowerCase();
      if (ESTADOS_VALIDOS.includes(estadoLimpio)) {
        params.push(estadoLimpio);
        whereClause = `WHERE rt.estado = $${params.length}`;
      }
    }

    params.push(Number(limit) || 50);
    const limitIndex = params.length;

    params.push(Number(offset) || 0);
    const offsetIndex = params.length;

    const query = `
      SELECT 
        rt.id,
        rt.sesion_id,
        rt.categoria,
        rt.motivo_detalle,
        rt.estado,
        rt.resolucion_admin,
        rt.accion_tomada,
        rt.fecha_resolucion,
        rt.fecha_creacion,
        json_build_object(
          'id', est.id,
          'nombre', est.nombre,
          'apellido', est.apellido,
          'correo', est.correo,
          'carnet_id', est.carnet_id
        ) as estudiante,
        json_build_object(
          'id', tut.id,
          'usuario_id', u_tut.id,
          'nombre', u_tut.nombre,
          'apellido', u_tut.apellido,
          'correo', u_tut.correo,
          'carnet_id', u_tut.carnet_id,
          'especialidad', tut.especialidad,
          'estado_aprobacion', u_tut.estado_aprobacion
        ) as tutor,
        json_build_object(
          'id', s.id,
          'fecha', s.fecha,
          'hora', s.hora,
          'materia', s.materia,
          'estado', s.estado
        ) as sesion,
        CASE 
          WHEN adm.id IS NOT NULL THEN json_build_object(
            'id', adm.id,
            'nombre', adm.nombre,
            'apellido', adm.apellido,
            'correo', adm.correo
          )
          ELSE NULL
        END as administrador
      FROM reportes_tutores rt
      JOIN sesiones s ON s.id = rt.sesion_id
      JOIN usuarios est ON est.id = rt.estudiante_id
      JOIN tutores tut ON tut.id = rt.tutor_id
      JOIN usuarios u_tut ON u_tut.id = tut.usuario_id
      LEFT JOIN usuarios adm ON adm.id = rt.administrador_id
      ${whereClause}
      ORDER BY rt.fecha_creacion DESC
      LIMIT $${limitIndex} OFFSET $${offsetIndex}
    `;

    const result = await db.query(query, params);

    return {
      ok: true,
      statusCode: 200,
      data: result.rows
    };
  } catch (error) {
    console.error('[reporteTutor.service] Error en obtenerReportesAdmin:', error);
    return {
      ok: false,
      statusCode: 500,
      error: 'Error interno al consultar los reportes de tutores.'
    };
  }
};

/**
 * Obtiene el detalle de un reporte por ID
 * @param {number} reporteId 
 * @returns {Promise<{ok: boolean, statusCode: number, data?: object, error?: string}>}
 */
const obtenerDetalleReporte = async (reporteId) => {
  try {
    const id = Number(reporteId);
    if (!id || id <= 0) {
      return {
        ok: false,
        statusCode: 400,
        error: 'ID de reporte inválido.'
      };
    }

    const query = `
      SELECT 
        rt.id,
        rt.sesion_id,
        rt.categoria,
        rt.motivo_detalle,
        rt.estado,
        rt.resolucion_admin,
        rt.accion_tomada,
        rt.fecha_resolucion,
        rt.fecha_creacion,
        json_build_object(
          'id', est.id,
          'nombre', est.nombre,
          'apellido', est.apellido,
          'correo', est.correo,
          'carnet_id', est.carnet_id
        ) as estudiante,
        json_build_object(
          'id', tut.id,
          'usuario_id', u_tut.id,
          'nombre', u_tut.nombre,
          'apellido', u_tut.apellido,
          'correo', u_tut.correo,
          'carnet_id', u_tut.carnet_id,
          'especialidad', tut.especialidad,
          'estado_aprobacion', u_tut.estado_aprobacion
        ) as tutor,
        json_build_object(
          'id', s.id,
          'fecha', s.fecha,
          'hora', s.hora,
          'materia', s.materia,
          'estado', s.estado,
          'resumen', s.resumen
        ) as sesion,
        CASE 
          WHEN adm.id IS NOT NULL THEN json_build_object(
            'id', adm.id,
            'nombre', adm.nombre,
            'apellido', adm.apellido,
            'correo', adm.correo
          )
          ELSE NULL
        END as administrador
      FROM reportes_tutores rt
      JOIN sesiones s ON s.id = rt.sesion_id
      JOIN usuarios est ON est.id = rt.estudiante_id
      JOIN tutores tut ON tut.id = rt.tutor_id
      JOIN usuarios u_tut ON u_tut.id = tut.usuario_id
      LEFT JOIN usuarios adm ON adm.id = rt.administrador_id
      WHERE rt.id = $1
    `;

    const result = await db.query(query, [id]);

    if (result.rows.length === 0) {
      return {
        ok: false,
        statusCode: 404,
        error: 'Reporte no encontrado.'
      };
    }

    return {
      ok: true,
      statusCode: 200,
      data: result.rows[0]
    };
  } catch (error) {
    console.error('[reporteTutor.service] Error en obtenerDetalleReporte:', error);
    return {
      ok: false,
      statusCode: 500,
      error: 'Error interno al consultar el reporte.'
    };
  }
};

/**
 * Resuelve un reporte y aplica acciones disciplinarias si es necesario
 * (incluyendo dar de baja al tutor).
 * @param {object} params
 * @param {number} params.reporteId
 * @param {number} params.administradorId
 * @param {string} params.nuevoEstado
 * @param {string} params.resolucionAdmin
 * @param {string} [params.accion] 'ninguna' | 'advertencia' | 'dar_de_baja'
 * @param {string} [params.motivoBaja]
 * @returns {Promise<{ok: boolean, statusCode: number, data?: object, error?: string}>}
 */
const resolverReporteTutor = async ({
  reporteId,
  administradorId,
  nuevoEstado,
  resolucionAdmin,
  accion = 'ninguna',
  motivoBaja = null
}) => {
  try {
    const id = Number(reporteId);
    if (!id || id <= 0) {
      return { ok: false, statusCode: 400, error: 'ID de reporte inválido.' };
    }

    const estadoFinal = (nuevoEstado || '').trim().toLowerCase();
    if (!['en_revision', 'resuelto', 'desestimado'].includes(estadoFinal)) {
      return {
        ok: false,
        statusCode: 400,
        error: 'El nuevo estado debe ser: en_revision, resuelto o desestimado.'
      };
    }

    const resolucionLimpia = (resolucionAdmin || '').trim();
    if (resolucionLimpia.length < 5) {
      return {
        ok: false,
        statusCode: 400,
        error: 'Debe ingresar una resolución o justificación administrativa (mínimo 5 caracteres).'
      };
    }

    // Buscar reporte y datos del tutor
    const reporteResult = await db.query(
      `SELECT rt.*, tut.usuario_id as tutor_usuario_id,
              u_tut.nombre as tutor_nombre, u_tut.apellido as tutor_apellido,
              u_tut.correo as tutor_correo, u_tut.estado_aprobacion as tutor_estado
       FROM reportes_tutores rt
       JOIN tutores tut ON tut.id = rt.tutor_id
       JOIN usuarios u_tut ON u_tut.id = tut.usuario_id
       WHERE rt.id = $1`,
      [id]
    );

    if (reporteResult.rows.length === 0) {
      return { ok: false, statusCode: 404, error: 'Reporte no encontrado.' };
    }

    const reporte = reporteResult.rows[0];
    let tutorDadoDeBaja = false;

    // Si la acción es 'dar_de_baja' y el tutor está activo
    if (accion === 'dar_de_baja') {
      if (reporte.tutor_estado === 'aprobado') {
        const updateTutor = await db.query(
          `UPDATE usuarios SET estado_aprobacion = 'inactivo' WHERE id = $1 RETURNING id, nombre, apellido, correo, rol, estado_aprobacion`,
          [reporte.tutor_usuario_id]
        );

        if (updateTutor.rows.length > 0) {
          tutorDadoDeBaja = true;
          const tutorUsuario = updateTutor.rows[0];
          const motivoRealBaja = motivoBaja || resolucionLimpia;
          // Enviar correo de baja (tolerante a fallos)
          try {
            await enviarCorreoBaja(tutorUsuario, motivoRealBaja);
          } catch (mailErr) {
            console.error('[reporteTutor.service] Error al enviar correo de baja:', mailErr);
          }
        }
      }
    }

    // Actualizar el reporte
    const updateReporte = await db.query(
      `UPDATE reportes_tutores
       SET estado = $1,
           resolucion_admin = $2,
           accion_tomada = $3,
           administrador_id = $4,
           fecha_resolucion = NOW()
       WHERE id = $5
       RETURNING *`,
      [estadoFinal, resolucionLimpia, accion, administradorId, id]
    );

    return {
      ok: true,
      statusCode: 200,
      data: {
        reporte: updateReporte.rows[0],
        tutor_dado_de_baja: tutorDadoDeBaja
      }
    };
  } catch (error) {
    console.error('[reporteTutor.service] Error en resolverReporteTutor:', error);
    return {
      ok: false,
      statusCode: 500,
      error: 'Error interno al resolver el reporte.'
    };
  }
};

module.exports = {
  CATEGORIAS_VALIDAS,
  ESTADOS_VALIDOS,
  registrarReporteTutor,
  obtenerReportesAdmin,
  obtenerDetalleReporte,
  resolverReporteTutor
};
