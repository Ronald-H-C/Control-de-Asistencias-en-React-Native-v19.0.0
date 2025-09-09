const express = require('express');
const router = express.Router();
const profileController = require('../../controllers/user/profileController');
const { authMiddleware, authorizeRoles } = require('../../middlewares/authMiddleware');

// 📌 Obtener perfil del usuario autenticado
router.get('/', authMiddleware, authorizeRoles('user'), profileController.getProfile);

// 📌 Actualizar perfil del usuario autenticado
router.put('/', authMiddleware, authorizeRoles('user'), profileController.updateProfile);

// 📌 Cambiar contraseña del usuario autenticado
router.put('/change-password', authMiddleware, authorizeRoles('user'), profileController.changePassword);

module.exports = router;
