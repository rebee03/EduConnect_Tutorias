const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middlewares/auth.middleware');
const upload = require('../middlewares/upload.middleware');
const { getProfile, updateProfile } = require('../controllers/user.controller');

// Rutas protegidas por JWT
router.get('/profile', verifyToken, getProfile);
router.put('/profile', verifyToken, upload.single('foto'), updateProfile);

module.exports = router;