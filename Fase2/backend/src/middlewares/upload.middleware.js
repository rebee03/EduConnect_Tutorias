const multer = require('multer');
const path = require('path');
const fs = require('fs');

const authDir = path.join(__dirname, '../../uploads/auth_files');
const profileDir = path.join(__dirname, '../../uploads/profiles');

if (!fs.existsSync(authDir)) fs.mkdirSync(authDir, { recursive: true });
if (!fs.existsSync(profileDir)) fs.mkdirSync(profileDir, { recursive: true });

const diskStorageFoto = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, profileDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const diskStorage2FA = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, authDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, `auth2-${uniqueSuffix}.txt`);
  }
});

const uploadFoto = multer({
  storage: diskStorageFoto,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('La foto de perfil debe ser una imagen válida.'), false);
    }
  }
});

// MODIFICACIÓN CLAVE AQUÍ: Acepta 'auth2-ayd1' sin restricciones estrictas de mimetype que a veces fallan según el OS
const upload2FA = multer({
  storage: diskStorage2FA,
  limits: { fileSize: 1 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (file.fieldname === 'auth2-ayd1') {
      cb(null, true);
    } else {
      cb(new Error('Campo de archivo no válido.'), false);
    }
  }
});

module.exports = {
  uploadFoto,
  upload2FA
};