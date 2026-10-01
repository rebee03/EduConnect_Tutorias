// =====================================================================
// Plantilla HTML base reutilizable para los correos transaccionales.
// Recibe un título y un cuerpo (HTML) y los envuelve en una estructura
// con estilos en línea (compatibilidad con clientes de correo).
// =====================================================================

const baseTemplate = ({ titulo, cuerpo, piePagina }) => `
<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${titulo}</title>
</head>
<body style="margin:0; padding:0; background-color:#f2f4f8; font-family:Arial, Helvetica, sans-serif; color:#1f2937;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f2f4f8; padding:24px 0;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px; width:100%; background-color:#ffffff; border-radius:8px; overflow:hidden; box-shadow:0 1px 4px rgba(0,0,0,0.08);">
          <tr>
            <td style="background-color:#1d4ed8; padding:20px 32px;">
              <!-- Logo corporativo incrustado mediante CID apuntando a Fase2/backend/assets/logo.png -->
              <img src="cid:logo_educonnect" alt="EduConnect Logo" style="max-width: 130px; display: block; height: auto;" />
            </td>
          </tr>
          <tr>
            <td style="padding:32px;">
              <h1 style="margin:0 0 16px; font-size:20px; color:#111827;">${titulo}</h1>
              <div style="font-size:15px; line-height:1.6; color:#374151;">
                ${cuerpo}
              </div>
            </td>
          </tr>
          <tr>
            <td style="padding:20px 32px; background-color:#f9fafb; border-top:1px solid #e5e7eb; font-size:12px; color:#6b7280;">
              ${piePagina || 'Este es un correo automático de EduConnect. Por favor no respondas a este mensaje.'}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`;

module.exports = { baseTemplate };