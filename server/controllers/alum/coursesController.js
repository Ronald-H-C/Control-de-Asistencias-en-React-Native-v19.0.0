const { db } = require("../../config/database");

// 📌 Obtener cursos en los que el alumno está inscrito
exports.getMyCourses = (req, res) => {
    if (!req.user || !req.user.id) {
        return res.status(401).json({ error: "No autenticado" });
    }

    const studentId = req.user.id;

    const sql = `
        SELECT 
            cs.id,
            c.id AS course_id,
            c.name AS course_name,
            c.description,
            u.name AS teacher_name
        FROM course_students cs
        JOIN courses c ON c.id = cs.course_id
        JOIN users u ON u.id = c.teacher_id
        WHERE cs.student_id = ? AND cs.state = 1 AND c.state = 1
        ORDER BY c.created_at DESC
    `;

    db.query(sql, [studentId], (err, results) => {
        if (err) {
            console.error("Error SQL:", err);
            return res
                .status(500)
                .json({ error: "Error al obtener cursos del alumno" });
        }
        res.json(results);
    });
};

// 📌 Verificar si el QR está habilitado para un curso
exports.checkQR = (req, res) => {
    const courseId = req.params.courseId;

    const sql = `
        SELECT qr_enabled, qr_code, qr_expires_at
        FROM course_qr
        WHERE course_id = ? AND qr_enabled = 1
          AND qr_expires_at > NOW()
        ORDER BY id DESC
        LIMIT 1
    `;

    db.query(sql, [courseId], (err, results) => {
        if (err) {
            console.error("Error SQL:", err);
            return res.status(500).json({ message: "Error en servidor" });
        }
        if (results.length === 0) {
            return res.json({ qrEnabled: false });
        }
        res.json({
            qrEnabled: true,
            qrData: results[0].qr_code,
        });
    });
};

// 📌 Registrar asistencia al escanear QR
exports.registerAttendance = (req, res) => {
    if (!req.user || !req.user.id) {
        return res.status(401).json({ error: "No autenticado" });
    }

    const studentId = req.user.id;
    const { courseId } = req.params;
    const { qrData } = req.body;

    // Validar si QR sigue activo
    const sqlCheck = `
        SELECT id, qr_code, qr_expires_at
        FROM course_qr
        WHERE course_id = ? AND qr_enabled = 1
        ORDER BY id DESC
        LIMIT 1
    `;

    db.query(sqlCheck, [courseId], (err, results) => {
        if (err) {
            console.error("Error SQL:", err);
            return res.status(500).json({ message: "Error en servidor" });
        }
        if (results.length === 0) {
            return res
                .status(400)
                .json({ message: "El QR no está activo para este curso" });
        }

        const qr = results[0];
        if (qr.qr_code !== qrData) {
            return res.status(400).json({ message: "QR inválido" });
        }

        if (new Date(qr.qr_expires_at) < new Date()) {
            return res.status(400).json({ message: "El QR ya expiró" });
        }

        // Registrar asistencia
        const sqlInsert = `
            INSERT INTO attendance (student_id, course_id, date)
            VALUES (?, ?, NOW())
        `;

        db.query(sqlInsert, [studentId, courseId], (err2) => {
            if (err2) {
                console.error("Error SQL:", err2);
                return res
                    .status(500)
                    .json({ message: "Error al registrar asistencia" });
            }
            res.json({ message: "Asistencia registrada correctamente ✅" });
        });
    });
};
