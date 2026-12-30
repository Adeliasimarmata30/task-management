# Simple Task Management App with AI Chatbot

Aplikasi manajemen tugas sederhana dengan asisten AI chatbot berbasis Google Gemini.

- **Frontend:** Next.js + TypeScript
- **Backend:** Python
- **Database:** PostgreSQL (dapat disesuaikan)
- **AI:** Google Gemini API

> Status: struktur awal proyek. Fitur akan ditambahkan secara bertahap.

## Struktur Folder

```
task-management-ai-chatbot/
├── frontend/          # Aplikasi web Next.js
│   └── .env.example
├── backend/           # API Python
│   └── .env.example
├── docs/              # Dokumentasi proyek
├── .gitignore
└── README.md
```

## Prasyarat

- [Git](https://git-scm.com/)
- [Node.js](https://nodejs.org/) 20 atau lebih baru
- [Python](https://www.python.org/) 3.11 atau lebih baru
- [PostgreSQL](https://www.postgresql.org/) 15 atau lebih baru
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

1. Pastikan PostgreSQL berjalan.
2. Buat database:
   ```sql
   CREATE DATABASE task_manager;
   ```
3. Isi `DATABASE_URL` di `backend/.env`, contoh:
   ```
   DATABASE_URL=postgresql://user:password@localhost:5432/task_manager
   ```

## 4. Menjalankan Backend

```bash
cd backend
python -m venv .venv
# Windows: .venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
```

Perintah untuk menjalankan server akan dilengkapi setelah kode backend ditambahkan. Backend berjalan di `http://localhost:8000`.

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
3. Buka halaman chatbot di aplikasi, lalu ajukan pertanyaan atau perintah terkait task, misalnya meminta ringkasan task atau saran prioritas.

API key Gemini hanya disimpan di backend dan tidak pernah dikirim ke browser.

## Keamanan

- Jangan commit file `.env`, API key, password database, atau JWT secret.
- Jika rahasia tidak sengaja ter-commit, segera ganti (rotate) kunci tersebut.
