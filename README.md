# Task Management App with AI Chatbot

Aplikasi manajemen task sederhana. User bisa login, melihat seluruh task, menambah, mengedit, menghapus, mengubah status, dan memilih assignee. Ada AI chatbot yang menjawab pertanyaan seputar data task.

| Bagian | Teknologi |
|---|---|
| Frontend | Next.js, React, TypeScript, Tailwind CSS |
| Backend | Python, FastAPI, SQLAlchemy, JWT (PyJWT) |
| Database | PostgreSQL |
| AI Chatbot | Google Gemini (`google-genai`, model `gemini-3.5-flash-lite`) |

## Struktur

```
task-management/
├── backend/
│   ├── app/
│   │   ├── main.py          # inisialisasi FastAPI, CORS, router
│   │   ├── config.py        # baca .env
│   │   ├── database.py      # koneksi PostgreSQL
│   │   ├── models.py        # tabel users dan tasks
│   │   ├── schemas.py       # validasi request/response
│   │   ├── auth.py          # hash password dan JWT
│   │   ├── seed.py          # user demo
│   │   ├── chatbot.py       # integrasi Gemini
│   │   └── routers/         # auth, users, tasks, chat
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── app/                 # halaman / (task) dan /login
│   ├── components/          # TaskForm, TaskList, ChatBox
│   ├── lib/                 # api client, auth, types
│   └── .env.example
└── docs/
    ├── postman_collection.json
    ├── erd.png
    └── erd.dbml
```

## Prasyarat

- Node.js 20+
- Python 3.11+
- PostgreSQL 15+
- API key Gemini dari https://aistudio.google.com/app/apikey

## Menjalankan Project

### 1. Clone

```bash
git clone https://github.com/Adeliasimarmata30/task-management.git
cd task-management
```

### 2. Database

Buat database di PostgreSQL:

```sql
CREATE DATABASE task_manager;
```

Tabel `users` dan `tasks` dibuat otomatis saat backend pertama kali dijalankan, sekaligus mengisi user demo.

### 3. Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate        # Windows
source .venv/bin/activate     # macOS/Linux
pip install -r requirements.txt
cp .env.example .env
```

Isi `backend/.env`:

```env
DATABASE_URL=postgresql://postgres:PASSWORD@localhost:5432/task_manager
FRONTEND_ORIGIN=http://localhost:3000

JWT_SECRET=isi-dengan-string-acak
JWT_ALGORITHM=HS256
JWT_EXPIRE_MINUTES=60

GEMINI_API_KEY=isi-api-key-gemini
GEMINI_MODEL=gemini-3.5-flash-lite
```

`JWT_SECRET` bisa dibuat dengan `python -c "import secrets; print(secrets.token_hex(32))"`.

Jalankan:

```bash
uvicorn app.main:app --reload --port 8000
```

API berjalan di http://localhost:8000, dokumentasi interaktif di http://localhost:8000/docs.

### 4. Frontend

```bash
cd frontend
npm install
npm run dev
```

Buka http://localhost:3000. Jika backend tidak di `localhost:8000`, salin `frontend/.env.example` menjadi `frontend/.env.local` dan ubah `NEXT_PUBLIC_API_URL`.

### Akun Demo

| Nama | Email | Password |
|---|---|---|
| Adelia Simarmata | adelia@example.com | password123 |
| Budi Santoso | budi@example.com | password123 |
| Citra Lestari | citra@example.com | password123 |

## API

Semua endpoint kecuali login membutuhkan header `Authorization: Bearer <token>`.

| Method | Endpoint | Keterangan |
|---|---|---|
| POST | `/auth/login` | Login, mengembalikan JWT dan data user |
| GET | `/users` | Daftar user untuk assignee |
| GET | `/tasks` | Daftar task, filter opsional `?status=` dan `?assignee_id=` |
| GET | `/tasks/{id}` | Detail task |
| POST | `/tasks` | Tambah task |
| PUT | `/tasks/{id}` | Ubah task |
| PATCH | `/tasks/{id}/status` | Ubah status task |
| DELETE | `/tasks/{id}` | Hapus task |
| POST | `/chat` | Tanya AI chatbot |

Nilai `status`: `todo`, `in_progress`, `done`. Format `deadline`: `YYYY-MM-DD`.

### Postman

1. Import `docs/postman_collection.json` ke Postman.
2. Jalankan request **Auth > Login**. Token otomatis tersimpan ke variable `token`.
3. Jalankan **Tasks > Create task** agar variable `taskId` terisi, lalu coba request lainnya.

Setiap request memiliki contoh request dan response, termasuk response error.

## Database (ERD)

![ERD](docs/erd.png)

- `users` menyimpan akun dan nama yang dipakai sebagai assignee.
- `tasks.assignee_id` adalah foreign key ke `users.id`. Satu user bisa menjadi assignee banyak task, satu task punya maksimal satu assignee. Jika user dihapus, assignee task menjadi kosong (`ON DELETE SET NULL`).

Source ERD ada di `docs/erd.dbml` dan bisa dibuka di https://dbdiagram.io.

## AI Chatbot

### Cara kerja

1. User mengetik pertanyaan di panel **Asisten AI** di sisi kanan halaman task, frontend mengirimnya ke `POST /chat`.
2. Backend mengambil seluruh task dari PostgreSQL beserta nama assignee.
3. Data task diubah menjadi JSON (judul, deskripsi, status, deadline, assignee) dan dikirim ke Gemini bersama tanggal hari ini dan pertanyaan user.
4. System prompt meminta Gemini menjawab hanya berdasarkan data tersebut. Status Done dianggap selesai, Todo dan In Progress dianggap belum selesai.
5. Jawaban Gemini dikembalikan ke frontend.

Karena tanggal hari ini ikut dikirim, chatbot bisa menjawab pertanyaan yang berkaitan dengan deadline. API key hanya disimpan di backend.

### Library dan model

- `google-genai`, SDK resmi Google Gemini untuk Python
- Model default `gemini-3.5-flash-lite`, bisa diganti lewat `GEMINI_MODEL`

### Menjalankan

1. Isi `GEMINI_API_KEY` di `backend/.env`.
2. Jalankan backend dan frontend, lalu login.
3. Ketik pertanyaan atau klik salah satu contoh pertanyaan di panel **Asisten AI**.

Contoh pertanyaan:

- Tampilkan semua task yang statusnya belum selesai.
- Berapa jumlah task yang sudah selesai?
- Tugas apa saja yang deadlinenya hari ini?
- Siapa assignee dari task [judul task]?

Jika `GEMINI_API_KEY` kosong, endpoint `/chat` mengembalikan error 503.
