const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { testConnection } = require('./config/database');
const initDatabase = require('./config/init-db');
const siswaRoutes = require('./routes/siswaRoutes');
const authRoutes = require('./routes/authRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/siswa', siswaRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server berjalan dengan baik' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Terjadi kesalahan internal server' });
});

// Start server
const startServer = async () => {
  await testConnection();
  await initDatabase();

  app.listen(PORT, () => {
    console.log(`Server berjalan di port ${PORT}`);
    console.log(`API URL: http://localhost:${PORT}/api`);
  });
};

startServer();
