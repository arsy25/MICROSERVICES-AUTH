const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const userModel = require('../models/user.model');

exports.register = async (req, res) => {
  try {
    const { username, email, password, phone } = req.body;
    if (!username || !email || !password) {
      return res.status(400).json({ message: 'Username, email, dan password wajib' });
    }
    const existingUser = await userModel.findUserByUsernameOrEmail(username || email);
    if (existingUser) {
      return res.status(400).json({ message: 'User sudah ada' });
    }
    const userId = await userModel.createUser({ username, email, password, phone });
    res.status(201).json({ message: 'User berhasil dibuat', userId });
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
};

exports.login = async (req, res) => {
  try {
    const { identifier, password } = req.body; // identifier: username atau email
    const user = await userModel.findUserByUsernameOrEmail(identifier);
    if (!user || !await bcrypt.compare(password, user.password)) {
      return res.status(401).json({ message: 'Login gagal' });
    }
    if (!user.is_active) {
      return res.status(403).json({ message: 'Akun tidak aktif' });
    }
    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '24h' }
    );
    res.json({ message: 'Login sukses', token, user: { id: user.id, username: user.username, role: user.role } });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    const users = await userModel.getAllUsers();
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Error fetch users' });
  }
};

exports.getProfile = async (req, res) => {
  try {
    const user = await userModel.getUserById(req.user.id);
    if (!user) return res.status(404).json({ message: 'User tidak ditemukan' });
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: 'Error' });
  }
};

exports.updateProfile = async (req, res) => {
  try {
    const updates = req.body;
    if (updates.password) {
      updates.password = await bcrypt.hash(updates.password, 10);
    }
    const affectedRows = await userModel.updateUser(req.user.id, updates);
    if (affectedRows === 0) return res.status(404).json({ message: 'Update gagal' });
    res.json({ message: 'Profile updated' });
  } catch (error) {
    res.status(500).json({ message: 'Error' });
  }
};

exports.deleteUser = async (req, res) => {
  try {
    const { id } = req.params;
    if (req.user.role !== 'admin') return res.status(403).json({ message: 'Hanya admin' });
    const affectedRows = await userModel.deleteUser(id);
    if (affectedRows === 0) return res.status(404).json({ message: 'User tidak ditemukan' });
    res.json({ message: 'User dihapus' });
  } catch (error) {
    res.status(500).json({ message: 'Error' });
  }
};
