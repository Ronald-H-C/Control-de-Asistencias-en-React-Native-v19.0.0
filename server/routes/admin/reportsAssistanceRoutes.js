// server/routes/reportsAssistanceRoutes.js
const express = require('express');
const router = express.Router();
const controller = require('../../controllers/admin/reportsAssistanceController');
const { authMiddleware, authorizeRoles } = require('../../middlewares/authMiddleware');

// Cursos del profesor (admin puede pedir cualquier teacherId)
router.get('/courses/teacher/:teacherId', authMiddleware, authorizeRoles('admin', 'user'), controller.getCoursesByTeacher);

// Cursos del profesor autenticado (shortcut)
router.get('/courses/mine', authMiddleware, authorizeRoles('user', 'admin'), controller.getCoursesMine);

// Obtener asistencia por curso (lista alumnos + estado). Query param: ?date=YYYY-MM-DD
router.get('/course/:courseId', authMiddleware, authorizeRoles('admin', 'user'), controller.getAttendanceByCourse);

// CRUD básico sobre reports_assistance
router.get('/:id', authMiddleware, authorizeRoles('admin', 'user'), controller.getById);
router.post('/', authMiddleware, authorizeRoles('admin', 'user'), controller.create);
router.put('/:id', authMiddleware, authorizeRoles('admin', 'user'), controller.update);
router.delete('/:id', authMiddleware, authorizeRoles('admin', 'user'), controller.delete);

// Eliminados y restaurar (admin)
router.get('/deleted/all', authMiddleware, authorizeRoles('admin'), controller.getDeleted);
router.put('/:id/restore', authMiddleware, authorizeRoles('admin'), controller.restore);

module.exports = router;
