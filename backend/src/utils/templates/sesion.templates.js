const { baseTemplate } = require('./base.template');
const { formatearFecha } = require('./cuenta.templates');

// =====================================================================
// Plantillas de correo relacionadas con las sesiones de tutoría.
// [HU-016] Notificación al estudiante cuando el TUTOR cancela una sesión.
// =====================================================================

// El campo `hora` llega desde PostgreSQL como TIME ("14:00:00"); se
// recorta a HH:MM para mostrarlo. Si viniera vacío se deja tal cual.
const formatearHora = (hora) =>
  typeof hora === 'string' && hora.length >= 5 ? hora.slice(0, 5) : hora;

/**
 * Correo que recibe el estudiante cuando el tutor cancela la sesión.
 * Incluye (RF-019 / HU-016): fecha, hora, materia, nombre del tutor,
 * motivo de la cancelación y un mensaje de disculpa.
 *
 * @param {Object}  datos
 * @param {Object}  datos.estudiante  { nombre, apellido, correo }
 * @param {Object}  datos.tutor       { nombre, apellido }
 * @param {Object}  datos.sesion      { fecha, hora, materia }
 * @param {string}  datos.motivo      Motivo de la cancelación.
 */
const correoCancelacionSesionTutor = ({ estudiante, tutor, sesion, motivo }) =>
  baseTemplate({
    titulo: 'Tu sesión de tutoría fue cancelada',
    cuerpo: `
      <p>Hola <strong>${estudiante.nombre} ${estudiante.apellido}</strong>,</p>
      <p>Te informamos que el tutor <strong>${tutor.nombre} ${tutor.apellido}</strong>
         canceló la siguiente sesión de tutoría:</p>
      <table role="presentation" cellpadding="0" cellspacing="0"
             style="margin:16px 0; font-size:15px; color:#374151;">
        <tr>
          <td style="padding:4px 12px 4px 0; color:#6b7280;">Materia</td>
          <td style="padding:4px 0;"><strong>${sesion.materia}</strong></td>
        </tr>
        <tr>
          <td style="padding:4px 12px 4px 0; color:#6b7280;">Fecha</td>
          <td style="padding:4px 0;"><strong>${formatearFecha(new Date(sesion.fecha))}</strong></td>
        </tr>
        <tr>
          <td style="padding:4px 12px 4px 0; color:#6b7280;">Hora</td>
          <td style="padding:4px 0;"><strong>${formatearHora(sesion.hora)}</strong></td>
        </tr>
        <tr>
          <td style="padding:4px 12px 4px 0; color:#6b7280;">Tutor</td>
          <td style="padding:4px 0;"><strong>${tutor.nombre} ${tutor.apellido}</strong></td>
        </tr>
      </table>
      <p><strong>Motivo:</strong> ${motivo}</p>
      <p>Lamentamos los inconvenientes que esta cancelación pueda causarte. El horario
         quedó liberado, por lo que puedes programar una nueva sesión con este u otro
         tutor cuando lo necesites.</p>
      <p>Gracias por tu comprensión.</p>
    `,
  });

module.exports = { correoCancelacionSesionTutor, formatearHora };
