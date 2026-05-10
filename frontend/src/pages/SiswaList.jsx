import React, { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { siswaAPI } from '../services/api';
import { toast } from 'react-toastify';
import { FiSearch, FiPlus, FiEdit2, FiTrash2, FiEye, FiDownload, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import * as XLSX from 'xlsx';

const SiswaList = () => {
  const navigate = useNavigate();
  const [siswaList, setSiswaList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterKelas, setFilterKelas] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalData: 0,
    limit: 10
  });
  const [deleteModal, setDeleteModal] = useState({ show: false, id: null, nama: '' });

  const fetchSiswa = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const response = await siswaAPI.getAll({
        page,
        limit: pagination.limit,
        search,
        kelas: filterKelas,
        status: filterStatus
      });
      setSiswaList(response.data.data);
      setPagination(response.data.pagination);
    } catch (error) {
      console.error('Error fetching siswa:', error);
      toast.error('Gagal memuat data siswa');
    } finally {
      setLoading(false);
    }
  }, [search, filterKelas, filterStatus, pagination.limit]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchSiswa(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [fetchSiswa]);

  const handleDelete = async () => {
    try {
      await siswaAPI.delete(deleteModal.id);
      toast.success('Data siswa berhasil dihapus');
      setDeleteModal({ show: false, id: null, nama: '' });
      fetchSiswa(pagination.currentPage);
    } catch (error) {
      toast.error('Gagal menghapus data siswa');
    }
  };

  const handleExport = async () => {
    try {
      const response = await siswaAPI.export({ kelas: filterKelas, status: filterStatus });
      const data = response.data.data.map((siswa, index) => ({
        'No': index + 1,
        'NIS': siswa.nis,
        'Nama Lengkap': siswa.nama_lengkap,
        'Jenis Kelamin': siswa.jenis_kelamin,
        'Kelas': siswa.kelas,
        'Tempat Lahir': siswa.tempat_lahir,
        'Tanggal Lahir': siswa.tanggal_lahir,
        'Agama': siswa.agama,
        'Alamat': siswa.alamat,
        'No. Telepon': siswa.no_telepon,
        'Email': siswa.email,
        'Tahun Masuk': siswa.tahun_masuk,
        'Nama Orang Tua': siswa.nama_orang_tua,
        'No. Telp Ortu': siswa.no_telepon_ortu,
        'Status': siswa.status
      }));

      const worksheet = XLSX.utils.json_to_sheet(data);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Data Siswa');
      XLSX.writeFile(workbook, `Data_Siswa_${new Date().toISOString().split('T')[0]}.xlsx`);
      toast.success('Data berhasil diekspor ke Excel');
    } catch (error) {
      toast.error('Gagal mengekspor data');
    }
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Data Siswa</h1>
          <p className="text-gray-500 mt-1">Total: {pagination.totalData} siswa</p>
        </div>
        <div className="flex gap-2 mt-4 sm:mt-0">
          <button
            onClick={handleExport}
            className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition text-sm"
          >
            <FiDownload size={16} />
            Export Excel
          </button>
          <Link
            to="/siswa/tambah"
            className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition text-sm"
          >
            <FiPlus size={16} />
            Tambah Siswa
          </Link>
        </div>
      </div>

      {/* Filter & Search */}
      <div className="bg-white rounded-xl shadow-sm p-4 border border-gray-100 mb-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="relative">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Cari nama, NIS, atau email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
            />
          </div>
          <select
            value={filterKelas}
            onChange={(e) => setFilterKelas(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
          >
            <option value="">Semua Kelas</option>
            <option value="X-A">X-A</option>
            <option value="X-B">X-B</option>
            <option value="XI-A">XI-A</option>
            <option value="XI-B">XI-B</option>
            <option value="XII-A">XII-A</option>
            <option value="XII-B">XII-B</option>
          </select>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent outline-none"
          >
            <option value="">Semua Status</option>
            <option value="Aktif">Aktif</option>
            <option value="Lulus">Lulus</option>
            <option value="Pindah">Pindah</option>
            <option value="Keluar">Keluar</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">No</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">NIS</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Nama</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Kelas</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Jenis Kelamin</th>
                <th className="px-4 py-3 text-left text-xs font-semibold text-gray-600 uppercase">Status</th>
                <th className="px-4 py-3 text-center text-xs font-semibold text-gray-600 uppercase">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan="7" className="px-4 py-8 text-center">
                    <div className="flex items-center justify-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
                    </div>
                  </td>
                </tr>
              ) : siswaList.length === 0 ? (
                <tr>
                  <td colSpan="7" className="px-4 py-8 text-center text-gray-400">
                    Tidak ada data siswa ditemukan
                  </td>
                </tr>
              ) : (
                siswaList.map((siswa, index) => (
                  <tr key={siswa.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3 text-sm text-gray-600">
                      {(pagination.currentPage - 1) * pagination.limit + index + 1}
                    </td>
                    <td className="px-4 py-3 text-sm font-medium text-gray-800">{siswa.nis}</td>
                    <td className="px-4 py-3 text-sm text-gray-800">{siswa.nama_lengkap}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{siswa.kelas}</td>
                    <td className="px-4 py-3 text-sm text-gray-600">{siswa.jenis_kelamin}</td>
                    <td className="px-4 py-3">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        siswa.status === 'Aktif' ? 'bg-green-100 text-green-700' :
                        siswa.status === 'Lulus' ? 'bg-purple-100 text-purple-700' :
                        siswa.status === 'Pindah' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {siswa.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          onClick={() => navigate(`/siswa/${siswa.id}`)}
                          className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                          title="Lihat Detail"
                        >
                          <FiEye size={16} />
                        </button>
                        <button
                          onClick={() => navigate(`/siswa/edit/${siswa.id}`)}
                          className="p-1.5 text-yellow-600 hover:bg-yellow-50 rounded-lg transition"
                          title="Edit"
                        >
                          <FiEdit2 size={16} />
                        </button>
                        <button
                          onClick={() => setDeleteModal({ show: true, id: siswa.id, nama: siswa.nama_lengkap })}
                          className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition"
                          title="Hapus"
                        >
                          <FiTrash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100">
            <p className="text-sm text-gray-500">
              Halaman {pagination.currentPage} dari {pagination.totalPages}
            </p>
            <div className="flex gap-1">
              <button
                onClick={() => fetchSiswa(pagination.currentPage - 1)}
                disabled={pagination.currentPage === 1}
                className="p-2 rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition"
              >
                <FiChevronLeft size={16} />
              </button>
              <button
                onClick={() => fetchSiswa(pagination.currentPage + 1)}
                disabled={pagination.currentPage === pagination.totalPages}
                className="p-2 rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition"
              >
                <FiChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Delete Modal */}
      {deleteModal.show && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 max-w-sm w-full">
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Konfirmasi Hapus</h3>
            <p className="text-gray-600 mb-6">
              Apakah Anda yakin ingin menghapus data siswa <strong>{deleteModal.nama}</strong>? Aksi ini tidak dapat dibatalkan.
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setDeleteModal({ show: false, id: null, nama: '' })}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
              >
                Batal
              </button>
              <button
                onClick={handleDelete}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition"
              >
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SiswaList;
