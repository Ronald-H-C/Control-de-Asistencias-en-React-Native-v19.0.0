// server/controllers/reportsAssistanceController.js
// const db = require('../../config/database');
const { db, dbPromise } = require('../../config/database');
/**
 * Helper: comprobar si el usuario puede operar sobre un curso.
 * - admin -> puede todo
 * - user (profesor) -> solo su propio curso (teacher_id)
 */
function checkCourseAccess(courseId, user, cb) {
    if (user.role === 'admin') return cb(null, true);

    const sql = 'SELECT id FROM courses WHERE id = ? AND teacher_id = ? AND state = 1';
    db.query(sql, [courseId, user.id], (err, results) => {
        if (err) return cb(err);
        return cb(null, results.length > 0);
    });
}

module.exports = {
    // Obtener cursos del profesor (por teacherId) — ahora con teacher_name
    getCoursesByTeacher: (req, res) => {
        const teacherIdParam = req.params.teacherId;
        const teacherId = parseInt(teacherIdParam, 10);
        if (isNaN(teacherId)) return res.status(400).json({ error: 'teacherId inválido' });

        // admin puede pedir cualquier teacherId, user solo los suyos
        if (req.user.role === 'user' && req.user.id !== teacherId) {
            return res.status(403).json({ error: 'No autorizado para ver cursos de otro profesor' });
        }

        const sql = `
      SELECT c.id, c.name, c.description, c.teacher_id, 
             CONCAT(u.name, ' ', u.firstLastName, ' ', u.secondLastName) AS teacher_name,
             c.created_at, c.updated_at
      FROM courses c
      LEFT JOIN users u ON u.id = c.teacher_id
      WHERE c.teacher_id = ? AND c.state = 1
      ORDER BY c.name;
    `;
        db.query(sql, [teacherId], (err, results) => {
            if (err) { console.error(err); return res.status(500).json({ error: 'Error al obtener cursos' }); }
            res.json({ courses: results, userRole: req.user.role });
        });
    },

    // Shortcut: cursos del profesor autenticado
    getCoursesMine: (req, res) => {
        const userRole = req.user.role;
        if (userRole === 'admin') {
            const sql = `
        SELECT c.id, c.name, c.description, c.teacher_id,
               CONCAT(u.name, ' ', u.firstLastName, ' ', u.secondLastName) AS teacher_name,
               c.created_at, c.updated_at
        FROM courses c
        LEFT JOIN users u ON u.id = c.teacher_id
        WHERE c.state = 1
        ORDER BY c.name;
      `;
            db.query(sql, (err, results) => {
                if (err) { console.error(err); return res.status(500).json({ error: 'Error al obtener cursos' }); }
                return res.json({ courses: results, userRole });
            });
        } else {
            // profesor normal -> solo sus cursos
            const sql = `
        SELECT c.id, c.name, c.description, c.teacher_id,
               CONCAT(u.name, ' ', u.firstLastName, ' ', u.secondLastName) AS teacher_name,
               c.created_at, c.updated_at
        FROM courses c
        LEFT JOIN users u ON u.id = c.teacher_id
        WHERE c.teacher_id = ? AND c.state = 1
        ORDER BY c.name;
      `;
            db.query(sql, [req.user.id], (err, results) => {
                if (err) { console.error(err); return res.status(500).json({ error: 'Error al obtener cursos' }); }
                return res.json({ courses: results, userRole });
            });
        }
    },

    /**
     * Obtener lista de alumnos inscritos al curso + su estado de asistencia
     * Query params:
     *   date=YYYY-MM-DD  -> si se manda, devuelve el estado ese día (LEFT JOIN)
     *   si no se manda, devuelve el último registro existente por alumno (si lo hay)
     */
    getAttendanceByCourse: (req, res) => {
        const courseId = parseInt(req.params.courseId, 10);
        const { date } = req.query;
        if (isNaN(courseId)) return res.status(400).json({ error: 'courseId inválido' });

        // Verificar acceso al curso: admin o profesor dueño
        checkCourseAccess(courseId, req.user, (err, allowed) => {
            if (err) {
                console.error(err);
                return res.status(500).json({ error: 'Error al verificar acceso' });
            }
            if (!allowed) return res.status(403).json({ error: 'No autorizado para ver este curso' });

            if (date) {
                // Obtener asistencia para la fecha dada (LEFT JOIN)
                const sql = `
          SELECT
            u.id AS student_id,
            u.name,
            u.firstLastName,
            u.secondLastName,
            ra.id AS report_id,
            ra.status,
            ra.date,
            ra.state AS report_state
          FROM course_students cs
          JOIN users u ON u.id = cs.student_id AND u.state = 1
          LEFT JOIN reports_assistance ra
            ON ra.course_id = cs.course_id
            AND ra.student_id = cs.student_id
            AND ra.date = ?
            AND ra.state = 1
          WHERE cs.course_id = ? AND cs.state = 1
          ORDER BY u.name;
        `;
                db.query(sql, [date, courseId], (err, results) => {
                    if (err) {
                        console.error(err);
                        return res.status(500).json({ error: 'Error al obtener asistencia' });
                    }
                    res.json(results);
                });
            } else {
                // Sin fecha: traemos el último registro por alumno (si existe)
                const sql = `
          SELECT
            u.id AS student_id,
            u.name,
            u.firstLastName,
            u.secondLastName,
            ra.id AS report_id,
            ra.status,
            ra.date,
            ra.state AS report_state
          FROM course_students cs
          JOIN users u ON u.id = cs.student_id AND u.state = 1
          LEFT JOIN (
            SELECT r1.*
            FROM reports_assistance r1
            INNER JOIN (
              SELECT student_id, MAX(date) AS max_date
              FROM reports_assistance
              WHERE course_id = ? AND state = 1
              GROUP BY student_id
            ) r2 ON r1.student_id = r2.student_id AND r1.date = r2.max_date AND r1.course_id = ?
            WHERE r1.state = 1
          ) ra ON ra.student_id = cs.student_id AND ra.course_id = cs.course_id
          WHERE cs.course_id = ? AND cs.state = 1
          ORDER BY u.name;
        `;
                db.query(sql, [courseId, courseId, courseId], (err, results) => {
                    if (err) {
                        console.error(err);
                        return res.status(500).json({ error: 'Error al obtener asistencia' });
                    }
                    res.json(results);
                });
            }
        });
    },

    // Obtener un registro por id
    getById: (req, res) => {
        const id = parseInt(req.params.id, 10);
        if (isNaN(id)) return res.status(400).json({ error: 'ID inválido' });

        const sql = 'SELECT * FROM reports_assistance WHERE id = ? AND state = 1';
        db.query(sql, [id], (err, results) => {
            if (err) {
                console.error(err);
                return res.status(500).json({ error: 'Error al obtener registro' });
            }
            if (results.length === 0) return res.status(404).json({ error: 'No encontrado' });
            res.json(results[0]);
        });
    },

    // Crear registro de asistencia
    create: (req, res) => {
        const { course_id, student_id, date, status } = req.body;
        const courseId = parseInt(course_id, 10);
        const studentId = parseInt(student_id, 10);
        if (!courseId || !studentId || !date) return res.status(400).json({ error: 'Faltan datos' });
        // validar status
        if (status && !['present', 'absent', 'late'].includes(status)) {
            return res.status(400).json({ error: 'status inválido' });
        }

        // Verificar acceso al curso (admin o profesor dueño)
        checkCourseAccess(courseId, req.user, (err, allowed) => {
            if (err) { console.error(err); return res.status(500).json({ error: 'Error al verificar acceso' }); }
            if (!allowed) return res.status(403).json({ error: 'No autorizado para modificar este curso' });

            const sql = `
        INSERT INTO reports_assistance (course_id, student_id, date, status, state, created_by)
        VALUES (?, ?, ?, ?, 1, ?)
      `;
            db.query(sql, [courseId, studentId, date, status || 'present', req.user.id], (err, result) => {
                if (err) {
                    console.error(err);
                    return res.status(500).json({ error: 'Error al crear registro' });
                }
                res.status(201).json({ message: 'Registro creado', id: result.insertId });
            });
        });
    },

    // Actualizar registro
    update: (req, res) => {
        const id = parseInt(req.params.id, 10);
        const { course_id, student_id, date, status } = req.body;
        if (isNaN(id)) return res.status(400).json({ error: 'ID inválido' });
        if (status && !['present', 'absent', 'late'].includes(status)) {
            return res.status(400).json({ error: 'status inválido' });
        }

        // Obtener el registro para comprobar permiso sobre course_id
        db.query('SELECT * FROM reports_assistance WHERE id = ? AND state = 1', [id], (err, rows) => {
            if (err) { console.error(err); return res.status(500).json({ error: 'Error al buscar registro' }); }
            if (rows.length === 0) return res.status(404).json({ error: 'Registro no encontrado' });

            const record = rows[0];
            const courseId = record.course_id;

            checkCourseAccess(courseId, req.user, (err, allowed) => {
                if (err) { console.error(err); return res.status(500).json({ error: 'Error al verificar permiso' }); }
                if (!allowed) return res.status(403).json({ error: 'No autorizado' });

                const sql = `
          UPDATE reports_assistance
          SET course_id = ?, student_id = ?, date = ?, status = ?, updated_by = ?, updated_at = NOW()
          WHERE id = ? AND state = 1
        `;
                const newCourseId = course_id ? parseInt(course_id, 10) : record.course_id;
                const newStudentId = student_id ? parseInt(student_id, 10) : record.student_id;
                const newDate = date || record.date;
                const newStatus = status || record.status;

                db.query(sql, [newCourseId, newStudentId, newDate, newStatus, req.user.id, id], (err, result) => {
                    if (err) { console.error(err); return res.status(500).json({ error: 'Error al actualizar' }); }
                    if (result.affectedRows === 0) return res.status(404).json({ error: 'No actualizado' });
                    res.json({ message: 'Registro actualizado' });
                });
            });
        });
    },

    // Eliminado lógico
    delete: (req, res) => {
        const id = parseInt(req.params.id, 10);
        if (isNaN(id)) return res.status(400).json({ error: 'ID inválido' });

        // Comprobar registro existe y obtener course_id
        db.query('SELECT * FROM reports_assistance WHERE id = ? AND state = 1', [id], (err, rows) => {
            if (err) { console.error(err); return res.status(500).json({ error: 'Error al buscar registro' }); }
            if (rows.length === 0) return res.status(404).json({ error: 'Registro no encontrado' });

            const courseId = rows[0].course_id;
            checkCourseAccess(courseId, req.user, (err, allowed) => {
                if (err) { console.error(err); return res.status(500).json({ error: 'Error al verificar permiso' }); }
                if (!allowed) return res.status(403).json({ error: 'No autorizado' });

                const sql = `UPDATE reports_assistance SET state = 0, updated_by = ?, updated_at = NOW() WHERE id = ?`;
                db.query(sql, [req.user.id, id], (err, result) => {
                    if (err) { console.error(err); return res.status(500).json({ error: 'Error al eliminar' }); }
                    res.json({ message: 'Registro eliminado lógicamente' });
                });
            });
        });
    },

    // Listar eliminados (admin)
    getDeleted: (req, res) => {
        if (req.user.role !== 'admin') return res.status(403).json({ error: 'No autorizado' });
        const sql = `
      SELECT ra.*, c.name AS course_name, CONCAT(u.name, ' ', u.firstLastName, ' ', u.secondLastName) AS student_name
      FROM reports_assistance ra
      LEFT JOIN courses c ON c.id = ra.course_id
      LEFT JOIN users u ON u.id = ra.student_id
      WHERE ra.state = 0
      ORDER BY ra.updated_at DESC
    `;
        db.query(sql, (err, results) => {
            if (err) { console.error(err); return res.status(500).json({ error: 'Error al listar eliminados' }); }
            res.json(results);
        });
    },

    // Restaurar eliminado (admin)
    restore: (req, res) => {
        if (req.user.role !== 'admin') return res.status(403).json({ error: 'No autorizado' });
        const id = parseInt(req.params.id, 10);
        if (isNaN(id)) return res.status(400).json({ error: 'ID inválido' });

        const sql = `UPDATE reports_assistance SET state = 1, updated_by = ?, updated_at = NOW() WHERE id = ?`;
        db.query(sql, [req.user.id, id], (err, result) => {
            if (err) { console.error(err); return res.status(500).json({ error: 'Error al restaurar' }); }
            res.json({ message: 'Registro restaurado' });
        });
    }
};
