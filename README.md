# Sistem Pendataan Siswa

Aplikasi web full-stack untuk pendataan siswa menggunakan **React**, **Node.js (Express)**, dan **MySQL**.

## Fitur

- Login & autentikasi admin (JWT)
- Dashboard dengan statistik siswa
- CRUD data siswa (Tambah, Lihat, Edit, Hapus)
- Pencarian & filter (berdasarkan nama, NIS, kelas, status)
- Pagination
- Export data ke Excel (.xlsx)
- Responsive design (mobile & desktop)
- Role-based access (admin & operator)

## Struktur Proyek

```
KiroWeb/
├── backend/              # API Server (Node.js + Express)
│   ├── config/           # Konfigurasi database & seed
│   ├── controllers/      # Logika bisnis
│   ├── middleware/       # Auth middleware
│   ├── routes/           # API routes
│   └── server.js         # Entry point
├── frontend/             # Client App (React + Vite)
│   ├── src/
│   │   ├── components/   # Komponen reusable
│   │   ├── context/      # Auth context
│   │   ├── pages/        # Halaman aplikasi
│   │   └── services/     # API service
│   └── index.html
└── README.md
```

## Prasyarat

- **Node.js** >= 18.x
- **MySQL** >= 8.0
- **npm** atau **yarn**

## Instalasi & Setup

### 1. Clone Repository

```bash
git clone https://github.com/Gabrie114/KiroWeb.git
cd KiroWeb
```

### 2. Setup Database MySQL

Buat database baru di MySQL:

```sql
CREATE DATABASE pendataan_siswa;
```

### 3. Setup Backend

```bash
cd backend
npm install
```

Buat file `.env` berdasarkan `.env.example`:

```bash
cp .env.example .env
```

Edit file `.env` sesuai konfigurasi MySQL Anda:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=pendataan_siswa
DB_PORT=3306
JWT_SECRET=your_secret_key_here
JWT_EXPIRES_IN=24h
PORT=5000
```

Jalankan seed untuk membuat admin default:

```bash
node config/seed.js
```

Jalankan server backend:

```bash
npm run dev
```

Backend berjalan di: `http://localhost:5000`

### 4. Setup Frontend

```bash
cd frontend
npm install
```

Buat file `.env` (opsional, default sudah mengarah ke localhost:5000):

```bash
cp .env.example .env
```

Jalankan frontend:

```bash
npm run dev
```

Frontend berjalan di: `http://localhost:3000`

### 5. Login

Gunakan akun default:

- **Username:** `admin`
- **Password:** `admin123`

> Segera ganti password setelah login pertama.

## API Endpoints

### Auth
| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| POST | `/api/auth/login` | Login user |
| POST | `/api/auth/register` | Register user (admin only) |
| GET | `/api/auth/profile` | Get profile user |

### Siswa
| Method | Endpoint | Deskripsi |
|--------|----------|-----------|
| GET | `/api/siswa` | Get semua siswa (pagination, search, filter) |
| GET | `/api/siswa/:id` | Get detail siswa |
| POST | `/api/siswa` | Tambah siswa baru |
| PUT | `/api/siswa/:id` | Update data siswa |
| DELETE | `/api/siswa/:id` | Hapus siswa |
| GET | `/api/siswa/export` | Export data siswa |
| GET | `/api/siswa/statistik` | Get statistik siswa |

## Deployment

### Option 1: VPS (DigitalOcean, AWS EC2, dll)

1. Setup MySQL di server
2. Clone repo dan setup backend/frontend
3. Gunakan **PM2** untuk menjalankan backend:
   ```bash
   npm install -g pm2
   cd backend
   pm2 start server.js --name "siswa-api"
   ```
4. Build frontend:
   ```bash
   cd frontend
   npm run build
   ```
5. Gunakan **Nginx** sebagai reverse proxy

### Option 2: Railway / Render (PaaS)

1. Deploy backend ke **Railway** atau **Render**
2. Gunakan **PlanetScale** atau **Railway MySQL** sebagai database
3. Deploy frontend ke **Vercel** atau **Netlify**
4. Set environment variable `VITE_API_URL` di frontend ke URL backend

### Option 3: Docker (Recommended)

Gunakan `docker-compose.yml` (bisa ditambahkan nanti) untuk deploy sekaligus.

## Teknologi

- **Frontend:** React 18, Vite, Tailwind CSS, React Router, Axios, React Toastify, XLSX
- **Backend:** Node.js, Express, MySQL2, JWT, Bcrypt
- **Database:** MySQL 8.0

## Lisensi

MIT License
