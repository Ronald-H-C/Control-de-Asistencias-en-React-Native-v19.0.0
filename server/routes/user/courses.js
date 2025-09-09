const express = require('express');
const router = express.Router();
const coursesController = require('../../controllers/user/courseController');
const { authMiddleware, authorizeRoles } = require('../../middlewares/authMiddleware');

// Obtener cursos del profesor
router.get('/', authMiddleware, authorizeRoles('user'), coursesController.getCourses);

// Crear un nuevo curso
router.post('/', authMiddleware, authorizeRoles('user'), coursesController.createCourse);

// Actualizar un curso
router.put('/:id', authMiddleware, authorizeRoles('user'), coursesController.updateCourse);

// Eliminar (lógico) un curso
router.delete('/:id', authMiddleware, authorizeRoles('user'), coursesController.deleteCourse);

module.exports = router;

