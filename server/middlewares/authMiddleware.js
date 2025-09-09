// // server/middlewares/authMiddleware.js
// const jwt = require('jsonwebtoken');
// // const db = require('../config/database').promise(); // <-- usamos promesas
// const db = require('../config/database').promise(); // <-- usamos promesas

// const authMiddleware = async (req, res, next) => {
//     const authHeader = req.headers.authorization;

//     if (!authHeader || !authHeader.startsWith('Bearer ')) {
//         return res.status(401).json({ message: 'Token no proporcionado' });
//     }

//     const token = authHeader.split(' ')[1];

//     try {
//         const decoded = jwt.verify(token, process.env.JWT_SECRET);
//         const [rows] = await db.query('SELECT id, name, email, role FROM users WHERE id = ?', [decoded.id]);

//         if (rows.length === 0) {
//             return res.status(404).json({ message: 'Usuario no encontrado' });
//         }

//         req.user = rows[0]; // adjuntamos al request
//         next();
//     } catch (err) {
//         console.error('Error al verificar token:', err);
//         return res.status(403).json({ message: 'Token inválido' });
//     }
// };
// // authMiddleware.js
// // ✅ forma correcta de exportar múltiples funciones
// const authorizeRoles = (...allowedRoles) => {
//     return (req, res, next) => {
//         const userRole = req.user?.role;
//         if (!allowedRoles.includes(userRole)) {
//             return res.status(403).json({ error: 'Acceso denegado. No tienes permisos.' });
//         }
//         next();
//     };
// };

// module.exports = {
//     authMiddleware,
//     authorizeRoles,
// };
// server/middlewares/authMiddleware.js
// server/middlewares/authMiddleware.js
const jwt = require('jsonwebtoken');
const { dbPromise } = require('../config/database'); // usamos async/await aquí

const authMiddleware = async (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'Token no proporcionado' });
    }

    const token = authHeader.split(' ')[1];

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        const [rows] = await dbPromise.query(
            'SELECT id, name, email, role FROM users WHERE id = ?',
            [decoded.id]
        );

        if (rows.length === 0) {
            return res.status(404).json({ message: 'Usuario no encontrado' });
        }

        req.user = rows[0]; // adjuntamos el usuario al request
        next();
    } catch (err) {
        console.error('Error al verificar token:', err);
        return res.status(403).json({ message: 'Token inválido' });
    }
};

// ✅ Middleware para roles
const authorizeRoles = (...allowedRoles) => {
    return (req, res, next) => {
        const userRole = req.user?.role;
        if (!allowedRoles.includes(userRole)) {
            return res.status(403).json({ error: 'Acceso denegado. No tienes permisos.' });
        }
        next();
    };
};

module.exports = {
    authMiddleware,
    authorizeRoles,
};
