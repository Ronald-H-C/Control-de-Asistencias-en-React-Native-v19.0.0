// const express = require('express');
// const router = express.Router();
// const courseStudentController = require('../../controllers/user/courseStudentController');
// const { authMiddleware, authorizeRoles } = require('../../middlewares/authMiddleware');

// // 📌 Obtener estudiantes de los cursos del profesor
// router.get('/', authMiddleware, authorizeRoles('user'), courseStudentController.getCourseStudents);

// // 📌 Asignar estudiante a un curso
// router.post('/', authMiddleware, authorizeRoles('user'), courseStudentController.assignStudent);

// // 📌 Eliminar asignación de estudiante (lógico)
// router.delete('/:id', authMiddleware, authorizeRoles('user'), courseStudentController.deleteCourseStudent);

// module.exports = router;
const express = require("express");
const router = express.Router();
const courseStudentController = require("../../controllers/user/courseStudentController");
const { authMiddleware, authorizeRoles } = require("../../middlewares/authMiddleware");

router.get('/available/:courseId', authMiddleware, authorizeRoles('user'), courseStudentController.getAvailableStudents);
router.get('/:courseId', authMiddleware, authorizeRoles('user'), courseStudentController.getCourseStudents);
router.post('/:courseId', authMiddleware, authorizeRoles('user'), courseStudentController.assignStudent);
router.delete('/:courseId/:studentId', authMiddleware, authorizeRoles('user'), courseStudentController.removeStudent);


module.exports = router;
