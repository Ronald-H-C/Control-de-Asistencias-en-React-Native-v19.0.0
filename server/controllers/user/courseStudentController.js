// const db = require('../../config/database');
const { db, dbPromise } = require('../../config/database');
// 📌 Obtener estudiantes asignados a un curso
exports.getCourseStudents = (req, res) => {
    const { courseId } = req.params;
    const sql = `
        SELECT u.id, u.name, u.firstLastName, u.secondLastName
        FROM course_students cs
        JOIN users u ON u.id = cs.student_id
        WHERE cs.course_id = ? AND cs.state = 1
    `;
    db.query(sql, [courseId], (err, results) => {
        if (err) {
            console.error("Error SQL:", err);
            return res.status(500).json({ error: "Error al obtener alumnos asignados" });
        }
        res.json(results);
    });
};

// 📌 Alumnos disponibles (que NO estén en el curso)
exports.getAvailableStudents = (req, res) => {
    const { courseId } = req.params;
    const sql = `
        SELECT u.id, u.name, u.firstLastName, u.secondLastName
        FROM users u
        WHERE u.role = 'alum'
          AND u.state = 1
          AND u.id NOT IN (
              SELECT student_id
              FROM course_students
              WHERE course_id = ? AND state = 1
          )
    `;
    db.query(sql, [courseId], (err, results) => {
        if (err) {
            console.error("Error SQL:", err);
            return res.status(500).json({ error: "Error al obtener alumnos disponibles" });
        }
        res.json(results);
    });
};

// 📌 Asignar estudiante a un curso
exports.assignStudent = (req, res) => {
    const { courseId } = req.params;
    const { student_id } = req.body;
    const userId = req.user.id; // profesor que asigna

    const sql = `
        INSERT INTO course_students (course_id, student_id, created_by, state)
        VALUES (?, ?, ?, 1)
    `;

    db.query(sql, [courseId, student_id, userId], (err, result) => {
        if (err) {
            if (err.code === "ER_DUP_ENTRY") {
                return res.status(400).json({ message: "El alumno ya está asignado a este curso" });
            }
            console.error("assignStudent:", err);
            return res.status(500).json({ message: "Error al asignar alumno" });
        }
        res.json({ message: "Alumno asignado correctamente" });
    });
};

// 📌 Remover estudiante de un curso (borrado lógico)
exports.removeStudent = (req, res) => {
    const { courseId, studentId } = req.params;
    const userId = req.user.id;

    const sql = `
        UPDATE course_students 
        SET state = 0, updated_by = ?, updated_at = NOW()
        WHERE course_id = ? AND student_id = ? AND state = 1
    `;

    db.query(sql, [userId, courseId, studentId], (err, result) => {
        if (err) {
            console.error("removeStudent:", err);
            return res.status(500).json({ message: "Error al remover alumno" });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Asignación no encontrada" });
        }
        res.json({ message: "Alumno removido correctamente" });
    });
};
