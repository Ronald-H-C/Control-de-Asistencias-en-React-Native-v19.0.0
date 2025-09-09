const express = require('express');
const router = express.Router();
const coursesController = require('../../controllers/admin/coursesController');
const { authMiddleware, authorizeRoles } = require('../../middlewares/authMiddleware');

router.get('/', authMiddleware, authorizeRoles('admin'), coursesController.getCourses);
router.post('/', authMiddleware, authorizeRoles('admin'), coursesController.createCourse);
router.put('/:id', authMiddleware, authorizeRoles('admin'), coursesController.updateCourse);
router.delete('/:id', authMiddleware, authorizeRoles('admin'), coursesController.deleteCourse);
router.get('/deleted', authMiddleware, authorizeRoles('admin'), coursesController.getDeletedCourses);
router.put('/:id/restore', authMiddleware, authorizeRoles('admin'), coursesController.restoreCourse);

module.exports = router;
