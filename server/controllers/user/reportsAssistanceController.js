const ExcelJS = require("exceljs");
const { dbPromise } = require("../../config/database");

// 📌 Reporte en JSON (para mostrar en la app)
exports.getCourseReport = async (req, res) => {
    if (!req.user || !req.user.id) {
        return res.status(401).json({ error: "No autenticado" });
    }

    const teacherId = req.user.id;
    const { courseId } = req.params;

    try {
        const [results] = await dbPromise.query(
            `
      SELECT s.id AS student_id, s.name AS student_name,
             COUNT(CASE WHEN ra.status = 'present' THEN 1 END) AS presents,
             COUNT(CASE WHEN ra.status = 'absent' THEN 1 END) AS absents,
             COUNT(CASE WHEN ra.status = 'late' THEN 1 END) AS lates,
             COUNT(CASE WHEN ra.status = 'justified' THEN 1 END) AS justified,
             COUNT(ra.id) AS total_classes
      FROM course_students cs
      JOIN users s ON s.id = cs.student_id
      LEFT JOIN reports_assistance ra 
             ON ra.student_id = s.id 
             AND ra.course_id = cs.course_id
             AND ra.state = 1
      JOIN courses c ON c.id = cs.course_id
      WHERE cs.course_id = ? AND c.teacher_id = ? AND cs.state = 1
      GROUP BY s.id, s.name
      ORDER BY s.name ASC
      `,
            [courseId, teacherId]
        );

        res.json(results);
    } catch (err) {
        console.error("Error SQL:", err);
        res.status(500).json({ error: "Error al obtener reporte del curso" });
    }
};

// 📌 Generar y descargar Excel (igual que la vista en RN)
exports.exportCourseReportExcel = async (req, res) => {
    if (!req.user || !req.user.id) {
        return res.status(401).json({ error: "No autenticado" });
    }

    const teacherId = req.user.id;
    const { courseId } = req.params;

    try {
        // Reutilizamos el mismo query que getCourseReport
        const [students] = await dbPromise.query(
            `
      SELECT s.id AS student_id, s.name AS student_name,
             COUNT(CASE WHEN ra.status = 'present' THEN 1 END) AS presents,
             COUNT(CASE WHEN ra.status = 'absent' THEN 1 END) AS absents,
             COUNT(CASE WHEN ra.status = 'late' THEN 1 END) AS lates,
             COUNT(CASE WHEN ra.status = 'justified' THEN 1 END) AS justified,
             COUNT(ra.id) AS total_classes
      FROM course_students cs
      JOIN users s ON s.id = cs.student_id
      LEFT JOIN reports_assistance ra 
             ON ra.student_id = s.id 
             AND ra.course_id = cs.course_id
             AND ra.state = 1
      JOIN courses c ON c.id = cs.course_id
      WHERE cs.course_id = ? AND c.teacher_id = ? AND cs.state = 1
      GROUP BY s.id, s.name
      ORDER BY s.name ASC
      `,
            [courseId, teacherId]
        );

        // Crear Excel
        const workbook = new ExcelJS.Workbook();
        const sheet = workbook.addWorksheet("Reporte");

        // Encabezado
        sheet.addRow([
            "N°",
            "Estudiante",
            "✔ Asistencias",
            "❌ Ausencias",
            "⏰ Tardanzas",
            "📅 Total Clases",
        ]);

        // Estilo del encabezado
        sheet.getRow(1).eachCell((cell) => {
            cell.font = { bold: true };
            cell.alignment = { horizontal: "center" };
            cell.border = {
                top: { style: "thin" },
                left: { style: "thin" },
                bottom: { style: "thin" },
                right: { style: "thin" },
            };
        });

        // Agregar filas de estudiantes
        students.forEach((s, index) => {
            sheet.addRow([
                index + 1,
                s.student_name,
                s.presents,
                s.absents,
                s.lates,
                s.total_classes,
            ]);
        });

        // Ajustar tamaño de columnas
        sheet.columns.forEach((col) => {
            col.width = 20;
        });

        // Descargar Excel
        res.setHeader(
            "Content-Type",
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        );
        res.setHeader(
            "Content-Disposition",
            `attachment; filename=reporte_asistencia_curso_${courseId}.xlsx`
        );

        await workbook.xlsx.write(res);
        res.end();
    } catch (err) {
        console.error("Excel Error:", err);
        res.status(500).json({ error: "Error al generar Excel" });
    }
};
