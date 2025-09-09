// const { dbPromise } = require('../../config/database');
// const QRCode = require('qrcode');

// // 📌 Habilitar QR para un curso
// exports.enableQR = async (req, res) => {
//     const { courseId } = req.params;

//     try {
//         // 🔹 Deshabilitar QR previos
//         await dbPromise.query(
//             `UPDATE qr_sessions SET active = 0 WHERE course_id = ?`,
//             [courseId]
//         );

//         // 🔹 Crear nueva sesión QR
//         const [result] = await dbPromise.query(
//             `INSERT INTO qr_sessions (course_id, active) VALUES (?, 1)`,
//             [courseId]
//         );

//         const sessionId = result.insertId;
//         const qrData = JSON.stringify({ courseId, sessionId });
//         const qrCode = await QRCode.toDataURL(qrData);

//         res.json({ message: 'QR habilitado', qrCode, sessionId });
//     } catch (err) {
//         console.error("enableQR: Error:", err);
//         res.status(500).json({ error: 'Error al habilitar QR' });
//     }
// };

// // 📌 Deshabilitar QR
// exports.disableQR = async (req, res) => {
//     const { courseId } = req.params;

//     try {
//         await dbPromise.query(
//             `UPDATE qr_sessions SET active = 0 WHERE course_id = ?`,
//             [courseId]
//         );
//         res.json({ message: 'QR deshabilitado' });
//     } catch (err) {
//         console.error("disableQR: Error:", err);
//         res.status(500).json({ error: 'Error al deshabilitar QR' });
//     }
// };

// // 📌 Registrar asistencia (alumno escanea QR)
// exports.registerAttendance = async (req, res) => {
//     const { sessionId } = req.body;
//     const studentId = req.user.id;

//     try {
//         // 🔹 Verificar si el QR está activo
//         const [sessions] = await dbPromise.query(
//             `SELECT * FROM qr_sessions WHERE id = ? AND active = 1`,
//             [sessionId]
//         );

//         if (sessions.length === 0) {
//             return res.status(400).json({ error: 'QR inválido o deshabilitado' });
//         }

//         const courseId = sessions[0].course_id;

//         // 🔹 Insertar o actualizar asistencia
//         await dbPromise.query(
//             `INSERT INTO reports_assistance (course_id, student_id, date, status, created_by)
//              VALUES (?, ?, CURDATE(), 'present', ?)
//              ON DUPLICATE KEY UPDATE status = 'present', updated_at = NOW()`,
//             [courseId, studentId, studentId]
//         );

//         res.json({ message: 'Asistencia registrada' });
//     } catch (err) {
//         console.error("registerAttendance: Error:", err);
//         res.status(500).json({ error: 'Error al registrar asistencia' });
//     }
// };
const { dbPromise } = require('../../config/database');
const QRCode = require('qrcode');

// 📌 Habilitar QR para un curso
exports.enableQR = async (req, res) => {
    const { courseId } = req.params;

    try {
        // 🔹 Deshabilitar QR previos
        await dbPromise.query(
            `UPDATE qr_sessions SET active = 0 WHERE course_id = ?`,
            [courseId]
        );

        // 🔹 Crear nueva sesión QR
        const [result] = await dbPromise.query(
            `INSERT INTO qr_sessions (course_id, active) VALUES (?, 1)`,
            [courseId]
        );

        const sessionId = result.insertId;
        const qrData = JSON.stringify({ courseId, sessionId });
        const qrCode = await QRCode.toDataURL(qrData);

        res.json({ message: 'QR habilitado', qrCode, sessionId });
    } catch (err) {
        console.error("enableQR: Error:", err);
        res.status(500).json({ error: 'Error al habilitar QR' });
    }
};

// 📌 Deshabilitar QR
exports.disableQR = async (req, res) => {
    const { courseId } = req.params;

    try {
        await dbPromise.query(
            `UPDATE qr_sessions SET active = 0 WHERE course_id = ?`,
            [courseId]
        );
        res.json({ message: 'QR deshabilitado' });
    } catch (err) {
        console.error("disableQR: Error:", err);
        res.status(500).json({ error: 'Error al deshabilitar QR' });
    }
};

// 📌 Registrar asistencia (alumno escanea QR)
exports.registerAttendance = async (req, res) => {
    const { sessionId } = req.body;
    const studentId = req.user.id;

    try {
        // 🔹 Verificar si el QR está activo
        const [sessions] = await dbPromise.query(
            `SELECT * FROM qr_sessions WHERE id = ? AND active = 1`,
            [sessionId]
        );

        if (sessions.length === 0) {
            return res.status(400).json({ error: 'QR inválido o deshabilitado' });
        }

        const courseId = sessions[0].course_id;

        // 🔹 Insertar o actualizar asistencia
        await dbPromise.query(
            `INSERT INTO reports_assistance (course_id, student_id, date, status, created_by)
             VALUES (?, ?, CURDATE(), 'present', ?)
             ON DUPLICATE KEY UPDATE status = 'present', updated_at = NOW()`,
            [courseId, studentId, studentId]
        );

        res.json({ message: 'Asistencia registrada' });
    } catch (err) {
        console.error("registerAttendance: Error:", err);
        res.status(500).json({ error: 'Error al registrar asistencia' });
    }
};
