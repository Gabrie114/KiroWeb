const express = require('express');
const router = express.Router();
const {
  getAllSiswa,
  getSiswaById,
  createSiswa,
  updateSiswa,
  deleteSiswa,
  exportSiswa,
  getStatistik
} = require('../controllers/siswaController');
const { authMiddleware } = require('../middleware/auth');

// Semua routes memerlukan autentikasi
router.use(authMiddleware);

// Routes
router.get('/', getAllSiswa);
router.get('/export', exportSiswa);
router.get('/statistik', getStatistik);
router.get('/:id', getSiswaById);
router.post('/', createSiswa);
router.put('/:id', updateSiswa);
router.delete('/:id', deleteSiswa);

module.exports = router;
