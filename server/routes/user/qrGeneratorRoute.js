const express = require('express');
const router = express.Router();
const qrGeneratorController = require('../../controllers/user/qrGeneratorController');
const { authMiddleware, authorizeRoles } = require('../../middlewares/authMiddleware');

// 📌 Profesor habilita y deshabilita QR
router.post('/enable/:courseId', authMiddleware, authorizeRoles('user'), qrGeneratorController.enableQR);
router.post('/disable/:courseId', authMiddleware, authorizeRoles('user'), qrGeneratorController.disableQR);

// 📌 Alumno registra asistencia escaneando QR
router.post('/register', authMiddleware, authorizeRoles('alum'), qrGeneratorController.registerAttendance);

module.exports = router;
