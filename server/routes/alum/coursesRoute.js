const express = require("express");
const router = express.Router();
const courseStudentController = require("../../controllers/alum/coursesController");
const { authMiddleware, authorizeRoles } = require("../../middlewares/authMiddleware");

// 📌 Obtener cursos en los que el alumno está inscrito
router.get(
    "/",
    authMiddleware,
    authorizeRoles("alum"), // 👈 solo alumnos
    courseStudentController.getMyCourses
);

// 📌 Verificar si el QR está habilitado para un curso
router.get(
    "/:courseId/qr",
    authMiddleware,
    authorizeRoles("alum"),
    courseStudentController.checkQR
);

// 📌 Registrar asistencia al escanear QR
router.post(
    "/:courseId/attendance",
    authMiddleware,
    authorizeRoles("alum"),
    courseStudentController.registerAttendance
);

module.exports = router;
