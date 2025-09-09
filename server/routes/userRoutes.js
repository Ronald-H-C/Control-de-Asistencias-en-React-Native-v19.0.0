// server/routes/userRoutes.js
const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authMiddleware, authorizeRoles } = require('../middlewares/authMiddleware');

// Obtener todos los usuarios (público o privado según necesidad)
router.get('/', userController.getAllUsers);

// Registro manual
router.post('/register', userController.registerUser);

// Login manual (email y contraseña)
router.post('/login', userController.loginUser);

// ✅ Login con Google (token enviado desde cliente)
router.post('/google-login', userController.loginWithGoogle);

// Obtener usuario autenticado mediante JWT
router.get('/me', authMiddleware, (req, res) => {
    res.json(req.user); // Usuario adjuntado en authMiddleware
});

// Rutas protegidas por rol
router.get('/admin-panel', authMiddleware, authorizeRoles('admin'), (req, res) => {
    res.json({ message: 'Bienvenido Admin', user: req.user });
});

router.get('/user-panel', authMiddleware, authorizeRoles('admin', 'user'), (req, res) => {
    res.json({ message: 'Panel de gestión de alums', user: req.user });
});

router.get('/alum-panel', authMiddleware, authorizeRoles('alum'), (req, res) => {
    res.json({ message: `Bienvenido estudiante: ${req.user.name}` });
});
router.put('/:id', authMiddleware, authorizeRoles('admin'), userController.updateUser);

// Obtener usuarios eliminados
router.get('/deleted', authMiddleware, authorizeRoles('admin'), userController.getDeletedUsers);

// // Esque este es para mi activado logico
// router.put('/:id/state', authMiddleware, authorizeRoles('admin'), userController.updateUserState);
router.put('/:id/deactivate', authMiddleware, authorizeRoles('admin'), userController.deleteUser);

// Activar (estado 1)
router.put('/:id/activate', authMiddleware, authorizeRoles('admin'), userController.updateUserState);
// Obtener todos los alumnos activos
router.get('/students', authMiddleware, authorizeRoles('admin', 'user'), userController.getAllStudents);

module.exports = router;


