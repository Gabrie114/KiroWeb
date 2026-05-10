const { pool } = require('../config/database');

// Get semua siswa (dengan pagination dan pencarian)
const getAllSiswa = async (req, res) => {
  try {
    const { page = 1, limit = 10, search = '', kelas = '', status = '' } = req.query;
    const offset = (page - 1) * limit;

    let query = 'SELECT * FROM siswa WHERE 1=1';
    let countQuery = 'SELECT COUNT(*) as total FROM siswa WHERE 1=1';
    const params = [];
    const countParams = [];

    // Filter pencarian
    if (search) {
      const searchFilter = ' AND (nama_lengkap LIKE ? OR nis LIKE ? OR email LIKE ?)';
      query += searchFilter;
      countQuery += searchFilter;
      const searchParam = `%${search}%`;
      params.push(searchParam, searchParam, searchParam);
      countParams.push(searchParam, searchParam, searchParam);
    }

    // Filter kelas
    if (kelas) {
      query += ' AND kelas = ?';
      countQuery += ' AND kelas = ?';
      params.push(kelas);
      countParams.push(kelas);
    }

    // Filter status
    if (status) {
      query += ' AND status = ?';
      countQuery += ' AND status = ?';
      params.push(status);
      countParams.push(status);
    }

    // Ordering dan pagination
    query += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit), parseInt(offset));

    const [rows] = await pool.query(query, params);
    const [countResult] = await pool.query(countQuery, countParams);

    const total = countResult[0].total;
    const totalPages = Math.ceil(total / limit);

    res.json({
      data: rows,
      pagination: {
        currentPage: parseInt(page),
        totalPages,
        totalData: total,
        limit: parseInt(limit)
      }
    });
  } catch (error) {
    console.error('Error getAllSiswa:', error);
    res.status(500).json({ message: 'Terjadi kesalahan server' });
  }
};

// Get siswa by ID
const getSiswaById = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM siswa WHERE id = ?', [req.params.id]);

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Data siswa tidak ditemukan' });
    }

    res.json(rows[0]);
  } catch (error) {
    console.error('Error getSiswaById:', error);
    res.status(500).json({ message: 'Terjadi kesalahan server' });
  }
};

// Tambah siswa baru
const createSiswa = async (req, res) => {
  try {
    const {
      nis, nama_lengkap, jenis_kelamin, tempat_lahir, tanggal_lahir,
      agama, alamat, no_telepon, email, kelas, tahun_masuk,
      nama_orang_tua, no_telepon_ortu, status
    } = req.body;

    // Cek NIS duplikat
    const [existing] = await pool.query('SELECT id FROM siswa WHERE nis = ?', [nis]);
    if (existing.length > 0) {
      return res.status(400).json({ message: 'NIS sudah terdaftar' });
    }

    const [result] = await pool.query(
      `INSERT INTO siswa (nis, nama_lengkap, jenis_kelamin, tempat_lahir, tanggal_lahir, 
        agama, alamat, no_telepon, email, kelas, tahun_masuk, nama_orang_tua, no_telepon_ortu, status) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [nis, nama_lengkap, jenis_kelamin, tempat_lahir, tanggal_lahir,
        agama, alamat, no_telepon, email, kelas, tahun_masuk,
        nama_orang_tua, no_telepon_ortu, status || 'Aktif']
    );

    res.status(201).json({
      message: 'Data siswa berhasil ditambahkan',
      siswaId: result.insertId
    });
  } catch (error) {
    console.error('Error createSiswa:', error);
    res.status(500).json({ message: 'Terjadi kesalahan server' });
  }
};

// Update data siswa
const updateSiswa = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      nis, nama_lengkap, jenis_kelamin, tempat_lahir, tanggal_lahir,
      agama, alamat, no_telepon, email, kelas, tahun_masuk,
      nama_orang_tua, no_telepon_ortu, status
    } = req.body;

    // Cek apakah siswa ada
    const [existing] = await pool.query('SELECT id FROM siswa WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ message: 'Data siswa tidak ditemukan' });
    }

    // Cek NIS duplikat (selain diri sendiri)
    if (nis) {
      const [nisCheck] = await pool.query('SELECT id FROM siswa WHERE nis = ? AND id != ?', [nis, id]);
      if (nisCheck.length > 0) {
        return res.status(400).json({ message: 'NIS sudah digunakan siswa lain' });
      }
    }

    await pool.query(
      `UPDATE siswa SET nis = ?, nama_lengkap = ?, jenis_kelamin = ?, tempat_lahir = ?, 
       tanggal_lahir = ?, agama = ?, alamat = ?, no_telepon = ?, email = ?, kelas = ?, 
       tahun_masuk = ?, nama_orang_tua = ?, no_telepon_ortu = ?, status = ?
       WHERE id = ?`,
      [nis, nama_lengkap, jenis_kelamin, tempat_lahir, tanggal_lahir,
        agama, alamat, no_telepon, email, kelas, tahun_masuk,
        nama_orang_tua, no_telepon_ortu, status, id]
    );

    res.json({ message: 'Data siswa berhasil diperbarui' });
  } catch (error) {
    console.error('Error updateSiswa:', error);
    res.status(500).json({ message: 'Terjadi kesalahan server' });
  }
};

// Hapus siswa
const deleteSiswa = async (req, res) => {
  try {
    const { id } = req.params;

    const [existing] = await pool.query('SELECT id FROM siswa WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ message: 'Data siswa tidak ditemukan' });
    }

    await pool.query('DELETE FROM siswa WHERE id = ?', [id]);

    res.json({ message: 'Data siswa berhasil dihapus' });
  } catch (error) {
    console.error('Error deleteSiswa:', error);
    res.status(500).json({ message: 'Terjadi kesalahan server' });
  }
};

// Export data siswa (JSON format untuk di-convert ke Excel di frontend)
const exportSiswa = async (req, res) => {
  try {
    const { kelas = '', status = '' } = req.query;

    let query = 'SELECT * FROM siswa WHERE 1=1';
    const params = [];

    if (kelas) {
      query += ' AND kelas = ?';
      params.push(kelas);
    }

    if (status) {
      query += ' AND status = ?';
      params.push(status);
    }

    query += ' ORDER BY kelas, nama_lengkap';

    const [rows] = await pool.query(query, params);

    res.json({ data: rows, total: rows.length });
  } catch (error) {
    console.error('Error exportSiswa:', error);
    res.status(500).json({ message: 'Terjadi kesalahan server' });
  }
};

// Get statistik siswa
const getStatistik = async (req, res) => {
  try {
    const [totalSiswa] = await pool.query('SELECT COUNT(*) as total FROM siswa');
    const [perKelas] = await pool.query('SELECT kelas, COUNT(*) as jumlah FROM siswa GROUP BY kelas ORDER BY kelas');
    const [perStatus] = await pool.query('SELECT status, COUNT(*) as jumlah FROM siswa GROUP BY status');
    const [perJenisKelamin] = await pool.query('SELECT jenis_kelamin, COUNT(*) as jumlah FROM siswa GROUP BY jenis_kelamin');

    res.json({
      totalSiswa: totalSiswa[0].total,
      perKelas,
      perStatus,
      perJenisKelamin
    });
  } catch (error) {
    console.error('Error getStatistik:', error);
    res.status(500).json({ message: 'Terjadi kesalahan server' });
  }
};

module.exports = {
  getAllSiswa,
  getSiswaById,
  createSiswa,
  updateSiswa,
  deleteSiswa,
  exportSiswa,
  getStatistik
};
