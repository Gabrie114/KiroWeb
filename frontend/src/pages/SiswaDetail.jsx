import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { siswaAPI } from '../services/api';
import { toast } from 'react-toastify';
import { FiArrowLeft, FiEdit2, FiTrash2 } from 'react-icons/fi';

const SiswaDetail = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const [siswa, setSiswa] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleteModal, setDeleteModal] = useState(false);

  useEffect(() => {
    fetchSiswa();
  }, [id]);

  const fetchSiswa = async () => {
    try {
      const response = await siswaAPI.getById(id);
      setSiswa(response.data);
    } catch (error) {
      toast.error('Gagal memuat data siswa');
      navigate('/siswa');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    try {
      await siswaAPI.delete(id);
      toast.success('Data siswa berhasil dihapus');
      navigate('/siswa');
    } catch (error) {
      toast.error('Gagal menghapus data siswa');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!siswa) return null;

  const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    const date = new Date(dateStr);
    return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });
  };

  const InfoRow = ({ label, value }) => (
    <div className="flex flex-col sm:flex-row sm:items-center py-3 border-b border-gray-100 last:border-0">
      <span className="text-sm font-medium text-gray-500 sm:w-48 mb-1 sm:mb-0">{label}</span>
      <span className="text-sm text-gray-800">{value || '-'}</span>
    </div>
  );

  return (
    <div>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/siswa')}
            className="p-2 hover:bg-gray-100 rounded-lg transition"
          >
            <FiArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Detail Siswa</h1>
            <p className="text-gray-500 mt-1">{siswa.nama_lengkap}</p>
          </div>
        </div>
        <div className="flex gap-2 mt-4 sm:mt-0">
          <Link
            to={`/siswa/edit/${id}`}
            className="inline-flex items-center gap-2 px-4 py-2 bg-yellow-500 text-white rounded-lg hover:bg-yellow-600 transition text-sm"
          >
            <FiEdit2 size={16} />
            Edit
          </Link>
          <button
            onClick={() => setDeleteModal(true)}
            className="inline-flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition text-sm"
          >
            <FiTrash2 size={16} />
            Hapus
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-6">
        {/* Header */}
        <div className="flex items-center gap-4 mb-6 pb-6 border-b">
          <div className="w-16 h-16 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center text-2xl font-bold">
            {siswa.nama_lengkap.charAt(0).toUpperCase()}
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-800">{siswa.nama_lengkap}</h2>
            <p className="text-gray-500">NIS: {siswa.nis}</p>
            <span className={`inline-flex items-center mt-1 px-2.5 py-0.5 rounded-full text-xs font-medium ${
              siswa.status === 'Aktif' ? 'bg-green-100 text-green-700' :
              siswa.status === 'Lulus' ? 'bg-purple-100 text-purple-700' :
              siswa.status === 'Pindah' ? 'bg-yellow-100 text-yellow-700' :
              'bg-red-100 text-red-700'
            }`}>
              {siswa.status}
            </span>
          </div>
        </div>

        {/* Data Pribadi */}
        <h3 className="text-md font-semibold text-gray-700 mb-3">Data Pribadi</h3>
        <div className="mb-6">
          <InfoRow label="NIS" value={siswa.nis} />
          <InfoRow label="Nama Lengkap" value={siswa.nama_lengkap} />
          <InfoRow label="Jenis Kelamin" value={siswa.jenis_kelamin} />
          <InfoRow label="Tempat, Tanggal Lahir" value={`${siswa.tempat_lahir}, ${formatDate(siswa.tanggal_lahir)}`} />
          <InfoRow label="Agama" value={siswa.agama} />
          <InfoRow label="Alamat" value={siswa.alamat} />
        </div>

        {/* Kontak */}
        <h3 className="text-md font-semibold text-gray-700 mb-3">Kontak</h3>
        <div className="mb-6">
          <InfoRow label="No. Telepon" value={siswa.no_telepon} />
          <InfoRow label="Email" value={siswa.email} />
        </div>

        {/* Data Akademik */}
        <h3 className="text-md font-semibold text-gray-700 mb-3">Data Akademik</h3>
        <div className="mb-6">
          <InfoRow label="Kelas" value={siswa.kelas} />
          <InfoRow label="Tahun Masuk" value={siswa.tahun_masuk} />
          <InfoRow label="Status" value={siswa.status} />
        </div>

        {/* Data Orang Tua */}
        <h3 className="text-md font-semibold text-gray-700 mb-3">Data Orang Tua / Wali</h3>
        <div>
          <InfoRow label="Nama Orang Tua" value={siswa.nama_orang_tua} />
          <InfoRow label="No. Telepon Ortu" value={siswa.no_telepon_ortu} />
        </div>
      </div>

      {/* Delete Modal */}
      {deleteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-6 max-w-sm w-full">
            <h3 className="text-lg font-semibold text-gray-800 mb-2">Konfirmasi Hapus</h3>
            <p className="text-gray-600 mb-6">
              Apakah Anda yakin ingin menghapus data siswa <strong>{siswa.nama_lengkap}</strong>?
            </p>
            <div className="flex gap-3 justify-end">
              <button
                onClick={() => setDeleteModal(false)}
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

export default SiswaDetail;
