# SWEStudy — All-Level Software Engineering Study Hub

Web app interaktif untuk belajar Software Engineering dari level **Junior, Mid, Senior, hingga Staff** dengan materi yang terstruktur, analogi mudah dipahami, dan gamifikasi ringan agar belajar tidak jenuh.

## Fitur Utama

- **220 Konsep Terkurasi (11 Jalur Belajar)**
  - Seluruh **200 Q&A** dari `knowledge_from_gpt.txt` (Python, HTTP/Networking, Backend API, Database/SQL, Auth & Security, System Design, Distributed Systems, DevOps, Monitoring & Production Engineering).
  - Diperkaya **20 konsep bonus Core CS & Engineering Craft** (Big-O, Data Structures, Git Merge vs Rebase, BFS/DFS, Binary Search, Code Review, SSE vs WebSockets, SSR/SSG/ISR, Feature Flags, Consistent Hashing, Outbox Pattern, RFC, Blameless Postmortem, Conway's Law).
  - Setiap item dilengkapi **TL;DR**, **Penjelasan lengkap**, **Contoh Kode terformat**, **Analogi Simpel**, dan **Level Engineer**.
- **Knowledge Cards (`/cards`)**
  - Mode **Focus Deck** (klik/Spasi untuk membalik kartu, shortcut keyboard `←/→`, `S`, `B`, dan tombol Acak) serta mode **Semua Kartu** (grid explorer + pencarian & filter).
  - Indikator status **Seen / Not Seen** sebagai info belajar (otomatis berubah jadi `Seen` saat kartu dibuka, dan bisa di-toggle manual kapan saja), plus fitur Bookmark.
- **Quiz Arena (`/quiz`)**
  - Pilihan ganda adaptif berdasarkan topik, level, jumlah soal, serta opsi prioritas kartu `Not Seen`.
  - Combo streak, perolehan XP, pembahasan + analogi instan, dan review soal yang salah.
- **Trivia Sprint (`/trivia`)**
  - Tebak cepat **Benar / Salah** dengan dua mode: **Survival (3 Nyawa)** dan **60s Lightning Sprint**.
  - Rekor skor pribadi & koreksi otomatis.
- **Dashboard & Progress (`/`)**
  - Rank dinamis (`Intern Engineer` → `Principal Architect`), XP, Streak harian, progres `Seen` per topik, "Konsep Hari Ini", dan dukungan **Light / Dark Mode**.
  - Semua progres tersimpan otomatis di `localStorage` browser.

- **Job Tracker (`/vault/jobs`, pribadi, satu PIN dengan Vault)**
  - Ubah status, tanggal apply, dan catatan langsung di daftar. Cari per role dan pengalaman, impor/ekspor CSV.
  - Data dienkripsi (AES-256-GCM) di server sebelum disimpan ke Vercel Blob, dan tidak pernah masuk repo atau bundle browser.

## Akun pribadi: Environment Variables

`/vault`, `/vault/jobs`, dan sinkron progress memakai satu login PIN. Buat nilainya dengan `node scripts/generate-secrets.mjs`, lalu isi di Vercel:

| Nama | Fungsi |
|---|---|
| `VAULT_PIN` | PIN login, 6 sampai 8 digit. Mengganti PIN membuat semua perangkat logout. |
| `VAULT_SESSION_SECRET` | Menandatangani sesi login 30 hari. |
| `JOBS_DATA_KEY` | Kunci enkripsi Job Tracker. **Kalau hilang atau diganti, data lama tidak bisa dibuka**, jadi simpan salinannya. |

Salah PIN dibatasi 5 kali per 15 menit dan 20 kali per hari. Saat `npm run dev` tanpa environment, PIN-nya `000000` dan data disimpan di `.data/`.

## Tech Stack

- **Next.js 16** (App Router, TypeScript)
- **Tailwind CSS v4**
- **Lucide React** icons

## Menjalankan Lokal

```bash
npm install
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000).

## Regenerasi Dataset

Jika `knowledge_from_gpt.txt` diperbarui, jalankan:

```bash
node scripts/build-dataset.mjs
```
