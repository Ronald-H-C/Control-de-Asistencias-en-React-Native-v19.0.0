// const db = require('../../config/database');
const { db, dbPromise } = require('../../config/database');
const bcrypt = require('bcryptjs');

// 📌 Obtener perfil
exports.getProfile = (req, res) => {
    const userId = req.user.id;

    const sql = `
        SELECT id, name, firstLastName, secondLastName, username, email, role, provider, created_at, updated_at
        FROM users
        WHERE id = ?
    `;

    db.query(sql, [userId], (err, results) => {
        if (err) {
            console.error("Error SQL:", err);
            return res.status(500).json({ error: "Error al obtener perfil" });
        }
        if (results.length === 0) {
            return res.status(404).json({ message: "Usuario no encontrado" });
        }
        res.json(results[0]);
    });
};

// 📌 Actualizar perfil
exports.updateProfile = (req, res) => {
    const userId = req.user.id;
    const { name, firstLastName, secondLastName } = req.body;

    const sql = `
        UPDATE users
        SET name = ?, firstLastName = ?, secondLastName = ?, updated_at = NOW(), updated_by = ?
        WHERE id = ?
    `;

    db.query(sql, [name, firstLastName, secondLastName, userId, userId], (err, result) => {
        if (err) {
            console.error("Error SQL:", err);
            return res.status(500).json({ error: "Error al actualizar perfil" });
        }
        res.json({ message: "Perfil actualizado correctamente" });
    });
};

// 📌 Cambiar contraseña
exports.changePassword = async (req, res) => {
    const userId = req.user.id;
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
        return res.status(400).json({ message: "Debes ingresar la contraseña actual y la nueva" });
    }

    try {
        // 1. Buscar contraseña actual en BD
        const [user] = await new Promise((resolve, reject) => {
            db.query("SELECT password FROM users WHERE id = ?", [userId], (err, results) => {
                if (err) return reject(err);
                resolve(results);
            });
        });

        if (!user) {
            return res.status(404).json({ message: "Usuario no encontrado" });
        }

        // 2. Verificar contraseña actual
        const validPassword = await bcrypt.compare(currentPassword, user.password);
        if (!validPassword) {
            return res.status(401).json({ message: "La contraseña actual es incorrecta" });
        }

        // 3. Hashear la nueva
        const hashedPassword = await bcrypt.hash(newPassword, 10);

        // 4. Actualizar en BD
        await new Promise((resolve, reject) => {
            db.query(
                "UPDATE users SET password = ?, updated_at = NOW(), updated_by = ? WHERE id = ?",
                [hashedPassword, userId, userId],
                (err, result) => {
                    if (err) return reject(err);
                    resolve(result);
                }
            );
        });

        res.json({ message: "Contraseña actualizada correctamente" });
    } catch (err) {
        console.error("Error changePassword:", err);
        res.status(500).json({ message: "Error al cambiar la contraseña" });
    }
};
