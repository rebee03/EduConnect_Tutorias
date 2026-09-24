const express = require('express');
const router = express.Router();

const { verifyToken } = require('../middlewares/auth.middleware');
const { uploadFoto } = require('../middlewares/upload.middleware');
const {
  getProfile,
  updateProfile,
  getTutors
} = require('../controllers/user.controller');

router.get('/profile', verifyToken, getProfile);

router.put('/profile', verifyToken, uploadFoto.single('foto'), updateProfile);

router.get('/tutores', verifyToken, getTutors);

module.exports = router;