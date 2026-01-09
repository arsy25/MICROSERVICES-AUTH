const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
require('dotenv').config(); // Pastikan dotenv dimuat

// ✅ PRODUCTION POOL CONFIG - Optimized untuk hosting
const pool = mysql.createPool({
  host: process.env.DB_HOST,        // igoesbandung.com
  port: process.env.DB_PORT || 3306, // 3306
  user: process.env.DB_USERNAME,    // igoa1315_wp_kzbpd
  password: process.env.DB_PASSWORD,// IAMALPA2501.iam
  database: process.env.DB_DATABASE,// igoa1315_iot_article
  waitForConnections: true,
  connectionLimit: 20,              // ↑ Production: lebih banyak connections
  queueLimit: 0,
  acquireTimeout: 1000,            // 60s timeout
  timeout: 1000,
  reconnect: true,                  // Auto reconnect
  ssl: {                            // SSL untuk production
    rejectUnauthorized: false
  }
});

// 🧪 Test connection on startup
pool.getConnection()
  .then(() => console.log('✅ [USER MODEL] DB Connected:', process.env.DB_HOST))
  .catch(err => console.error('❌ [USER MODEL] DB Connection failed:', err.message));

async function findUserByUsernameOrEmail(identifier) {
  const [rows] = await pool.execute(
    'SELECT id, username, email, password, phone, role, is_active, created_at FROM users WHERE username = ? OR email = ?',
    [identifier, identifier]
  );
  return rows[0];
}

async function createUser(userData) {
  const hashedPassword = await bcrypt.hash(userData.password, 12); // ↑ salt rounds
  const [result] = await pool.execute(
    'INSERT INTO users (username, email, password, phone, role) VALUES (?, ?, ?, ?, ?)',
    [userData.username, userData.email, hashedPassword, userData.phone || null, userData.role || 'user']
  );
  return result.insertId;
}

async function getAllUsers() {
  const [rows] = await pool.execute(
    'SELECT id, username, email, phone, role, is_active, created_at FROM users ORDER BY created_at DESC'
  );
  return rows;
}

async function getUserById(id) {
  const [rows] = await pool.execute(
    'SELECT id, username, email, phone, role, is_active, created_at FROM users WHERE id = ?', 
    [id]
  );
  return rows[0];
}

async function updateUser(id, updates) {
  const fields = Object.keys(updates).map(key => `${key} = ?`).join(', ');
  const values = [...Object.values(updates), id];
  const [result] = await pool.execute(
    `UPDATE users SET ${fields}, updated_at = CURRENT_TIMESTAMP WHERE id = ?`, 
    values
  );
  return result.affectedRows;
}

async function deleteUser(id) {
  const [result] = await pool.execute('DELETE FROM users WHERE id = ?', [id]);
  return result.affectedRows;
}

module.exports = {
  findUserByUsernameOrEmail,
  createUser,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
};
