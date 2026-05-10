const { pool } = require('../config/database');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Register admin/operator
const register = async (req, res) => {
  try {
    const { username, password, nama_lengkap, role } = req.body;

    // Cek apakah username sudah ada
    const [existing] = await pool.query('SELECT id FROM users WHERE username = ?', [username]);
    if (existing.length > 0) {
      return res.status(400).json({ message: 'Username sudah digunakan' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Simpan user
    const [result] = await pool.query(
      'INSERT INTO users (username, password, nama_lengkap, role) VALUES (?, ?, ?, ?)',
      [username, hashedPassword, nama_lengkap, role || 'operator']
    );

    res.status(201).json({
      message: 'Registrasi berhasil',
      userId: result.insertId
    });
  } catch (error) {
    console.error('Error register:', error);
    res.status(500).json({ message: 'Terjadi kesalahan server' });
  }
};

// Login
const login = async (req, res) => {
  try {
    const { username, password } = req.body;

    // Cari user
    const [users] = await pool.query('SELECT * FROM users WHERE username = ?', [username]);
    if (users.length === 0) {
      return res.status(401).json({ message: 'Username atau password salah' });
    }

    const user = users[0];

    // Verifikasi password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Username atau password salah' });
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role },
      process.env.JWT_SECRET || 'default_secret',
      { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
    );

    res.json({
      message: 'Login berhasil',
      token,
      user: {
        id: user.id,
        username: user.username,
        nama_lengkap: user.nama_lengkap,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Error login:', error);
    res.status(500).json({ message: 'Terjadi kesalahan server' });
  }
};

// Get profile
const getProfile = async (req, res) => {
  try {
    const [users] = await pool.query(
      'SELECT id, username, nama_lengkap, role, created_at FROM users WHERE id = ?',
      [req.user.id]
    );

    if (users.length === 0) {
      return res.status(404).json({ message: 'User tidak ditemukan' });
    }

    res.json(users[0]);
  } catch (error) {
    console.error('Error getProfile:', error);
    res.status(500).json({ message: 'Terjadi kesalahan server' });
  }
};

module.exports = { register, login, getProfile };
