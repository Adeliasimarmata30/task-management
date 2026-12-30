# Simple Task Management App with AI Chatbot

Aplikasi manajemen tugas sederhana dengan asisten AI chatbot berbasis Google Gemini.

- **Frontend:** Next.js + TypeScript
- **Backend:** Python (FastAPI)
- **Database:** SQLite (default) atau PostgreSQL, lewat SQLAlchemy
- **AI:** Google Gemini API

Fitur: daftar/login (JWT), tambah/centang/hapus task, dan chatbot yang mengetahui daftar task pengguna.

## Struktur Folder

```
task-management-ai-chatbot/
├── frontend/          # Aplikasi web Next.js
│   └── .env.example
├── backend/           # API Python (FastAPI)
│   ├── app/           # main.py, auth.py, database.py, chatbot.py
│   ├── requirements.txt
│   └── .env.example
├── docs/              # Dokumentasi proyek
├── .gitignore
└── README.md
```

## Prasyarat

- [Git](https://git-scm.com/)
- [Node.js](https://nodejs.org/) 20 atau lebih baru
- [Python](https://www.python.org/) 3.11 atau lebih baru
- [PostgreSQL](https://www.postgresql.org/) (opsional, default memakai SQLite)
- API key Google Gemini dari [Google AI Studio](https://aistudio.google.com/app/apikey)

## 1. Clone Repository

```bash
git clone https://github.com/Adeliasimarmata30/task-management-ai-chatbot.git
cd task-management-ai-chatbot
```

## 2. Konfigurasi Environment

File `.env` berisi rahasia (API key, password database, JWT secret) dan **tidak** di-commit ke GitHub. Salin dari contoh lalu isi nilainya:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
```

Di Windows PowerShell:

```powershell
Copy-Item backend\.env.example backend\.env
Copy-Item frontend\.env.example frontend\.env.local
```

| Variabel | Lokasi | Keterangan |
|---|---|---|
| `DATABASE_URL` | backend | URL koneksi database |
| `JWT_SECRET` | backend | Secret acak untuk token login |
| `GEMINI_API_KEY` | backend | API key Google Gemini |
| `GEMINI_MODEL` | backend | Model Gemini yang dipakai |
| `FRONTEND_ORIGIN` | backend | Origin frontend untuk CORS |
| `NEXT_PUBLIC_API_URL` | frontend | URL backend API |

## 3. Koneksi Database

Secara default backend memakai SQLite (`backend/app.db`, dibuat otomatis). Untuk PostgreSQL:

1. Pastikan PostgreSQL berjalan.
2. Buat database:
   ```sql
   CREATE DATABASE task_manager;
   ```
3. Isi `DATABASE_URL` di `backend/.env`, contoh:
   ```
   DATABASE_URL=postgresql://user:password@localhost:5432/task_manager
   ```

Tabel dibuat otomatis saat backend pertama kali dijalankan.

## 4. Menjalankan Backend

```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

Backend berjalan di `http://localhost:8000`. Dokumentasi API interaktif ada di `http://localhost:8000/docs`.

## 5. Menjalankan Frontend

```bash
cd frontend
npm install
npm run dev
```

Buka `http://localhost:3000` di browser.

## 6. Menggunakan AI Chatbot

1. Pastikan `GEMINI_API_KEY` sudah diisi di `backend/.env`.
2. Jalankan backend dan frontend.
3. Login, lalu ketik pertanyaan di kotak **AI Chatbot**, misalnya "Task mana yang harus saya kerjakan dulu?". Backend mengirim daftar task Anda beserta pertanyaan ke Gemini.

API key Gemini hanya disimpan di backend dan tidak pernah dikirim ke browser.

## Endpoint API

| Method | Path | Keterangan |
|---|---|---|
| POST | `/auth/register` | Daftar, mengembalikan token |
| POST | `/auth/login` | Login, mengembalikan token |
| GET | `/tasks` | Daftar task milik user |
| POST | `/tasks` | Tambah task |
| PATCH | `/tasks/{id}` | Ubah judul / status selesai |
| DELETE | `/tasks/{id}` | Hapus task |
| POST | `/chat` | Tanya AI chatbot |

Semua endpoint selain `/auth/*` butuh header `Authorization: Bearer <token>`.

## Keamanan

- Jangan commit file `.env`, API key, password database, atau JWT secret.
- Jika rahasia tidak sengaja ter-commit, segera ganti (rotate) kunci tersebut.
