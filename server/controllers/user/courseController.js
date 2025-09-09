// const db = require('../../config/database');
const { db, dbPromise } = require('../../config/database');

// 📌 Obtener cursos del profesor
exports.getCourses = (req, res) => {
    if (!req.user || !req.user.id) {
        return res.status(401).json({ error: "No autenticado" });
    }

    const teacherId = req.user.id;

    const sql = `
    SELECT c.id, c.name, c.description, c.teacher_id, 
           u.name AS teacher_name, c.created_at, c.updated_at
    FROM courses c
    JOIN users u ON u.id = c.teacher_id
    WHERE c.state = 1 AND c.teacher_id = ?
    ORDER BY c.created_at DESC
  `;

    db.query(sql, [teacherId], (err, results) => {
        if (err) {
            console.error("Error SQL:", err);
            return res.status(500).json({ error: 'Error al obtener cursos' });
        }
        res.json(results);
    });
};

// 📌 Crear un nuevo curso
exports.createCourse = (req, res) => {
    if (!req.user || !req.user.id) {
        return res.status(401).json({ message: "No autenticado" });
    }

    const teacherId = req.user.id;
    const { name, description } = req.body;

    if (!name || name.trim() === "") {
        return res.status(400).json({ message: "El nombre del curso es obligatorio" });
    }

    const sql = `
    INSERT INTO courses (name, description, teacher_id, state, created_by)
    VALUES (?, ?, ?, 1, ?)
  `;
    db.query(sql, [name.trim(), description?.trim() || "", teacherId, teacherId], (err, result) => {
        if (err) {
            console.error("Error SQL:", err);
            return res.status(500).json({ message: 'Error al crear curso' });
        }
        res.status(201).json({
            message: 'Curso creado correctamente',
            id: result.insertId,
        });
    });
};

// 📌 Actualizar curso
exports.updateCourse = (req, res) => {
    const { id } = req.params;
    const { name, description } = req.body;

    if (!name || name.trim() === "") {
        return res.status(400).json({ message: "El nombre del curso es obligatorio" });
    }

    const sql = `
    UPDATE courses
    SET name = ?, description = ?, updated_at = NOW()
    WHERE id = ? AND teacher_id = ? AND state = 1
  `;
    db.query(sql, [name.trim(), description?.trim() || "", id, req.user.id], (err, result) => {
        if (err) {
            console.error("Error SQL:", err);
            return res.status(500).json({ message: 'Error al actualizar curso' });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Curso no encontrado o no autorizado" });
        }
        res.json({ message: "Curso actualizado correctamente" });
    });
};

// 📌 Eliminar curso (lógico)
exports.deleteCourse = (req, res) => {
    const { id } = req.params;

    const sql = `
    UPDATE courses
    SET state = 0, updated_at = NOW()
    WHERE id = ? AND teacher_id = ? AND state = 1
  `;
    db.query(sql, [id, req.user.id], (err, result) => {
        if (err) {
            console.error("Error SQL:", err);
            return res.status(500).json({ message: 'Error al eliminar curso' });
        }
        if (result.affectedRows === 0) {
            return res.status(404).json({ message: "Curso no encontrado o no autorizado" });
        }
        res.json({ message: "Curso eliminado correctamente" });
    });
};
