const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const dotenv = require('dotenv');

// Rutas
const userRoutes = require('./routes/userRoutes');
const courseRoutes = require('./routes/admin/courseRoutes');
const courseStudentRoutes = require('./routes/admin/courseStudentRoutes');
const reportsAssistanceRoutes = require('./routes/admin/reportsAssistanceRoutes');

// Rutas USER
const userCoursesRoutes = require('./routes/user/courses');
const userCourseStudentsRoutes = require('./routes/user/courseStudents');
const profileRoutes = require('./routes/user/profile');

// Cargar variables de entorno (.env)
dotenv.config();

const app = express();

// Middlewares
app.use(cors({
  origin: 'http://localhost:8081', // el frontend web de Expo
  credentials: true,
}));
app.use(morgan('dev'));
app.use(express.json());

// ========================
// 📌 Rutas base
// ========================

// Usuarios
app.use('/api/users', userRoutes);

// Admin
app.use('/api/courses', courseRoutes);
app.use('/api/course-students', courseStudentRoutes);
app.use('/api/reports-assistance', reportsAssistanceRoutes);

// User (profesor)
app.use('/api/user/courses', userCoursesRoutes);  // 👈 aquí cursos de profesores
app.use('/api/user/course-students', userCourseStudentsRoutes);
app.use('/api/user/profile', profileRoutes);
//reportes
const userReportsAssistanceRoutes = require('./routes/user/reportsAssistance');
app.use('/api/user/reports-assistance', userReportsAssistanceRoutes);
//  qr
// QR Generator (profesor y alumno)
const qrGeneratorRoutes = require('./routes/user/qrGeneratorRoute');
app.use('/api/user/qr', qrGeneratorRoutes);

//ALUMNO
// Alum (alumnos)
const alumCourseStudentsRoutes = require("./routes/alum/coursesRoute");
app.use("/api/alum/courses", alumCourseStudentsRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});
