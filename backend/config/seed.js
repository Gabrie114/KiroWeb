/**
 * Script untuk membuat admin default
 * Jalankan: node config/seed.js
 */
const bcrypt = require('bcryptjs');
const { pool, testConnection } = require('./database');
const initDatabase = require('./init-db');
require('dotenv').config({ path: '../.env' });

const seedAdmin = async () => {
  try {
    await testConnection();
    await initDatabase();

    const username = 'admin';
    const password = 'admin123';
    const nama_lengkap = 'Administrator';
    const role = 'admin';

    // Cek apakah admin sudah ada
    const [existing] = await pool.query('SELECT id FROM users WHERE username = ?', [username]);

    if (existing.length > 0) {
      console.log('Admin sudah ada. Melewati proses seed.');
    } else {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      await pool.query(
        'INSERT INTO users (username, password, nama_lengkap, role) VALUES (?, ?, ?, ?)',
        [username, hashedPassword, nama_lengkap, role]
      );

      console.log('=================================');
      console.log('Admin default berhasil dibuat!');
      console.log('Username: admin');
      console.log('Password: admin123');
      console.log('=================================');
      console.log('PENTING: Segera ganti password setelah login pertama!');
    }

    process.exit(0);
  } catch (error) {
    console.error('Gagal melakukan seed:', error.message);
    process.exit(1);
  }
};

seedAdmin();
