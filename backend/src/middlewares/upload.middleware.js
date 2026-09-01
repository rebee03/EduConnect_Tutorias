const multer = require('multer');
const path = require('path');

// Configuración de almacenamiento local
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (file.fieldname === 'auth2_file') {
      cb(null, 'uploads/auth_files/');
    } else {
      cb(null, 'uploads/profiles/');
    }
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

// Filtro de archivos por tipo
const fileFilter = (req, file, cb) => {
  if (file.fieldname === 'foto') {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('La foto de perfil debe ser una imagen válida (JPG, PNG, etc.).'), false);
    }
  } else if (file.fieldname === 'auth2_file') {
    // Validar nombre exacto exigido por la rúbrica
    if (file.originalname === 'auth2-ayd1.txt') {
      cb(null, true);
    } else {
      cb(new Error('El archivo 2FA debe llamarse exactamente "auth2-ayd1.txt".'), false);
    }
  } else {
    cb(null, true);
  }
};

const upload = multer({ 
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter 
});

module.exports = upload;