const fs = require('fs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
const { hashPassword, comparePassword } = require('../utils/hash');
const { isValidPassword, isValidEmail, isValidPhone } = require('../utils/validators');
const { enviarCorreoSolicitudRecibida } = require('../services/notificacionesCuenta.service');
const { generarTokenUnico, enviarCorreoToken } = require('../services/auth.service');

const JWT_SECRET = process.env.JWT_SECRET || 'clave_secreta_educonnect_ayd1';

// =====================================================================
// REGISTRO DE ESTUDIANTE
// =====================================================================
const registerEstudiante = async (req, res) => {
  try {
    const { nombre, apellido, carnet_id, correo, contrasena, telefono, direccion, fecha_nacimiento, genero } = req.body;

    if (!nombre || !apellido || !carnet_id || !correo || !contrasena) {
      return res.status(400).json({ error: 'Todos los campos obligatorios deben ser completados.' });
    }

    if (!isValidEmail(correo)) return res.status(400).json({ error: 'Formato de correo inválido.' });
    if (!isValidPassword(contrasena)) {
      return res.status(400).json({ error: 'La contraseña debe tener mínimo 8 caracteres, al menos una mayúscula, una minúscula y un número.' });
    }
    if (!isValidPhone(telefono)) return res.status(400).json({ error: 'Número de teléfono inválido.' });

    const duplicateCheck = await db.query(
      'SELECT id FROM usuarios WHERE correo = $1 OR carnet_id = $2',
      [correo, carnet_id]
    );
    if (duplicateCheck.rows.length > 0) {
      return res.status(400).json({ error: 'El correo electrónico o el carnet/ID ya se encuentran registrados.' });
    }

    if (!req.files || !req.files.foto) {
      return res.status(400).json({ error: 'La fotografía de perfil es obligatoria para el registro de Estudiantes en Fase 2.' });
    }
    if (!req.files || !req.files.archivo_pdf) {
      return res.status(400).json({ error: 'El archivo PDF del carnet es obligatorio.' });
    }

    const contrasenaHash = await hashPassword(contrasena);
    
    const fotoUrl = `uploads/profiles/${req.files.foto[0].filename}`;
    const documentoPdfUrl = `uploads/profiles/${req.files.archivo_pdf[0].filename}`;

    const result = await db.query(
      `INSERT INTO usuarios 
       (nombre, apellido, carnet_id, correo, contrasena_hash, telefono, direccion, fecha_nacimiento, genero, foto_url, documento_pdf_url, rol, estado_aprobacion)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 'estudiante', 'pendiente')
       RETURNING id, nombre, apellido, correo, rol, estado_aprobacion`,
      [nombre, apellido, carnet_id, correo, contrasenaHash, telefono, direccion, fecha_nacimiento, genero, fotoUrl, documentoPdfUrl]
    );

    const usuario = result.rows[0];

    // Acuse de recibo (HU-001): avisa al estudiante que su solicitud quedó
    // pendiente. Tolerante a fallos: el registro ya se completó.
    const acuse = await enviarCorreoSolicitudRecibida(usuario);

    return res.status(201).json({
      message: 'Registro de estudiante exitoso. Tu cuenta está en espera de aprobación por el administrador.',
      user: usuario,
      correo_enviado: acuse.ok
    });

  } catch (error) {
    console.error('Error en registerEstudiante:', error);
    return res.status(500).json({ error: 'Error interno del servidor al procesar el registro.' });
  }
};

// =====================================================================
// REGISTRO DE TUTOR
// =====================================================================
const registerTutor = async (req, res) => {
  try {
    const { 
      nombre, apellido, carnet_id, correo, contrasena, telefono, direccion, 
      fecha_nacimiento, genero, numero_identificacion_tutor, especialidad, 
      direccion_tutoria, anio_inicio_tutorias, universidad_graduacion 
    } = req.body;

    if (!req.files || !req.files.foto) {
      return res.status(400).json({ error: 'La fotografía de perfil es obligatoria para el registro de Tutores.' });
    }
    if (!req.files || !req.files.archivo_pdf) {
      return res.status(400).json({ error: 'El archivo PDF del CV es obligatorio.' });
    }

    if (!nombre || !apellido || !carnet_id || !correo || !contrasena || !numero_identificacion_tutor || !especialidad || !direccion_tutoria) {
      return res.status(400).json({ error: 'Todos los campos requeridos para el tutor deben ser completados.' });
    }

    if (!isValidEmail(correo)) return res.status(400).json({ error: 'Formato de correo inválido.' });
    if (!isValidPassword(contrasena)) {
      return res.status(400).json({ error: 'La contraseña debe tener mínimo 8 caracteres, al menos una mayúscula, una minúscula y un número.' });
    }

    const duplicateCheck = await db.query(
      `SELECT u.id FROM usuarios u 
       LEFT JOIN tutores t ON u.id = t.usuario_id 
       WHERE u.correo = $1 OR u.carnet_id = $2 OR t.numero_identificacion_tutor = $3`,
      [correo, carnet_id, numero_identificacion_tutor]
    );
    if (duplicateCheck.rows.length > 0) {
      return res.status(400).json({ error: 'El correo, carnet o número de identificación del tutor ya están registrados.' });
    }

    const contrasenaHash = await hashPassword(contrasena);
    const fotoUrl = `uploads/profiles/${req.files.foto[0].filename}`;
    const documentoPdfUrl = `uploads/profiles/${req.files.archivo_pdf[0].filename}`;

    await db.query('BEGIN');

    const userResult = await db.query(
      `INSERT INTO usuarios 
       (nombre, apellido, carnet_id, correo, contrasena_hash, telefono, direccion, fecha_nacimiento, genero, foto_url, documento_pdf_url, rol, estado_aprobacion)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 'tutor', 'pendiente')
       RETURNING id, nombre, apellido, correo, rol`,
      [nombre, apellido, carnet_id, correo, contrasenaHash, telefono, direccion, fecha_nacimiento, genero, fotoUrl, documentoPdfUrl]
    );

    const usuario = userResult.rows[0];
    const usuarioId = usuario.id;

    await db.query(
      `INSERT INTO tutores 
       (usuario_id, numero_identificacion_tutor, especialidad, direccion_tutoria, anio_inicio_tutorias, universidad_graduacion)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [usuarioId, numero_identificacion_tutor, especialidad, direccion_tutoria, anio_inicio_tutorias || null, universidad_graduacion || null]
    );

    await db.query('COMMIT');

    // Acuse de recibo (HU-001): avisa al tutor que su solicitud quedó
    // pendiente. Tolerante a fallos: el registro ya se completó.
    const acuse = await enviarCorreoSolicitudRecibida(usuario);

    return res.status(201).json({
      message: 'Registro de tutor exitoso. Tu cuenta se encuentra en estado pendiente de aprobación.',
      usuario_id: usuarioId,
      correo_enviado: acuse.ok
    });

  } catch (error) {
    await db.query('ROLLBACK');
    console.error('Error en registerTutor:', error);
    return res.status(500).json({ error: 'Error interno del servidor al registrar el tutor.' });
  }
};

// =====================================================================
// LOGIN ESTÁNDAR / 1FA (Estudiantes, Tutores y Fase 1 Admin)
// =====================================================================
const login = async (req, res) => {
  try {
    const { correo, contrasena, token: tokenIngresado } = req.body;

    // 1. Validar que al menos venga el correo y (contrasena o token)
    if (!correo || (!contrasena && !tokenIngresado)) {
      return res.status(400).json({ error: 'Debes proporcionar correo y contraseña (o tu token de primer inicio).' });
    }

    const result = await db.query('SELECT * FROM usuarios WHERE correo = $1', [correo]);
    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Credenciales inválidas.' });
    }

    const usuario = result.rows[0];

    // 2. Verificar aprobación administrativa antes de permitir cualquier acceso
    if (usuario.estado_aprobacion === 'pendiente') {
      return res.status(403).json({ error: 'Tu cuenta se encuentra en espera de aprobación por el administrador.' });
    }
    if (usuario.estado_aprobacion === 'rechazado') {
      return res.status(403).json({ error: 'Tu solicitud de registro ha sido rechazada.' });
    }
    if (usuario.estado_aprobacion === 'inactivo') {
      return res.status(403).json({ error: 'Tu usuario ha sido dado de baja en el sistema.' });
    }

    // 3. Verificar si está intentando iniciar sesión con Token (Primer inicio)
    if (tokenIngresado) {
      // Si el usuario ya no tiene token en la BD (porque ya se usó antes o ya fue validado)
      if (!usuario.token_recuperacion) {
        return res.status(400).json({ error: 'Token no válido, se usó previamente.' });
      }

      if (usuario.token_recuperacion !== tokenIngresado) {
        return res.status(401).json({ error: 'El token de verificación es inválido.' });
      }

      if (usuario.token_expiracion && new Date() > new Date(usuario.token_expiracion)) {
        return res.status(401).json({ error: 'El token de verificación ha expirado.' });
      }

      // Limpiar los tokens de la base de datos de este usuario específico para marcar que ya fue usado
      await db.query(
        `UPDATE usuarios 
         SET token_recuperacion = NULL, token_expiracion = NULL 
         WHERE id = $1`,
        [usuario.id]
      );
    } else {
      // 4. Inicio de sesión normal con contraseña
      if (!contrasena) {
        return res.status(400).json({ error: 'Debes proporcionar tu contraseña.' });
      }

      const isMatch = await comparePassword(contrasena, usuario.contrasena_hash);
      if (!isMatch) {
        return res.status(401).json({ error: 'Credenciales inválidas.' });
      }
    }

    // 5. Verificación de 2FA para Administradores
    if (usuario.rol === 'administrador') {
      const tempToken = jwt.sign(
        { id: usuario.id, rol: usuario.rol, step: '2fa_pending' },
        JWT_SECRET,
        { expiresIn: '10m' }
      );
      return res.status(200).json({
        requires2FA: true,
        message: 'Fase 1 superada. Sube el archivo auth2-ayd1 para completar la autenticación 2FA.',
        tempToken
      });
    }

    // 6. Generación del Token JWT final para la sesión
    const token = jwt.sign(
      { id: usuario.id, rol: usuario.rol, correo: usuario.correo },
      JWT_SECRET,
      { expiresIn: '8h' }
    );

    return res.status(200).json({
      message: 'Inicio de sesión exitoso.',
      token,
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        apellido: usuario.apellido,
        correo: usuario.correo,
        rol: usuario.rol,
        foto_url: usuario.foto_url
      }
    });

  } catch (error) {
    console.error(">>> ERROR REAL EN LOGIN:", error);
    return res.status(500).json({ error: 'Error interno del servidor en inicio de sesión.' });
  }
};
// =====================================================================
// AUTENTICACIÓN ADMINISTRADOR - FASE 2FA (Lectura física en disco)
// =====================================================================
const verifyAdmin2FA = async (req, res) => {
  console.log('=== DEBUGGING MULTER 2FA ===');
  console.log('req.file:', req.file);
  console.log('req.body:', req.body);
  console.log('============================');

  if (!req.file) {
    return res.status(400).json({ 
      error: 'Multer no recibió el archivo. Revisa que el campo se llame "auth2-ayd1" y que el archivo sea .txt' 
    });
  } 

  try {
    const { usuario_id } = req.body;
    if (!usuario_id) {
      return res.status(400).json({ error: 'Falta el ID de usuario administrador.' });
    }

    const adminQuery = await db.query(
      `SELECT a.password_2fa_hash, u.id, u.nombre, u.apellido, u.correo, u.rol 
       FROM administradores a 
       JOIN usuarios u ON a.usuario_id = u.id 
       WHERE a.usuario_id = $1`,
      [usuario_id]
    );

    if (adminQuery.rows.length === 0) {
      return res.status(404).json({ error: 'Registro de Administrador no encontrado.' });
    }

    const adminData = adminQuery.rows[0];

    // Leer el contenido directamente del archivo persistido por Multer
    const fileContent = fs.readFileSync(req.file.path, 'utf8').trim();

    if (!fileContent) {
      return res.status(400).json({ error: 'El archivo 2FA se encuentra vacío.' });
    }

    const isMatch2FA = await comparePassword(fileContent, adminData.password_2fa_hash);
    if (!isMatch2FA) {
      return res.status(401).json({ error: 'La clave del archivo auth2-ayd1 no es válida para la autenticación 2FA.' });
    }

    const token = jwt.sign(
      { id: adminData.id, rol: adminData.rol, correo: adminData.correo },
      JWT_SECRET,
      { expiresIn: '8h' }
    );

    return res.status(200).json({
      message: 'Autenticación de Administrador completada con éxito (2FA).',
      token,
      usuario: {
        id: adminData.id,
        nombre: adminData.nombre,
        apellido: adminData.apellido,
        correo: adminData.correo,
        rol: adminData.rol
      }
    });

  } catch (error) {
    console.error('Error en verifyAdmin2FA:', error);
    return res.status(500).json({ error: 'Error al validar el archivo 2FA.' });
  }
};

// =====================================================================
// SOLICITAR TOKEN DE VERIFICACIÓN POR CORREO
// =====================================================================
const solicitarTokenVerificacion = async (req, res) => {
    try {
        const { email } = req.body;

        if (!email) {
            return res.status(400).json({ ok: false, message: 'El correo electrónico es obligatorio.' });
        }

        // 1. Generar el token único
        const token = generarTokenUnico();

        // 2. Enviar el correo usando la plantilla HTML de tokens
        const resultadoEnvio = await enviarCorreoToken(email, token);

        if (!resultadoEnvio.ok) {
            return res.status(500).json({ 
                ok: false, 
                message: 'No se pudo enviar el correo electrónico.', 
                error: resultadoEnvio.error 
            });
        }

        return res.status(200).json({
            ok: true,
            message: 'Token generado y correo enviado exitosamente con la plantilla HTML.'
        });

    } catch (error) {
        console.error('Error en solicitarTokenVerificacion:', error);
        return res.status(500).json({ ok: false, message: 'Error interno del servidor.' });
    }
};

module.exports = {
  registerEstudiante,
  registerTutor,
  login,
  verifyAdmin2FA,
  solicitarTokenVerificacion
};