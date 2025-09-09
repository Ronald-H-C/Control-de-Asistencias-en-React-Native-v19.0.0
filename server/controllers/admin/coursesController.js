// const db = require('../../config/database');
const { db, dbPromise } = require('../../config/database');
// Obtener todos los cursos con nombre del profesor (solo activos)
exports.getCourses = (req, res) => {
    const sql = `
        SELECT c.id, c.name, c.description, c.teacher_id, 
               u.name AS teacher_name, c.created_at, c.updated_at
        FROM courses c
        JOIN users u ON u.id = c.teacher_id
        WHERE c.state = 1
        ORDER BY c.created_at DESC
    `;
    db.query(sql, (err, results) => {
        if (err) return res.status(500).json({ error: 'Error al obtener cursos' });
        res.json(results);
    });
};

// Crear curso
exports.createCourse = (req, res) => {
    const { name, description, teacher_id } = req.body;
    if (!name || !teacher_id) {
        return res.status(400).json({ error: 'Nombre y profesor son requeridos' });
    }

    const sql = `
        INSERT INTO courses (name, description, teacher_id, created_by, state)
        VALUES (?, ?, ?, ?, 1)
    `;
    db.query(sql, [name, description, teacher_id, req.user.id], (err, result) => {
        if (err) return res.status(500).json({ error: 'Error al crear curso' });
        res.status(201).json({ message: 'Curso creado', id: result.insertId });
    });
};

// Actualizar curso
exports.updateCourse = (req, res) => {
    const { id } = req.params;
    const { name, description, teacher_id } = req.body;

    const sql = `
        UPDATE courses 
        SET name = ?, description = ?, teacher_id = ?, updated_by = ?, updated_at = NOW()
        WHERE id = ? AND state = 1
    `;
    db.query(sql, [name, description, teacher_id, req.user.id, id], (err, result) => {
        if (err) return res.status(500).json({ error: 'Error al actualizar curso' });
        if (result.affectedRows === 0) return res.status(404).json({ error: 'Curso no encontrado o eliminado' });
        res.json({ message: 'Curso actualizado' });
    });
};

// Eliminado lógico (state = 0)
exports.deleteCourse = (req, res) => {
    const { id } = req.params;
    const sql = `
        UPDATE courses
        SET state = 0, updated_by = ?, updated_at = NOW()
        WHERE id = ?
    `;
    db.query(sql, [req.user.id, id], (err, result) => {
        if (err) return res.status(500).json({ error: 'Error al eliminar curso' });
        if (result.affectedRows === 0) return res.status(404).json({ error: 'Curso no encontrado o ya eliminado' });
        res.json({ message: 'Curso eliminado (lógico)' });
    });
};
// Obtener cursos eliminados (solo admin)
exports.getDeletedCourses = (req, res) => {
    const sql = `
        SELECT c.id, c.name, c.description, c.teacher_id, u.name AS teacher_name, c.updated_at AS deleted_at
        FROM courses c
        JOIN users u ON u.id = c.teacher_id WHERE c.state = 0 ORDER BY c.updated_at DESC
    `;
    db.query(sql, (err, results) => {
        if (err) return res.status(500).json({ error: 'Error al obtener cursos eliminados' });
        res.json(results);
    });
};

// Restaurar curso eliminado
exports.restoreCourse = (req, res) => {
    const { id } = req.params;
    const sql = `
        UPDATE courses 
        SET state = 1, updated_by = ?, updated_at = NOW()
        WHERE id = ?
    `;
    db.query(sql, [req.user.id, id], (err, result) => {
        if (err) return res.status(500).json({ error: 'Error al restaurar curso' });
        res.json({ message: 'Curso restaurado correctamente' });
    });
};

