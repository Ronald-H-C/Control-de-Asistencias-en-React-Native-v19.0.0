// server/routes/courseStudentsRoutes.js
const express = require('express');
const router = express.Router();

const courseStudentsController = require('../../controllers/admin/courseStudentsController');
const { authMiddleware, authorizeRoles } = require('../../middlewares/authMiddleware');

// Alumnos activos de un curso
router.get('/:courseId', authMiddleware, authorizeRoles('admin', 'user'), courseStudentsController.getCourseStudents);

// Alumnos eliminados de un curso
router.get('/:courseId/deleted', authMiddleware, authorizeRoles('admin'), courseStudentsController.getDeletedCourseStudents);

// Alumnos disponibles para asignar (nuevo)
router.get('/available/:courseId', authMiddleware, authorizeRoles('admin', 'user'), courseStudentsController.getAvailableStudents);

// Asignar alumno a un curso
router.post('/:courseId', authMiddleware, authorizeRoles('admin', 'user'), courseStudentsController.assignStudent);

// Remover alumno de un curso (eliminado lógico) - permitimos DELETE en frontend
router.delete('/:courseId/:studentId', authMiddleware, authorizeRoles('admin', 'user'), courseStudentsController.removeStudent);

// Restaurar alumno eliminado
router.put('/:courseId/:studentId/restore', authMiddleware, authorizeRoles('admin', 'user'), courseStudentsController.restoreStudent);

module.exports = router;
