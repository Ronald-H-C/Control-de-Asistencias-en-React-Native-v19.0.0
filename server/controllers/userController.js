// server/controllers/userController.js
// const db = require('../config/database');
const { db, dbPromise } = require('../config/database');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { OAuth2Client } = require('google-auth-library');

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// Obtener todos los usuarios
exports.getAllUsers = (req, res) => {
  db.query('SELECT id, name, email, username, role FROM users WHERE state = 1', (err, results) => {
    if (err) return res.status(500).json({ error: 'Error al obtener usuarios' });
    res.json(results);
  });
};

// Registro manual
exports.registerUser = async (req, res) => {
  const { name, firstLastName, secondLastName, username, email, password } = req.body;
  if (!name || !email || !username || !password) {
    return res.status(400).json({ error: 'Campos obligatorios faltantes' });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const sql = `
      INSERT INTO users (name, firstLastName, secondLastName, username, email, password)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    db.query(sql, [name, firstLastName, secondLastName, username, email, hashedPassword], (err, result) => {
      if (err) {
        console.error(err);
        return res.status(400).json({ error: 'Error al registrar usuario. Verifica datos.' });
      }
      res.status(201).json({ message: 'Usuario registrado exitosamente' });
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Error del servidor' });
  }
};

// Login manual
exports.loginUser = (req, res) => {
  const { email, password } = req.body;

  db.query('SELECT * FROM users WHERE email = ?', [email], async (err, results) => {
    if (err || results.length === 0) return res.status(401).json({ error: 'Credenciales inválidas' });

    const user = results[0];
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) return res.status(401).json({ error: 'Credenciales inválidas' });

    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, {
      expiresIn: '7d'
    });

    res.json({
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  });
};


exports.loginWithGoogle = async (req, res) => {
  const { idToken } = req.body;

  if (!idToken) {
    return res.status(400).json({ error: 'Falta el token de Google' });
  }

  try {
    const ticket = await client.verifyIdToken({
      idToken,
      audience: [
        process.env.GOOGLE_CLIENT_ID,
        process.env.GOOGLE_ANDROID_CLIENT_ID
      ]
    });

    const payload = ticket.getPayload();
    const { email, name, email_verified } = payload;

    if (!email_verified) {
      return res.status(403).json({ error: 'Correo no verificado por Google' });
    }

    // Buscar usuario existente
    const [results] = await db.promise().query('SELECT * FROM users WHERE email = ?', [email]);

    let user;
    if (results.length === 0) {
      // Crear nuevo usuario
      const [result] = await db.promise().query(
        `INSERT INTO users (name, email, provider, email_verified_at) VALUES (?, ?, 'google', NOW())`,
        [name, email]
      );

      user = { id: result.insertId, name, email, provider: 'google' };
    } else {
      user = results[0];
    }

    const tokenJwt = jwt.sign({ id: user.id, email: user.email, role: user.role || 'user' }, process.env.JWT_SECRET, {
      expiresIn: '7d',
    });

    res.json({ token: tokenJwt, user });
  } catch (error) {
    console.error('Google login error:', error);
    res.status(401).json({ error: 'Token de Google inválido' });
  }
};
// CRUD PARA ADMIN
exports.updateUser = (req, res) => {
  const { id } = req.params;
  const { name, email, role } = req.body;

  db.query(
    'UPDATE users SET name = ?, email = ?, role = ? WHERE id = ?',
    [name, email, role, id],
    (err, result) => {
      if (err) return res.status(500).json({ error: 'Error al actualizar usuario' });
      res.json({ message: 'Usuario actualizado correctamente' });
    }
  );
};
// server/controllers/userController.js

exports.deleteUser = (req, res) => {
  const { id } = req.params;

  // Cambiar el estado a 0 en lugar de eliminar
  db.query('UPDATE users SET state = 0 WHERE id = ?', [id], (err, result) => {
    if (err) return res.status(500).json({ error: 'Error al desactivar usuario' });

    res.json({ message: 'Usuario desactivado exitosamente' });
  });
};
// --- Función para obtener usuarios eliminados ---
exports.getDeletedUsers = (req, res) => {
  db.query('SELECT id, name, email, role, state FROM users WHERE state = 0', (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: 'Error al obtener usuarios eliminados' });
    }
    res.json(results);
  });
};

// --- Función para actualizar estado de un usuario ---
// server/controllers/userController.js
exports.updateUserState = (req, res) => {
  const { id } = req.params;
  const { state } = req.body;

  if (state !== 0 && state !== 1) {
    return res.status(400).json({ error: 'Estado inválido' });
  }

  db.query('UPDATE users SET state = ? WHERE id = ?', [state, id], (err, result) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ error: 'Error al actualizar estado de usuario' });
    }

    // Asegúrate de responder con ok
    res.json({ message: `Usuario ${state === 1 ? 'reactivado' : 'desactivado'} correctamente` });
  });
};
// Obtener todos los alumnos activos
exports.getAllStudents = (req, res) => {
  const sql = `
    SELECT id, name, firstLastName, secondLastName, email
    FROM users
    WHERE role = 'alum' AND state = 1
    ORDER BY name ASC
  `;

  db.query(sql, (err, results) => {
    if (err) return res.status(500).json({ error: 'Error al obtener alumnos' });
    res.json(results);
  });
};
