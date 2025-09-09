// const mysql = require('mysql2');
// require('dotenv').config();

// const db = mysql.createPool({
//   host: process.env.DB_HOST,
//   user: process.env.DB_USER,
//   password: process.env.DB_PASSWORD,
//   database: process.env.DB_NAME,
//   waitForConnections: true,
//   connectionLimit: 10,
//   queueLimit: 0
// });

// db.getConnection((err, connection) => {
//   if (err) {
//     console.error('❌ Error al conectar con MySQL:', err.message);
//   } else {
//     console.log('🟢 Conectado a la base de datos MySQL');
//     connection.release();
//   }
// });

// module.exports = db; // sin .promise()
// server/config/database.js
// server/config/database.js
const mysql = require('mysql2');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// 🔹 Callback API (para login, register, legacy code)
const db = pool;

// 🔹 Promise API (para async/await: middlewares, QR, reports)
const dbPromise = pool.promise();

// Test de conexión con promesas
(async () => {
  try {
    const conn = await dbPromise.getConnection();
    console.log('🟢 Conectado a la base de datos MySQL');
    conn.release();
  } catch (err) {
    console.error('❌ Error al conectar con MySQL:', err.message);
  }
})();

module.exports = { db, dbPromise };
