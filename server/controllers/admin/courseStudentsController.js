// server/controllers/courseStudentsController.js
// const db = require('../../config/database');
const { db, dbPromise } = require('../../config/database');
// Obtener alumnos asignados a un curso (activos)
exports.getCourseStudents = (req, res) => {
    const { courseId } = req.params;
    const courseIdInt = parseInt(courseId, 10);
    if (isNaN(courseIdInt)) return res.status(400).json({ error: 'courseId inválido' });

    const sql = `
    SELECT u.id, u.name, u.firstLastName, u.secondLastName, u.email
    FROM course_students cs
    JOIN users u ON u.id = cs.student_id
    WHERE cs.course_id = ? AND cs.state = 1 AND u.state = 1
    ORDER BY u.name
  `;
    db.query(sql, [courseIdInt], (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: 'Error al obtener alumnos del curso' });
        }
        res.json(results);
    });
};

// Obtener alumnos eliminados de un curso
exports.getDeletedCourseStudents = (req, res) => {
    const { courseId } = req.params;
    const courseIdInt = parseInt(courseId, 10);
    if (isNaN(courseIdInt)) return res.status(400).json({ error: 'courseId inválido' });

    const sql = `
    SELECT u.id, u.name, u.firstLastName, u.secondLastName, u.email, cs.updated_at AS deleted_at
    FROM course_students cs
    JOIN users u ON u.id = cs.student_id
    WHERE cs.course_id = ? AND cs.state = 0
    ORDER BY cs.updated_at DESC
  `;
    db.query(sql, [courseIdInt], (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: 'Error al obtener alumnos eliminados del curso' });
        }
        res.json(results);
    });
};

// **Nuevo**: Obtener alumnos disponibles (no asignados activamente al curso)
exports.getAvailableStudents = (req, res) => {
    const { courseId } = req.params;
    const courseIdInt = parseInt(courseId, 10);
    if (isNaN(courseIdInt)) return res.status(400).json({ error: 'courseId inválido' });

    const sql = `
    SELECT u.id, u.name, u.firstLastName, u.secondLastName, u.email
    FROM users u
    WHERE u.role = 'alum' AND u.state = 1
      AND NOT EXISTS (
        SELECT 1 FROM course_students cs
        WHERE cs.course_id = ? AND cs.student_id = u.id AND cs.state = 1
      )
    ORDER BY u.name
  `;

    db.query(sql, [courseIdInt], (err, results) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: 'Error al obtener alumnos disponibles' });
        }
        res.json(results);
    });
};

// Asignar alumno (crear o restaurar si ya existía)
exports.assignStudent = (req, res) => {
    const { courseId } = req.params;
    const student_id = req.body.student_id;
    const courseIdInt = parseInt(courseId, 10);
    const studentIdInt = parseInt(student_id, 10);

    if (isNaN(courseIdInt) || isNaN(studentIdInt)) return res.status(400).json({ error: 'IDs inválidos' });

    const sql = `
    INSERT INTO course_students (course_id, student_id, state, created_by)
    VALUES (?, ?, 1, ?)
    ON DUPLICATE KEY UPDATE state = 1, updated_by = ?, updated_at = NOW()
  `;

    db.query(sql, [courseIdInt, studentIdInt, req.user.id, req.user.id], (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: 'Error al asignar alumno' });
        }
        res.json({ message: 'Alumno asignado correctamente' });
    });
};

// Eliminar alumno (lógico)
exports.removeStudent = (req, res) => {
    const { courseId, studentId } = req.params;
    const courseIdInt = parseInt(courseId, 10);
    const studentIdInt = parseInt(studentId, 10);
    if (isNaN(courseIdInt) || isNaN(studentIdInt)) return res.status(400).json({ error: 'IDs inválidos' });

    const sql = `
    UPDATE course_students
    SET state = 0, updated_by = ?, updated_at = NOW()
    WHERE course_id = ? AND student_id = ?
  `;

    db.query(sql, [req.user.id, courseIdInt, studentIdInt], (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: 'Error al remover alumno' });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Asignación no encontrada' });
        }
        res.json({ message: 'Alumno removido del curso' });
    });
};

// Restaurar alumno eliminado
exports.restoreStudent = (req, res) => {
    const { courseId, studentId } = req.params;
    const courseIdInt = parseInt(courseId, 10);
    const studentIdInt = parseInt(studentId, 10);
    if (isNaN(courseIdInt) || isNaN(studentIdInt)) return res.status(400).json({ error: 'IDs inválidos' });

    const sql = `
    UPDATE course_students
    SET state = 1, updated_by = ?, updated_at = NOW()
    WHERE course_id = ? AND student_id = ?
  `;

    db.query(sql, [req.user.id, courseIdInt, studentIdInt], (err, result) => {
        if (err) {
            console.error(err);
            return res.status(500).json({ error: 'Error al restaurar alumno' });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ error: 'Asignación no encontrada' });
        }
        res.json({ message: 'Alumno restaurado correctamente' });
    });
};
