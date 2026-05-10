const { pool } = require('./database');

const initDatabase = async () => {
  try {
    // Buat tabel users (admin)
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(50) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        nama_lengkap VARCHAR(100) NOT NULL,
        role ENUM('admin', 'operator') DEFAULT 'operator',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    // Buat tabel siswa
    await pool.query(`
      CREATE TABLE IF NOT EXISTS siswa (
        id INT AUTO_INCREMENT PRIMARY KEY,
        nis VARCHAR(20) NOT NULL UNIQUE,
        nama_lengkap VARCHAR(100) NOT NULL,
        jenis_kelamin ENUM('Laki-laki', 'Perempuan') NOT NULL,
        tempat_lahir VARCHAR(50) NOT NULL,
        tanggal_lahir DATE NOT NULL,
        agama VARCHAR(20) NOT NULL,
        alamat TEXT NOT NULL,
        no_telepon VARCHAR(15),
        email VARCHAR(100),
        kelas VARCHAR(20) NOT NULL,
        tahun_masuk YEAR NOT NULL,
        nama_orang_tua VARCHAR(100),
        no_telepon_ortu VARCHAR(15),
        status ENUM('Aktif', 'Lulus', 'Pindah', 'Keluar') DEFAULT 'Aktif',
        foto VARCHAR(255),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    console.log('Tabel database berhasil dibuat!');
  } catch (error) {
    console.error('Gagal membuat tabel:', error.message);
    throw error;
  }
};

module.exports = initDatabase;
