// const express = require('express');
// const router = express.Router();
// const reportsAssistanceController = require('../../controllers/user/reportsAssistanceController');
// const { authMiddleware, authorizeRoles } = require('../../middlewares/authMiddleware');




// // 📌 Reporte por curso
// router.get('/:courseId', authMiddleware, authorizeRoles('user'), reportsAssistanceController.getCourseReport);

// module.exports = router;
const express = require("express");
const router = express.Router();
const reportsAssistanceController = require("../../controllers/user/reportsAssistanceController");
const { authMiddleware, authorizeRoles } = require("../../middlewares/authMiddleware");

// 📌 Reporte JSON (visualización en frontend)
router.get(
    "/:courseId",
    authMiddleware,
    authorizeRoles("user"),
    reportsAssistanceController.getCourseReport
);

// 📌 Exportar Excel
router.get(
    "/:courseId/export",
    authMiddleware,
    authorizeRoles("user"),
    reportsAssistanceController.exportCourseReportExcel
);

module.exports = router;

