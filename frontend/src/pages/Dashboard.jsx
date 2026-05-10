import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { siswaAPI } from '../services/api';
import { FiUsers, FiUserCheck, FiUserX, FiUserPlus } from 'react-icons/fi';

const Dashboard = () => {
  const [statistik, setStatistik] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStatistik();
  }, []);

  const fetchStatistik = async () => {
    try {
      const response = await siswaAPI.getStatistik();
      setStatistik(response.data);
    } catch (error) {
      console.error('Error fetching statistik:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  const statCards = [
    {
      title: 'Total Siswa',
      value: statistik?.totalSiswa || 0,
      icon: <FiUsers size={24} />,
      color: 'bg-blue-500',
      bgLight: 'bg-blue-50'
    },
    {
      title: 'Siswa Aktif',
      value: statistik?.perStatus?.find(s => s.status === 'Aktif')?.jumlah || 0,
      icon: <FiUserCheck size={24} />,
      color: 'bg-green-500',
      bgLight: 'bg-green-50'
    },
    {
      title: 'Siswa Lulus',
      value: statistik?.perStatus?.find(s => s.status === 'Lulus')?.jumlah || 0,
      icon: <FiUserPlus size={24} />,
      color: 'bg-purple-500',
      bgLight: 'bg-purple-50'
    },
    {
      title: 'Siswa Keluar/Pindah',
      value: (statistik?.perStatus?.find(s => s.status === 'Keluar')?.jumlah || 0) +
             (statistik?.perStatus?.find(s => s.status === 'Pindah')?.jumlah || 0),
      icon: <FiUserX size={24} />,
      color: 'bg-red-500',
      bgLight: 'bg-red-50'
    },
  ];

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-800">Dashboard</h1>
        <p className="text-gray-500 mt-1">Ringkasan data siswa</p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((card, index) => (
          <div key={index} className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-500">{card.title}</p>
                <p className="text-3xl font-bold text-gray-800 mt-1">{card.value}</p>
              </div>
              <div className={`${card.bgLight} p-3 rounded-lg`}>
                <div className={`${card.color} text-white p-2 rounded-lg`}>
                  {card.icon}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Data Per Kelas */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Siswa Per Kelas</h3>
          {statistik?.perKelas?.length > 0 ? (
            <div className="space-y-3">
              {statistik.perKelas.map((item, index) => (
                <div key={index} className="flex items-center justify-between">
                  <span className="text-gray-600">{item.kelas}</span>
                  <div className="flex items-center gap-3">
                    <div className="w-32 bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-primary-500 h-2 rounded-full"
                        style={{ width: `${(item.jumlah / statistik.totalSiswa) * 100}%` }}
                      ></div>
                    </div>
                    <span className="text-sm font-medium text-gray-700 w-8 text-right">{item.jumlah}</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-400 text-center py-4">Belum ada data</p>
          )}
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 border border-gray-100">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Jenis Kelamin</h3>
          {statistik?.perJenisKelamin?.length > 0 ? (
            <div className="space-y-3">
              {statistik.perJenisKelamin.map((item, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-gray-600">{item.jenis_kelamin}</span>
                  <span className="text-lg font-bold text-gray-800">{item.jumlah}</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-400 text-center py-4">Belum ada data</p>
          )}
        </div>
      </div>

      {/* Quick Action */}
      <div className="mt-8 bg-white rounded-xl shadow-sm p-6 border border-gray-100">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Aksi Cepat</h3>
        <div className="flex flex-wrap gap-3">
          <Link
            to="/siswa/tambah"
            className="inline-flex items-center gap-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition"
          >
            <FiUserPlus size={18} />
            Tambah Siswa Baru
          </Link>
          <Link
            to="/siswa"
            className="inline-flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition"
          >
            <FiUsers size={18} />
            Lihat Semua Siswa
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
