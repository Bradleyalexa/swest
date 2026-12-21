import { EngineerLevel } from "./types";

export interface CaseOption {
  id: "A" | "B" | "C" | "D";
  label: string;
  isRecommended: boolean;
  feedback: string;
}

export interface StudyCase {
  id: number;
  domain:
    | "API & HTTP"
    | "Database"
    | "Architecture"
    | "Security"
    | "Concurrency"
    | "Data & Infra"
    | "FDE & Deploy";
  level: Exclude<EngineerLevel, "Advanced">;
  title: string;
  scenario: string;
  question: string;
  options: CaseOption[];
  bestPractice: string;
  pros: string[];
  cons: string[];
  proTip: string;
}

export const CASE_DOMAINS = [
  "API & HTTP",
  "Database",
  "Architecture",
  "Security",
  "Concurrency",
  "Data & Infra",
  "FDE & Deploy",
] as const;

export const STUDY_CASES: StudyCase[] = [
  {
    id: 1,
    domain: "API & HTTP",
    level: "Mid",
    title: "Fetch Data Kompleks & Sensitif: GET vs POST",
    scenario:
      "Kamu membuat endpoint pencarian laporan transaksi dengan 15 filter dinamis (nested date ranges, array 200 status/merchant IDs, serta pencarian berdasarkan email/NIK nasabah).",
    question:
      "Walaupun tujuannya hanya meminta data (read-only), metode HTTP mana yang paling lazim dan aman untuk case ini?",
    options: [
      {
        id: "A",
        label: "Gunakan POST /transactions/search dengan JSON body",
        isRecommended: true,
        feedback:
          "Tepat! Ini pola yang sangat lazim di produksi (seperti Elasticsearch, Stripe, GraphQL) saat query terlalu panjang, nested, atau mengandung data sensitif.",
      },
      {
        id: "B",
        label: "Tetap wajib GET dengan semua filter di query string",
        isRecommended: false,
        feedback:
          "Berisiko kena batas panjang URL (~2–8KB di proxy/CDN) dan membocorkan email/NIK ke access logs, browser history, serta header Referer.",
      },
      {
        id: "C",
        label: "Gunakan GET dengan JSON request body",
        isRecommended: false,
        feedback:
          "Secara spesifikasi HTTP tidak dianjurkan; banyak CDN, reverse proxy, load balancer, dan fetch client di browser menolak atau membuang body pada GET.",
      },
      {
        id: "D",
        label: "Kirim semua filter lewat custom HTTP Headers pada GET",
        isRecommended: false,
        feedback:
          "Header punya batas ukuran ketat (biasanya 8KB), sulit di-debug, dan tidak dirancang untuk membawa payload query bisnis yang kompleks.",
      },
    ],
    bestPractice:
      "Aturan buku memang 'GET untuk baca, POST untuk buat', tetapi di dunia nyata memakai `POST /resource/search` atau `POST /query` untuk membaca data yang filternya panjang, terstruktur (nested JSON), atau mengandung PII adalah praktik standar industri.",
    pros: [
      "Tidak dibatasi panjang URL (aman untuk ratusan ID atau filter nested JSON).",
      "Data sensitif (NIK, email, no HP) tidak terekspos di URL, browser history, atau access log Nginx/Cloudflare.",
      "Payload JSON jauh lebih mudah divalidasi dengan schema (Pydantic/Zod) dibanding parsing query string rumit.",
    ],
    cons: [
      "Tidak bisa di-cache otomatis oleh HTTP/CDN cache seperti GET.",
      "URL tidak bisa langsung di-bookmark atau di-share ke rekan kerja tanpa state tambahan.",
      "Secara semantik HTTP tidak dianggap idempotent/safe secara default (perlu dokumentasi jelas).",
    ],
    proTip:
      "Untuk filter sederhana & publik (mis. `?page=2&category=shoes`) tetap pakai GET agar bisa di-cache & di-share. Begitu filter mengandung PII atau struktur nested kompleks, pindah ke `POST .../search`.",
  },
  {
    id: 2,
    domain: "Database",
    level: "Mid",
    title: "Primary Key: Auto-Increment vs UUIDv4 vs UUIDv7",
    scenario:
      "Kamu merancang tabel `orders` bervolume tinggi (jutaan baris/bulan) di PostgreSQL. ID order akan terekspos di URL API publik (`/orders/{id}`), sehingga kamu tidak ingin kompetitor bisa menebak total transaksi harian.",
    question: "Tipe Primary Key mana yang paling tepat dipakai di produksi modern?",
    options: [
      {
        id: "A",
        label: "UUIDv7 (atau ULID) — unik secara global dan berurutan berdasarkan waktu",
        isRecommended: true,
        feedback:
          "Tepat! UUIDv7 mencegah tebakan urutan transaksi sekaligus tetap ramah terhadap B-Tree index karena sifatnya time-ordered.",
      },
      {
        id: "B",
        label: "Auto-increment BIGINT langsung diekspos ke URL publik",
        isRecommended: false,
        feedback:
          "Cepat di B-Tree, tetapi mengekspos jumlah order bisnis dan rentan terhadap serangan IDOR enumeration (`/orders/1001`, `/orders/1002`).",
      },
      {
        id: "C",
        label: "UUIDv4 acak murni sebagai Clustered/Primary Key",
        isRecommended: false,
        feedback:
          "Aman dari tebakan, tetapi sifatnya 100% random menyebabkan B-Tree page split berulang, index bloat, dan penurunan performa INSERT di skala jutaan baris.",
      },
      {
        id: "D",
        label: "String gabungan `email + timestamp` sebagai Primary Key",
        isRecommended: false,
        feedback:
          "Ukuran key terlalu besar (boros di setiap secondary index), mengandung PII, dan rawan berubah jika user ganti email.",
      },
    ],
    bestPractice:
      "Gunakan **UUIDv7** (sudah menjadi RFC 9562 & native di Postgres 18 / library modern) atau pola **dual-ID** (internal `BIGINT` untuk join + public `public_id` UUID/nanoid untuk API).",
    pros: [
      "Tidak bisa ditebak urutan total bisnisnya dari luar (anti-enumeration).",
      "Time-ordered: append ke ujung B-Tree sehingga minim page split dan jauh lebih cepat daripada UUIDv4.",
      "Bisa digenerate di sisi aplikasi/distributed service tanpa koordinasi sequence database.",
    ],
    cons: [
      "Ukuran 16 byte (2x lebih besar dari BIGINT 8 byte), sedikit lebih boros memori index.",
      "Timestamp pembuatan bisa terbaca dari prefix UUIDv7 (bukan masalah untuk mayoritas kasus, kecuali waktu pembuatan sangat rahasia).",
    ],
    proTip:
      "Jika pakai PostgreSQL, simpan UUID memakai tipe native `UUID` (16 byte), JANGAN `VARCHAR(36)` (36+ byte dan jauh lebih lambat dibandingkannya).",
  },
  {
    id: 3,
    domain: "Database",
    level: "Junior",
    title: "Menyimpan Nilai Uang & Harga di Database",
    scenario:
      "Kamu membangun sistem dompet digital & checkout e-commerce yang mendukung perhitungan diskon persentase, pajak, dan saldo pengguna.",
    question: "Tipe data mana yang paling aman untuk menyimpan nominal uang?",
    options: [
      {
        id: "A",
        label: "NUMERIC / DECIMAL (atau BIGINT dalam satuan terkecil seperti sen/rupiah)",
        isRecommended: true,
        feedback:
          "Tepat! Keduanya bebas dari error pembulatan biner IEEE-754 sehingga saldo selalu akurat sampai digit terakhir.",
      },
      {
        id: "B",
        label: "FLOAT atau DOUBLE PRECISION agar ringan dan cepat dihitung",
        isRecommended: false,
        feedback:
          "Berbahaya! `0.1 + 0.2 === 0.30000000000000004` di floating point biner — selisih pembulatan kecil akan merusak rekonsiliasi akuntansi.",
      },
      {
        id: "C",
        label: "VARCHAR / TEXT agar tidak pernah kehilangan presisi",
        isRecommended: false,
        feedback:
          "Menyulitkan agregasi `SUM()`, sorting numerik, dan validasi di level database.",
      },
      {
        id: "D",
        label: "INT 32-bit biasa untuk Rupiah",
        isRecommended: false,
        feedback:
          "INT 32-bit mentok di ~2,14 miliar — untuk Rupiah di aplikasi enterprise/B2B sangat mudah terkena integer overflow!",
      },
    ],
    bestPractice:
      "Selalu gunakan `NUMERIC(19, 4)` (standar GAAP/fintech) atau `BIGINT` dalam satuan minor terkecil (mis. sen untuk USD, atau rupiah bulat untuk IDR) disertai kolom `currency`.",
    pros: [
      "Presisi eksak tanpa floating-point rounding drift.",
      "BIGINT sangat cepat untuk operasi aritmetika dan hemat storage.",
      "NUMERIC mendukung pecahan desimal multi-mata uang (kurs, pajak) secara langsung.",
    ],
    cons: [
      "Jika memakai satuan minor (sen), semua layer aplikasi harus disiplin melakukan konversi saat tampil ke UI.",
      "NUMERIC sedikit lebih lambat dari integer murni untuk komputasi masif (tapi hampir tak terasa di OLTP biasa).",
    ],
    proTip:
      "Di JSON API (JavaScript), kirim nominal besar atau desimal presisi tinggi sebagai string (`\"150000.50\"`) atau integer minor unit agar aman dari batas `Number.MAX_SAFE_INTEGER`.",
  },
  {
    id: 4,
    domain: "Security",
    level: "Mid",
    title: "JWT Stateless vs Server-Side Session (Redis) untuk Auth SaaS",
    scenario:
      "Kamu membangun aplikasi SaaS B2B. Admin perusahaan harus bisa langsung menendang (force logout) karyawan yang resign atau mencabut akses perangkat yang hilang dalam hitungan detik.",
    question: "Strategi session mana yang paling pas dan minim kerumitan tersembunyi?",
    options: [
      {
        id: "A",
        label: "Server-side Session di Redis (atau JWT sangat singkat 5–15 menit + stateful Refresh Token)",
        isRecommended: true,
        feedback:
          "Tepat! Session di Redis memungkinkan instant revocation cukup dengan `DEL session_id`, atau jika memakai JWT, access token harus berumur sangat pendek.",
      },
      {
        id: "B",
        label: "JWT Stateless murni berumur 7 hari disimpan di localStorage",
        isRecommended: false,
        feedback:
          "JWT yang sudah diterbitkan tidak bisa dicabut sebelum 7 hari habis kecuali kamu membuat denylist di server (yang akhirnya membuat sistem jadi stateful juga), dan localStorage rawan XSS.",
      },
      {
        id: "C",
        label: "Simpan password terenkripsi di cookie agar server bisa verifikasi ulang",
        isRecommended: false,
        feedback:
          "Anti-pattern keamanan berat! Jangan pernah menyimpan password (bahkan terenkripsi) di cookie browser.",
      },
      {
        id: "D",
        label: "Gunakan Basic Auth di setiap request dari browser",
        isRecommended: false,
        feedback:
          "Tidak mendukung logout yang bersih, mengirim kredensial di setiap request, dan buruk secara UX maupun keamanan.",
      },
    ],
    bestPractice:
      "Untuk aplikasi web tradisional/SaaS yang butuh kontrol sesi ketat, **HttpOnly Secure Cookie + Redis Session** sering lebih sederhana dan aman daripada JWT stateless panjang. Gunakan JWT terutama untuk autentikasi antar-service atau OAuth dengan expiry sangat pendek (5–15 menit).",
    pros: [
      "Instant revoke / force logout semua perangkat cukup dengan menghapus key di Redis.",
      "Cookie HttpOnly + SameSite=Lax melindungi token dari pencurian lewat JavaScript (XSS).",
      "Payload cookie sangat kecil (hanya session ID acak, bukan seluruh claims user).",
    ],
    cons: [
      "Membutuhkan 1 lookup super cepat (~1ms) ke Redis per request.",
      "Redis session store perlu high availability agar user tidak ter-logout saat restart.",
    ],
    proTip:
      "Jangan pakai JWT hanya karena 'tren microservices'. Tanyakan dulu: apakah kamu benar-benar butuh verifikasi tanpa menyentuh auth store, atau justru butuh tombol 'Logout semua perangkat'?",
  },
  {
    id: 5,
    domain: "API & HTTP",
    level: "Mid",
    title: "Streaming Jawaban AI / Live Notifikasi: Polling vs SSE vs WebSockets",
    scenario:
      "Kamu membangun fitur chat AI asisten di web. User mengirim prompt lewat POST, lalu server perlu mengalirkan teks jawaban token demi token ke browser secara real-time.",
    question: "Protokol komunikasi mana yang paling lazim dan paling efisien untuk case ini?",
    options: [
      {
        id: "A",
        label: "Server-Sent Events (SSE) di atas HTTP biasa",
        isRecommended: true,
        feedback:
          "Tepat! Ini standar industri yang dipakai ChatGPT, Claude, dan Gemini API — satu arah server → client, ringan, dan ramah firewall/proxy.",
      },
      {
        id: "B",
        label: "WebSockets full-duplex untuk setiap chat",
        isRecommended: false,
        feedback:
          "Bisa jalan, tetapi overkill: butuh koneksi stateful khusus, konfigurasi sticky session di load balancer, dan heartbeat manual padahal alirannya hanya satu arah saat streaming.",
      },
      {
        id: "C",
        label: "Short Polling tiap 500ms menanyakan progress jawaban",
        isRecommended: false,
        feedback:
          "Boros bandwidth, membebani server dengan ratusan request kosong, dan teks tampil patah-patah.",
      },
      {
        id: "D",
        label: "Tunggu seluruh jawaban selesai 15 detik baru kirim 1 JSON besar",
        isRecommended: false,
        feedback:
          "UX terasa sangat lambat dan rentan terkena proxy/gateway timeout (504).",
      },
    ],
    bestPractice:
      "Gunakan **SSE** kapan pun aliran real-time bersifat **satu arah (server → client)** seperti AI token streaming, live order status, atau ticker harga. Simpan **WebSockets** untuk komunikasi dua arah berfrekuensi tinggi (chat multi-user, kolaborasi cursor, game).",
    pros: [
      "Berjalan di atas HTTP/1.1 & HTTP/2 standar tanpa upgrade protokol khusus.",
      "Otomatis bekerja mulus lewat Nginx, Cloudflare, corporate firewall, dan serverless edge.",
      "Mendukung auto-reconnect bawaan dan mudah di-auth pakai header/cookie HTTP biasa.",
    ],
    cons: [
      "Hanya satu arah (server ke client); pesan dari client tetap dikirim lewat POST terpisah.",
      "Hanya mendukung teks (UTF-8), bukan binary frame mentah seperti WebSocket.",
    ],
    proTip:
      "Jika memakai Nginx di depan endpoint SSE, pastikan set `proxy_buffering off;` agar token langsung mengalir ke browser, tidak ditahan di buffer proxy!",
  },
  {
    id: 6,
    domain: "Database",
    level: "Mid",
    title: "Pagination di Tabel 5 Juta Baris: Offset vs Cursor",
    scenario:
      "Aplikasi log aktivitas dan feed sosial memiliki 5 juta baris yang terus bertambah setiap detik. User mengeluh halaman ke-500 terasa sangat lambat dan sering muncul item duplikat saat scroll.",
    question: "Pendekatan pagination mana yang seharusnya dipakai?",
    options: [
      {
        id: "A",
        label: "Cursor / Keyset Pagination (`WHERE (created_at, id) < (?, ?) LIMIT 20`)",
        isRecommended: true,
        feedback:
          "Tepat! Index langsung melompat ke posisi cursor dengan waktu O(log n) konstan tanpa memindai baris sebelumnya dan bebas item duplikat.",
      },
      {
        id: "B",
        label: "Offset Pagination (`OFFSET 10000 LIMIT 20`) dengan tambah RAM server",
        isRecommended: false,
        feedback:
          "Database tetap harus membaca dan membuang 10.000 baris pertama di setiap query — semakin dalam halamannya, semakin lambat, plus item bergeser jika ada INSERT baru.",
      },
      {
        id: "C",
        label: "Ambil 10.000 baris sekaligus lalu paginate di frontend",
        isRecommended: false,
        feedback:
          "Menghabiskan memori browser, bandwidth jaringan, dan membuat initial load sangat lambat.",
      },
      {
        id: "D",
        label: "Gunakan `SELECT COUNT(*)` di setiap halaman tanpa index",
        isRecommended: false,
        feedback:
          "`COUNT(*)` pada tabel jutaan baris sangat mahal di PostgreSQL dan tidak menyelesaikan masalah lambatnya `OFFSET`.",
      },
    ],
    bestPractice:
      "Gunakan **Cursor (Keyset) Pagination** untuk infinite scroll, feed, log, dan API publik berskala besar. Gunakan **Offset Pagination** hanya untuk tabel admin kecil yang benar-benar butuh tombol lompat langsung ke 'Halaman 7'.",
    pros: [
      "Performa tetap stabil cepat di halaman ke-1 maupun halaman ke-10.000.",
      "Tidak ada item terlewat atau duplikat saat data baru masuk secara real-time.",
      "Tidak perlu query `COUNT(*)` total baris yang mahal.",
    ],
    cons: [
      "Tidak bisa melompat langsung ke nomor halaman acak (mis. langsung klik halaman 42).",
      "Butuh kolom sort yang unik & deterministik (biasanya kombinasi `created_at` + `id` sebagai tie-breaker).",
    ],
    proTip:
      "Encode cursor sebagai opaque base64 string (mis. `next_cursor=eyJ0cyI6...`) agar kontrak API tetap bersih dan kamu bebas mengubah kolom internal nanti.",
  },
  {
    id: 7,
    domain: "Database",
    level: "Mid",
    title: "Soft Delete (`deleted_at`) vs Hard Delete + Audit Table",
    scenario:
      "User bisa menghapus akun atau produk, lalu mendaftar ulang dengan email/SKU yang sama. Tim juga membutuhkan jejak audit jika suatu hari ada investigasi.",
    question: "Jika memilih Soft Delete (`deleted_at`), jebakan klasik apa yang harus diwaspadai — dan bagaimana best practice-nya?",
    options: [
      {
        id: "A",
        label: "Gunakan Partial Unique Index (`WHERE deleted_at IS NULL`) atau pertimbangkan Hard Delete + Archive/Audit Table terpisah",
        isRecommended: true,
        feedback:
          "Tepat! Tanpa partial unique index, user yang sudah dihapus tidak bisa mendaftar ulang dengan email yang sama, dan data terhapus makin membebani query harian.",
      },
      {
        id: "B",
        label: "Cukup tambah kolom `is_deleted BOOLEAN` tanpa mengubah constraint atau query lain",
        isRecommended: false,
        feedback:
          "Berbahaya! Unique constraint pada `email` akan gagal saat daftar ulang, dan lupa menulis `WHERE is_deleted = false` di satu query saja menyebabkan data terhapus bocor ke UI.",
      },
      {
        id: "C",
        label: "Hapus permanen tanpa log sama sekali agar hemat disk",
        isRecommended: false,
        feedback:
          "Berisiko tinggi saat terjadi bug/kesalahan hapus atau kebutuhan audit finansial/hukum.",
      },
      {
        id: "D",
        label: "Ubah kolom `email` menjadi `deleted_123_email@x.com` saat dihapus",
        isRecommended: false,
        feedback:
          "Hack yang rapuh, merusak format data asli jika perlu restore, dan merepotkan laporan audit.",
      },
    ],
    bestPractice:
      "Soft delete nyaman untuk fitur 'Undo / Recycle Bin' jangka pendek (dengan Partial Unique Index `WHERE deleted_at IS NULL`). Namun untuk sistem berskala besar atau kepatuhan GDPR, **Hard Delete dari tabel aktif + simpan salinan ke tabel `archive` / `audit_logs`** sering jauh lebih bersih.",
    pros: [
      "Tabel operasional tetap ramping, cepat, dan bebas dari lupa filter `WHERE deleted_at IS NULL`.",
      "Unique constraint normal tetap bekerja mulus saat email/SKU dipakai ulang.",
      "Histori audit tetap utuh terpisah dengan kebijakan retention sendiri.",
    ],
    cons: [
      "Restore data dari tabel archive sedikit lebih banyak langkah dibanding sekadar set `deleted_at = NULL`.",
      "Relasi foreign key perlu dirancang hati-hati (snapshot data penting seperti nama/harga pada order lama).",
    ],
    proTip:
      "Di PostgreSQL, `CREATE UNIQUE INDEX uniq_active_email ON users(email) WHERE deleted_at IS NULL;` langsung menyelesaikan masalah daftar ulang pada soft delete!",
  },
  {
    id: 8,
    domain: "Concurrency",
    level: "Senior",
    title: "Flash Sale Stok Terbatas: Pessimistic Lock vs Optimistic Lock",
    scenario:
      "Ada 50 unit konsol game edisi terbatas yang diperebutkan 5.000 user di detik yang sama (kontensi sangat tinggi pada 1 baris produk).",
    question: "Strategi concurrency mana yang paling tepat di database untuk mencegah overselling sekaligus menjaga server tidak kolaps?",
    options: [
      {
        id: "A",
        label: "Atomic conditional UPDATE (`UPDATE products SET stock = stock - 1 WHERE id = $1 AND stock > 0`) atau antrean/Redis Lua sebelum DB",
        isRecommended: true,
        feedback:
          "Tepat! Atomic update menjamin zero overselling dalam 1 round-trip tanpa menahan lock lama, dan untuk flash sale ekstrem biasanya dipasangi gate di Redis Lua.",
      },
      {
        id: "B",
        label: "Optimistic Locking (`version`) dengan retry loop di aplikasi",
        isRecommended: false,
        feedback:
          "Pada kontensi tinggi (5.000 orang berebut 1 baris), 99% transaksi akan gagal version mismatch dan retry terus-menerus hingga CPU/DB kolaps.",
      },
      {
        id: "C",
        label: "Baca `stock` di aplikasi, cek `if stock > 0`, lalu `UPDATE` tanpa transaksi",
        isRecommended: false,
        feedback:
          "Race condition klasik (TOCTOU)! Stok pasti minus dan terjadi overselling parah.",
      },
      {
        id: "D",
        label: "Tahan `SELECT ... FOR UPDATE` sambil menunggu user selesai bayar di payment gateway",
        isRecommended: false,
        feedback:
          "Bencana! Jangan pernah menahan database lock selama menunggu network call eksternal atau input manusia — connection pool langsung habis.",
      },
    ],
    bestPractice:
      "**Optimistic Locking** unggul saat konflik jarang (mis. edit dokumen/profil). **Atomic Conditional Update / Pessimistic Lock singkat** unggul saat konflik tinggi (saldo, stok). Untuk flash sale ekstrem, kurangi kuota dulu secara atomik di Redis Lua lalu proses order asynchronous via queue.",
    pros: [
      "Atomic conditional UPDATE bebas race condition tanpa perlu retry storm.",
      "Lock baris hanya ditahan dalam hitungan mikrodetik selama 1 statement UPDATE.",
      "Jelas langsung mengembalikan `rows_affected = 0` jika stok habis.",
    ],
    cons: [
      "Pada traffic puluhan ribu RPS ke 1 baris DB yang sama, row lock Postgres tetap bisa menjadi bottleneck — butuh Redis/queue di depan.",
    ],
    proTip:
      "Aturan emas transaksi DB: jangan pernah melakukan panggilan HTTP eksternal (payment gateway, email, webhook) di dalam blok `BEGIN ... COMMIT`!",
  },
  {
    id: 9,
    domain: "Architecture",
    level: "Mid",
    title: "Checkout Mengirim Email, Invoice PDF & Notifikasi: Sync vs Async Queue",
    scenario:
      "Endpoint `POST /checkout` saat ini memproses pembayaran, membuat PDF invoice (2 detik), dan mengirim email SMTP (1,5 detik) secara sinkron sebelum mengembalikan response ke user.",
    question: "Bagaimana arsitektur yang lazim dipakai agar checkout cepat dan tahan gangguan?",
    options: [
      {
        id: "A",
        label: "Proses transaksi inti secara sinkron, lalu lempar pembuatan PDF & email ke Background Job / Queue (via Outbox)",
        isRecommended: true,
        feedback:
          "Tepat! User langsung menerima konfirmasi sukses <300ms, dan jika server SMTP sedang down, job otomatis retry tanpa membatalkan order.",
      },
      {
        id: "B",
        label: "Biarkan sinkron tapi naikkan HTTP timeout ke 60 detik",
        isRecommended: false,
        feedback:
          "User mengira aplikasi hang lalu klik tombol 'Bayar' berkali-kali, dan jika SMTP error seluruh checkout ikut gagal 500!",
      },
      {
        id: "C",
        label: "Jalankan `sendEmail()` sebagai background thread in-memory tanpa queue (fire-and-forget)",
        isRecommended: false,
        feedback:
          "Jika pod/server restart saat deploy, email dan invoice yang sedang di memori langsung hilang selamanya tanpa retry.",
      },
      {
        id: "D",
        label: "Minta frontend memanggil endpoint `/send-email` setelah checkout sukses",
        isRecommended: false,
        feedback:
          "Tidak andal (user bisa menutup browser tepat setelah bayar) dan membuka celah penyalahgunaan endpoint email.",
      },
    ],
    bestPractice:
      "Pisahkan **Critical Path** (validasi, stok, record order) dari **Side Effects** (email, PDF, push notif, sync analytics). Eksekusi side effects secara asynchronous lewat persistent queue (BullMQ, Celery, RabbitMQ, SQS, Kafka).",
    pros: [
      "Response time checkout turun drastis (detik → ratusan milidetik).",
      "Kegagalan provider email/PDF tidak menggagalkan transaksi pembayaran.",
      "Worker bisa di-scale independen dan punya retry + Dead Letter Queue.",
    ],
    cons: [
      "Menambah komponen infrastruktur (broker/queue + worker) dan perlu monitoring queue lag.",
      "Hasil side effect bersifat eventual (email tiba beberapa detik kemudian).",
    ],
    proTip:
      "Pastikan worker email bersifat idempotent (catat `invoice_sent_at` atau dedup key) agar retry tidak mengirim 3 email invoice kembar ke pelanggan.",
  },
  {
    id: 10,
    domain: "Data & Infra",
    level: "Junior",
    title: "Upload Gambar & File User: Simpan di Database vs Object Storage (S3/R2)",
    scenario:
      "User bisa mengunggah foto profil dan lampiran PDF hingga 10MB per file. Saat ini ada usulan menyimpannya langsung di kolom `BYTEA` / Base64 di PostgreSQL agar praktis.",
    question: "Pendekatan mana yang paling lazim dan skalabel?",
    options: [
      {
        id: "A",
        label: "Simpan file di Object Storage (S3 / Cloudflare R2 / GCS) via Presigned URL, dan simpan URL/metadata-nya saja di Database",
        isRecommended: true,
        feedback:
          "Tepat! Storage jauh lebih murah, bisa langsung dilayani lewat CDN, dan database tetap ramping serta cepat di-backup.",
      },
      {
        id: "B",
        label: "Simpan Base64 file langsung di kolom TEXT database agar transaksi atomik",
        isRecommended: false,
        feedback:
          "Base64 membengkakkan ukuran 33%, membuat ukuran backup DB meledak, menyedot RAM buffer pool, dan membebani server backend setiap kali gambar dimuat.",
      },
      {
        id: "C",
        label: "Simpan file di folder lokal `/uploads` pada container Docker aplikasi",
        isRecommended: false,
        feedback:
          "Container bersifat ephemeral — begitu container di-redeploy atau di-scale ke 3 instance, file hilang atau tidak bisa diakses instance lain!",
      },
      {
        id: "D",
        label: "Commit file upload user langsung ke repository Git",
        isRecommended: false,
        feedback:
          "Sangat tidak tepat — Git bukan storage runtime dan tidak boleh dimodifikasi oleh upload user.",
      },
    ],
    bestPractice:
      "Gunakan **Presigned Upload URL** agar browser mengunggah file langsung ke S3/R2 tanpa melewati RAM server backend-mu, lalu sajikan file publik lewat CDN.",
    pros: [
      "Biaya storage object 10x lebih murah dibanding SSD database.",
      "File langsung terdistribusi global via CDN dengan latency rendah.",
      "Backup & migrasi database tetap cepat karena ukuran DB kecil.",
    ],
    cons: [
      "Perlu mekanisme pembersihan file yatim (orphan cleanup) jika upload berhasil tapi submit form dibatalkan.",
      "File privat butuh presigned download URL berumur pendek agar tetap aman.",
    ],
    proTip:
      "Selalu validasi ukuran maksimal dan MIME type/magic bytes file — jangan hanya percaya ekstensi nama file `.jpg` dari user!",
  },
  {
    id: 11,
    domain: "Database",
    level: "Mid",
    title: "Kapan Pakai Kolom `JSONB` di PostgreSQL vs Tabel Relasional Normal?",
    scenario:
      "Kamu membangun katalog e-commerce dengan 50 kategori produk berbeda (laptop punya RAM & CPU, baju punya ukuran & bahan, buku punya ISBN & penulis). Namun harga, stok, dan diskon harus sering difilter/di-join.",
    question: "Desain skema mana yang paling seimbang dan lazim di produksi?",
    options: [
      {
        id: "A",
        label: "Hybrid: kolom relasional normal untuk atribut inti (`price`, `stock`, `category_id`) + kolom `JSONB` untuk spesifikasi dinamis per kategori",
        isRecommended: true,
        feedback:
          "Tepat! Kamu dapat kekuatan tipe data ketat & foreign key untuk atribut inti, sekaligus fleksibilitas tanpa ratusan kolom nullable untuk atribut spesifik kategori.",
      },
      {
        id: "B",
        label: "Masukkan seluruh data produk termasuk `price`, `stock`, dan `order_items` ke satu kolom JSONB saja",
        isRecommended: false,
        feedback:
          "Kehilangan foreign key, constraint ketat, dan memperlambat query laporan/agregasi inti.",
      },
      {
        id: "C",
        label: "Buat 200 kolom nullable di tabel `products` untuk semua atribut kategori",
        isRecommended: false,
        feedback:
          "Skema menjadi sangat kotor dan setiap ada kategori baru harus menjalankan DDL migration tabel besar.",
      },
      {
        id: "D",
        label: "Buat tabel EAV (Entity-Attribute-Value) untuk semua kolom termasuk harga",
        isRecommended: false,
        feedback:
          "EAV terkenal sulit di-query, butuh banyak self-join, dan kehilangan type safety di level kolom.",
      },
    ],
    bestPractice:
      "Gunakan **Relational Columns** untuk data yang punya relasi (FK), sering diagregasi, atau wajib tervalidasi ketat. Gunakan **JSONB** (+ GIN index jika perlu) untuk metadata fleksibel, konfigurasi user, atau atribut varian yang berbeda-beda per entitas.",
    pros: [
      "Tidak perlu DDL migration setiap kali kategori baru menambah atribut spesifikasi.",
      "Integritas data inti (harga, stok, relasi kategori) tetap dijaga ketat oleh SQL.",
      "PostgreSQL mendukung indexing langsung ke dalam key JSONB dengan GIN index.",
    ],
    cons: [
      "Validasi struktur di dalam JSONB harus dijaga di layer aplikasi (Zod/Pydantic) atau CHECK constraint.",
      "Update sebagian kecil field di dalam JSONB berukuran besar tetap menulis ulang seluruh nilai JSONB baris tersebut.",
    ],
    proTip:
      "Jika sebuah key di dalam JSONB ternyata mulai sering dipakai di `JOIN`, `GROUP BY`, atau `ORDER BY` di banyak query, itu tanda ia sudah waktunya dipromosikan menjadi kolom relasional biasa.",
  },
  {
    id: 12,
    domain: "API & HTTP",
    level: "Junior",
    title: "Menyimpan Timezone di Backend & Database",
    scenario:
      "Aplikasi scheduling meeting dipakai oleh pengguna di Jakarta (WIB), Bali (WITA), dan Tokyo (JST). Awalnya server menyimpan waktu lokal string `'2026-12-21 10:00:00'` tanpa zona waktu.",
    question: "Praktik penyimpanan waktu mana yang paling lazim dan bebas bug DST/lintas zona?",
    options: [
      {
        id: "A",
        label: "Simpan timestamp kejadian dalam UTC (`TIMESTAMPTZ` / ISO-8601 `Z`), dan konversi ke timezone lokal di sisi tampilan (UI)",
        isRecommended: true,
        feedback:
          "Tepat! Untuk momen waktu pasti (created_at, transaksi, meeting berlangsung), UTC adalah single source of truth; khusus jadwal berulang masa depan simpan juga IANA timezone-nya (mis. `Asia/Jakarta`).",
      },
      {
        id: "B",
        label: "Simpan waktu sesuai timezone server lokal (WIB) agar enak dibaca di database",
        isRecommended: false,
        feedback:
          "Begitu server pindah region cloud (biasanya default UTC) atau ekspansi ke negara lain, seluruh data waktu langsung kacau dan bergeser 7 jam.",
      },
      {
        id: "C",
        label: "Simpan offset angka seperti `+07:00` saja untuk jadwal alarm masa depan",
        isRecommended: false,
        feedback:
          "Untuk negara dengan Daylight Saving Time (DST), offset angka bisa berubah di musim panas/dingin — gunakan nama IANA seperti `America/New_York`.",
      },
      {
        id: "D",
        label: "Percayakan jam sistem (client clock) dari browser user sebagai `created_at`",
        isRecommended: false,
        feedback:
          "Jam HP/laptop user bisa meleset atau sengaja dimanipulasi — selalu generate timestamp server-side dalam UTC.",
      },
    ],
    bestPractice:
      "Aturan universal: **UTC di backend, API (ISO-8601), dan database (`TIMESTAMPTZ`)**; konversi ke zona waktu user hanya di presentation layer. Pengecualian penting: untuk *future recurring events* (mis. 'setiap jam 09:00 waktu lokal'), simpan waktu dinding lokal + IANA timezone (`Asia/Jakarta`).",
    pros: [
      "Perbandingan, sorting, dan perhitungan durasi antar-region selalu akurat.",
      "Tidak pernah terdampak perpindahan server atau aturan Daylight Saving Time.",
    ],
    cons: [
      "Developer harus terbiasa membaca log/DB dalam UTC (atau memakai formatter di tool DB).",
    ],
    proTip:
      "Di PostgreSQL, selalu pakai `TIMESTAMPTZ` (timestamp with time zone), bukan `TIMESTAMP` biasa — Postgres menyimpannya dalam UTC secara internal dan mencegah ambiguitas.",
  },
  {
    id: 13,
    domain: "Architecture",
    level: "Mid",
    title: "Tim Kecil 6 Engineer: Monolith Modular vs Microservices",
    scenario:
      "Startup beranggotakan 6 software engineer sedang membangun produk fintech baru yang requirement bisnisnya masih sering berubah setiap 2 minggu.",
    question: "Arsitektur mana yang paling bijak dipilih di fase ini?",
    options: [
      {
        id: "A",
        label: "Modular Monolith dengan batas modul & domain yang rapi, satu database, satu pipeline deploy",
        isRecommended: true,
        feedback:
          "Tepat! Kecepatan iterasi maksimal, transaksi ACID sederhana, debugging gampang — dan modul yang rapi tetap mudah diekstrak jadi microservice nanti jika skala benar-benar menuntut.",
      },
      {
        id: "B",
        label: "Langsung pecah jadi 12 Microservices + Kubernetes + Kafka sejak hari pertama",
        isRecommended: false,
        feedback:
          "Over-engineering klasik! Tim 6 orang akan habis waktunya mengurus distributed tracing, kontrak API, dan deployment alih-alih membangun fitur untuk pengguna.",
      },
      {
        id: "C",
        label: "Big Ball of Mud Monolith tanpa pemisahan folder/modul supaya super cepat",
        isRecommended: false,
        feedback:
          "Cepat di bulan pertama, tapi di bulan ke-6 setiap perubahan kecil memicu bug berantai karena semua tabel dan logic saling terikat erat.",
      },
      {
        id: "D",
        label: "Microservices yang semuanya mengakses 1 tabel database yang sama secara langsung",
        isRecommended: false,
        feedback:
          "Ini anti-pattern 'Distributed Monolith' — mendapat semua kerumitan jaringan microservices tanpa kebebasan deploy independen.",
      },
    ],
    bestPractice:
      "**Monolith First (Modular Monolith)** adalah konsensus para arsitek senior (Martin Fowler, Shopify, Segment). Pecah menjadi microservice ketika ada pendorong nyata: kebutuhan scaling independen yang ekstrem, batas tim organisasi (Conway's Law), atau isolasi keamanan/runtime.",
    pros: [
      "Refactor lintas domain cukup pakai IDE & compiler, bukan koordinasi versi API lintas repo.",
      "Latency antar-modul adalah pemanggilan fungsi in-memory (nanodetik), bukan network call.",
      "Biaya infrastruktur dan beban operasional DevOps sangat rendah.",
    ],
    cons: [
      "Membutuhkan disiplin code review/linter agar batas antar-modul tidak ditembus sembarangan.",
      "Semua modul berbagi satu siklus deployment (selama CI/CD cepat, ini biasanya justru kelebihan).",
    ],
    proTip:
      "Jika kamu tidak bisa membuat Modular Monolith yang rapi dengan batas modul jelas, memecahnya menjadi Microservices hanya akan memindahkan kekacauan itu ke atas jaringan!",
  },
  {
    id: 14,
    domain: "Concurrency",
    level: "Mid",
    title: "Fetch 200 URL Eksternal: `Promise.all` vs Bounded Concurrency",
    scenario:
      "Backend Node.js/TypeScript-mu harus mengambil data dari 200 endpoint eksternal dalam satu batch job. Beberapa URL kadang timeout atau mengembalikan 429 Too Many Requests.",
    question: "Pola eksekusi mana yang paling aman dan lazim di produksi?",
    options: [
      {
        id: "A",
        label: "Bounded Concurrency (mis. worker pool / `p-limit(10)`) + error handling per item + timeout",
        isRecommended: true,
        feedback:
          "Tepat! Menjaga kecepatan tetap tinggi (10 paralel) tanpa membanjiri API target (429), tanpa kehabisan socket, dan 1 URL gagal tidak membatalkan 199 URL lainnya.",
      },
      {
        id: "B",
        label: "`await Promise.all(urls.map(fetch))` untuk 200 URL sekaligus",
        isRecommended: false,
        feedback:
          "Dua masalah sekaligus: langsung memicu rate limit 429 / kehabisan koneksi, DAN sifat fail-fast `Promise.all` membuat 1 URL error langsung menggagalkan seluruh 200 hasil!",
      },
      {
        id: "C",
        label: "Loop `for ... of` dengan `await fetch()` satu per satu secara sekuensial",
        isRecommended: false,
        feedback:
          "Aman dari 429, tapi jika tiap request 500ms maka 200 URL memakan waktu 100 detik (sangat lambat).",
      },
      {
        id: "D",
        label: "Panggil `fetch()` di dalam `forEach` tanpa `await`",
        isRecommended: false,
        feedback:
          "Bug klasik JS! `forEach` tidak menunggu Promise, sehingga fungsi selesai sebelum request rampung dan error menjadi unhandled rejection.",
      },
    ],
    bestPractice:
      "Jangan pernah melakukan unbounded concurrency (`Promise.all` pada array berukuran dinamis/besar). Selalu batasi konkurensi (mis. 5–20 worker paralel), gunakan `Promise.allSettled` atau try/catch per task agar kegagalan parsial terisolasi, dan pasang `AbortSignal.timeout()`.",
    pros: [
      "Throughput tinggi namun tetap sopan terhadap rate limit downstream.",
      "Pemakaian memori dan jumlah socket terbuka selalu terprediksi.",
      "Satu item gagal dicatat terpisah tanpa membuang 199 item yang sukses.",
    ],
    cons: [
      "Sedikit lebih banyak kode dibanding satu baris `Promise.all` (cukup helper 10 baris atau `p-limit`).",
    ],
    proTip:
      "Di Python `asyncio`, pola yang persis sama dilakukan menggunakan `asyncio.Semaphore(10)` bersama `asyncio.gather(..., return_exceptions=True)`.",
  },
  {
    id: 15,
    domain: "Security",
    level: "Mid",
    title: "Rate Limiting di Balik NAT Kantor / Kampus: Per IP vs Per User/API Key",
    scenario:
      "API aplikasimu memasang rate limit 60 req/menit per IP address. Tiba-tiba 500 karyawan dari satu gedung perusahaan klien semuanya terkena 429 Too Many Requests bersamaan.",
    question: "Mengapa itu terjadi dan strategi rate limiting apa yang lebih tepat?",
    options: [
      {
        id: "A",
        label: "Gunakan Rate Limit berbasis `user_id` / `api_key` untuk endpoint terautentikasi, dan IP-based (dengan ambang lebih longgar) khusus endpoint publik/login",
        isRecommended: true,
        feedback:
          "Tepat! Ratusan user di kantor/kampus/provider seluler berbagi 1 IP publik (NAT/CGNAT), sehingga limit per-IP memblokir semua user sah sekaligus.",
      },
      {
        id: "B",
        label: "Matikan seluruh rate limiting agar klien tidak pernah kena 429",
        isRecommended: false,
        feedback:
          "Membuat server rentan terhadap scraping, brute-force, dan DDoS.",
      },
      {
        id: "C",
        label: "Percayai header `X-Forwarded-For` mentah dari client untuk identifikasi IP",
        isRecommended: false,
        feedback:
          "Penyerang bisa dengan mudah memalsukan header `X-Forwarded-For` acak di setiap request untuk melewati rate limiter jika proxy tidak dikonfigurasi ketat!",
      },
      {
        id: "D",
        label: "Gunakan `User-Agent` browser sebagai key rate limiter",
        isRecommended: false,
        feedback:
          "Header `User-Agent` sangat mudah diubah dan dipakai bersama jutaan pengguna Chrome/Safari.",
      },
    ],
    bestPractice:
      "Terapkan **multi-tier rate limiting**: identitas autentikasi (`user_id` / `tenant_id` / `api_key`) untuk trafik login, dan IP (yang diekstrak aman dari trusted proxy paling kanan) untuk endpoint publik seperti `/login` dan `/register`.",
    pros: [
      "Adil bagi pengguna di balik NAT kantor, Wi-Fi publik, atau CGNAT operator seluler.",
      "Memungkinkan tier limit berbeda per paket langganan (Free vs Pro vs Enterprise).",
    ],
    cons: [
      "Endpoint sebelum login tetap harus memakai kombinasi IP + email/account lockout agar aman dari credential stuffing.",
    ],
    proTip:
      "Selalu kembalikan header standar `Retry-After` dan `RateLimit-Remaining` pada respons 429 agar client yang baik tahu kapan harus mencoba lagi.",
  },
  {
    id: 16,
    domain: "Architecture",
    level: "Senior",
    title: "Caching Data Finansial (Saldo Rekening): Cache-Aside vs Direct DB",
    scenario:
      "Tim ingin mempercepat halaman dompet digital dengan menaruh saldo rekening user di Redis Cache dengan TTL 5 menit.",
    question: "Apakah caching saldo dengan TTL 5 menit tepat, dan apa pendekatannya yang lebih aman?",
    options: [
      {
        id: "A",
        label: "Jangan cache saldo untuk keputusan transaksi (selalu baca langsung dari DB primary); jika butuh tampilan cepat, gunakan invalidasi eksplisit & jangan pakai cache untuk validasi transfer",
        isRecommended: true,
        feedback:
          "Tepat! Saldo usang 5 menit menimbulkan kepanikan user ('uangku kok belum masuk?') dan fatal jika dipakai mengecek kecukupan saldo saat transfer.",
      },
      {
        id: "B",
        label: "Cache saldo di Redis dengan TTL 5 menit dan gunakan untuk mengecek apakah saldo cukup saat transfer",
        isRecommended: false,
        feedback:
          "Sangat berbahaya! Membuka celah double-spending karena data cache tidak sinkron secara transaksional dengan ledger database.",
      },
      {
        id: "C",
        label: "Simpan saldo utama hanya di Redis tanpa database relasional",
        isRecommended: false,
        feedback:
          "Redis bukan sistem akuntansi ACID; crash sebelum persistence flush bisa menghilangkan uang user.",
      },
      {
        id: "D",
        label: "Cache saldo di `localStorage` browser selama 1 hari",
        isRecommended: false,
        feedback:
          "Data di browser bisa basi dan mudah dimodifikasi oleh pengguna.",
      },
    ],
    bestPractice:
      "Tidak semua data pantas di-cache! **Data berkebutuhan konsistensi kuat** (saldo, stok akhir, status pembayaran) sebaiknya langsung dibaca dari primary DB dengan query ber-index yang cepat (<5ms). Fokuskan cache pada data **read-heavy & toleran sedikit basi** (katalog produk, profil, konfigurasi).",
    pros: [
      "Menghilangkan seluruh kelas bug cache invalidation pada data finansial.",
      "Single point query berdasarkan primary key (`WHERE account_id = $1`) di Postgres sudah sangat cepat tanpa Redis.",
    ],
    cons: [
      "Beban read langsung ke primary DB (tetapi mudah diatasi dengan index tepat, connection pooling, dan read-only query ringan).",
    ],
    proTip:
      "Sebelum menambah Redis, selalu jalankan `EXPLAIN ANALYZE` dulu — sering kali menambahkan 1 index yang tepat menyelesaikan masalah latency tanpa menambah kompleksitas cache invalidation.",
  },
  {
    id: 17,
    domain: "Concurrency",
    level: "Mid",
    title: "Downstream 503: Retry Langsung vs Exponential Backoff + Full Jitter",
    scenario:
      "Payment gateway mengalami gangguan singkat 10 detik dan mengembalikan 503. Ribuan worker backend-mu mencoba retry setiap 2 detik secara serentak.",
    question: "Bagaimana pola retry yang lazim dan aman agar tidak memperparah outage (retry storm)?",
    options: [
      {
        id: "A",
        label: "Exponential Backoff + Full Jitter + batas retry maksimal (mis. 3x) + hanya untuk error transient & operasi idempotent",
        isRecommended: true,
        feedback:
          "Tepat! Jitter mengacak waktu tunggu sehingga ribuan worker tidak menghantam server secara serentak di detik yang sama.",
      },
      {
        id: "B",
        label: "Retry instan di dalam `while` loop sampai sukses",
        isRecommended: false,
        feedback:
          "Langsung menciptakan DDoS mandiri (Retry Storm) yang mencegah service downstream pulih.",
      },
      {
        id: "C",
        label: "Retry semua status error termasuk 400 Bad Request dan 401 Unauthorized",
        isRecommended: false,
        feedback:
          "Sia-sia dan boros resource — error 4xx (kecuali 429/408) tidak akan berubah menjadi sukses walau diulang 10 kali.",
      },
      {
        id: "D",
        label: "Exponential Backoff tanpa jitter (`2s, 4s, 8s`) untuk semua worker",
        isRecommended: false,
        feedback:
          "Lebih baik dari fixed interval, tetapi ribuan request yang gagal bersamaan akan tetap menabrak serentak di detik ke-2, ke-4, dan ke-8 (synchronized thundering herd).",
      },
    ],
    bestPractice:
      "Gunakan **Exponential Backoff + Full Jitter** (`sleep = random(0, min(cap, base * 2^attempt))`), batasi jumlah percobaan (2–4x), dan pastikan hanya me-retry error transient (`502/503/504/429/network timeout`) pada request yang **idempotent**.",
    pros: [
      "Menyebar beban pemulihan secara merata sehingga downstream sempat bernapas.",
      "Mencegah amplifikasi beban berantai di arsitektur microservices berlapis.",
    ],
    cons: [
      "Total waktu tunggu request bisa lebih lama jika retry dilakukan sinkron — cocokkan dengan deadline/timeout caller.",
    ],
    proTip:
      "Jika kamu punya rantai Service A → Service B → Service C, hindari menumpuk retry di semua layer (3 × 3 × 3 = 27x amplifikasi!). Lakukan retry di 1 layer paling dekat dengan caller atau gunakan retry budget.",
  },
  {
    id: 18,
    domain: "Database",
    level: "Junior",
    title: "Import 50.000 Baris CSV: Loop INSERT vs Batch INSERT / COPY",
    scenario:
      "Fitur import produk memungkinkan merchant mengunggah CSV berisi 50.000 baris. Kode saat ini melakukan `await db.query('INSERT ...')` di dalam loop `for` 50.000 kali dan butuh 4 menit.",
    question: "Optimasi mana yang paling lazim dan efektif?",
    options: [
      {
        id: "A",
        label: "Chunked Multi-Row Batch INSERT (mis. 500–1.000 baris per query) atau PostgreSQL `COPY` di dalam transaksi per batch",
        isRecommended: true,
        feedback:
          "Tepat! Memangkas 50.000 network round-trip menjadi hanya 50–100 query (atau 1 stream `COPY`), biasanya mempercepat proses dari 4 menit menjadi <2 detik!",
      },
      {
        id: "B",
        label: "Jalankan 50.000 query `INSERT` secara paralel dengan `Promise.all`",
        isRecommended: false,
        feedback:
          "Langsung menghabiskan connection pool, RAM aplikasi, dan membuat database timeout.",
      },
      {
        id: "C",
        label: "Matikan semua index dan primary key di tabel produksi secara permanen",
        isRecommended: false,
        feedback:
          "Menghancurkan performa query baca aplikasi dan integritas data.",
      },
      {
        id: "D",
        label: "Upgrade CPU server aplikasi Node.js/Python ke 32 core",
        isRecommended: false,
        feedback:
          "Bottleneck-nya bukan CPU aplikasi, melainkan 50.000 network round-trip & commit overhead ke database.",
      },
    ],
    bestPractice:
      "Gunakan **Batch Insert (chunk 500–2.000 baris)** dengan `ON CONFLICT DO UPDATE` (upsert) jika perlu idempotency, atau **`COPY`** untuk bulk load tercepat di PostgreSQL — dan jalankan di background worker jika file besar.",
    pros: [
      "Percepatan 50x–200x dengan mengurangi network round-trip & WAL flush per baris.",
      "Ukuran chunk terkendali sehingga tidak melebihi batas parameter query (mis. 65.535 parameter di Postgres).",
    ],
    cons: [
      "Jika 1 baris invalid di dalam 1 batch, seluruh batch gagal — perlu validasi data dulu di memori sebelum insert.",
    ],
    proTip:
      "Jangan masukkan seluruh 50.000 baris dalam 1 single `INSERT` raksasa karena bisa menabrak batas parameter driver DB dan menahan lock terlalu lama. Chunk 500–1.000 baris adalah sweet spot terbaik.",
  },
  {
    id: 19,
    domain: "API & HTTP",
    level: "Junior",
    title: "Format Error API: HTTP 200 `{ ok: false }` vs HTTP 4xx/5xx Standar",
    scenario:
      "Tim backend berdiskusi apakah semua error REST API sebaiknya tetap dikembalikan dengan HTTP `200 OK` berisi `{ success: false, error: '...' }` atau memakai HTTP status code `400/401/404/422/500`.",
    question: "Pendekatan mana yang paling lazim dan memudahkan ekosistem tools (monitoring, proxy, client)?",
    options: [
      {
        id: "A",
        label: "Gunakan HTTP status code semantik (4xx untuk client error, 5xx untuk server error) + body error terstruktur (mis. RFC 9457 / `{ code, message, details }`)",
        isRecommended: true,
        feedback:
          "Tepat! Monitoring (Datadog/Grafana), API Gateway, CDN cache, dan HTTP client langsung otomatis membedakan sukses vs client error vs server outage.",
      },
      {
        id: "B",
        label: "Selalu kembalikan HTTP 200 OK untuk semua error agar frontend tidak masuk blok `catch`",
        isRecommended: false,
        feedback:
          "Anti-pattern REST! Dashboard monitoring mengira API 100% sehat (error rate 0%), CDN bisa tidak sengaja meng-cache respons error, dan alat standar tidak bisa membedakan bug server dari input salah.",
      },
      {
        id: "C",
        label: "Kembalikan HTTP 500 Internal Server Error beserta stack trace lengkap untuk validasi form kosong",
        isRecommended: false,
        feedback:
          "Validasi input salah adalah 400/422 (kesalahan client), bukan 500 (alert palsu membangunkan on-call!), dan stack trace membocorkan detail internal ke penyerang.",
      },
      {
        id: "D",
        label: "Kembalikan hanya HTTP status code tanpa body JSON penjelasan",
        isRecommended: false,
        feedback:
          "Frontend kesulitan menampilkan pesan error spesifik per field kepada pengguna.",
      },
    ],
    bestPractice:
      "Gunakan **status code HTTP yang akurat** (`400/422` validasi, `401` belum login, `403` tidak berizin, `404` tidak ada, `409` konflik, `429` rate limit, `500/503` server error) dipadukan dengan **machine-readable `error.code`** (seperti `INSUFFICIENT_BALANCE`) di body JSON.",
    pros: [
      "Alerting & SLI error rate (5xx) bekerja out-of-the-box di Prometheus, CloudWatch, atau Datadog.",
      "Proxy/CDN tidak akan keliru meng-cache respons error.",
      "Frontend bisa bereaksi konsisten terhadap `error.code` tanpa bergantung pada string pesan teks.",
    ],
    cons: [
      "Tim perlu menyepakati kontrak error JSON yang seragam di semua endpoint sejak awal.",
    ],
    proTip:
      "Bedakan tegas antara `4xx` (kesalahan pemanggil — jangan bangunkan on-call!) dan `5xx` (kesalahan server kita — picu alert monitoring!).",
  },
  {
    id: 20,
    domain: "Data & Infra",
    level: "Mid",
    title: "Dashboard Finance Lambat: Query Langsung Primary DB vs Read Replica / OLAP",
    scenario:
      "Tim finance menjalankan query laporan bulanan dengan 6 kali `JOIN` dan agregasi 20 juta baris langsung ke PostgreSQL Primary, menyebabkan checkout pengguna melambat drastis setiap awal bulan.",
    question: "Solusi mana yang paling tepat untuk memisahkan beban analitik dari produksi?",
    options: [
      {
        id: "A",
        label: "Arahkan query analitik ke Read Replica (jangka pendek) atau alirkan ke Data Warehouse/OLAP via CDC/ELT (jangka panjang)",
        isRecommended: true,
        feedback:
          "Tepat! Mengisolasi beban analitik berat melindungi aplikasi pengguna (OLTP) sekaligus memberi performa query agregasi jauh lebih cepat di OLAP.",
      },
      {
        id: "B",
        label: "Tambahkan 15 index baru di tabel transaksi primary khusus untuk semua filter laporan finance",
        isRecommended: false,
        feedback:
          "Terlalu banyak index memperlambat setiap `INSERT`/`UPDATE` transaksi checkout dan memboroskan storage/RAM primary DB.",
      },
      {
        id: "C",
        label: "Minta tim finance hanya boleh membuka dashboard di jam 3 pagi",
        isRecommended: false,
        feedback:
          "Hanya menunda masalah; begitu ada kebutuhan laporan mendadak siang hari, produksi tetap terganggu.",
      },
      {
        id: "D",
        label: "Matikan transaksi ACID di PostgreSQL agar query laporan lebih cepat",
        isRecommended: false,
        feedback:
          "Mengorbankan konsistensi data keuangan adalah risiko fatal.",
      },
    ],
    bestPractice:
      "Langkah pragmatis bertahap: (1) arahkan BI/reporting ke **Read Replica** dengan `statement_timeout` ketat, lalu (2) saat data makin besar & lintas banyak sumber, bangun pipeline **CDC/ELT ke OLAP Warehouse** (BigQuery, ClickHouse, Snowflake) atau pre-aggregated summary table.",
    pros: [
      "Traffic checkout pengguna (OLTP) 100% terlindungi dari query analitik berat.",
      "Database OLAP columnar memindai 20 juta baris dalam hitungan detik, bukan menit.",
    ],
    cons: [
      "Data di replica/warehouse memiliki sedikit replication lag (detik hingga menit), yang biasanya sangat dapat diterima untuk laporan finance.",
    ],
    proTip:
      "Selalu pisahkan kredensial user DB khusus reporting (`readonly_analytics`) dengan batas `statement_timeout = '30s'` agar satu query lupa `WHERE` tidak menghabiskan CPU replica.",
  },
  {
    id: 21,
    domain: "FDE & Deploy",
    level: "Mid",
    title: "Memastikan Perubahan Kode Benar-Benar Sudah Live di Staging / Production",
    scenario:
      "Kamu baru saja merge hotfix ke branch main dan pipeline CI/CD selesai hijau. Namun QA/user melaporkan bug-nya masih terasa. Kamu perlu membuktikan secara pasti apakah kode baru sudah melayani traffic di Staging/Prod.",
    question:
      "Kombinasi pengecekan lapangan mana yang paling andal untuk memverifikasi deployment?",
    options: [
      {
        id: "A",
        label: "Cek commit SHA aktif di `/version` atau header `X-App-Version` + cek image digest & `rollout status` di orchestrator + cek `service.version` di log/Sentry + smoke test (bypass CDN cache)",
        isRecommended: true,
        feedback:
          "Tepat! Ini membuktikan artefak yang benar sudah berjalan di runtime, menerima traffic, dan bukan respons lama dari CDN/pod usang.",
      },
      {
        id: "B",
        label: "Cukup lihat tanda centang hijau di GitHub Actions / GitLab CI — kalau hijau pasti sudah live",
        isRecommended: false,
        feedback:
          "Jebakan umum! CI hijau sering kali hanya berarti build/push selesai, sementara pod di cluster bisa saja CrashLoopBackOff atau tertahan readiness probe.",
      },
      {
        id: "C",
        label: "Cek apakah file sudah berubah di branch `main` GitHub",
        isRecommended: false,
        feedback:
          "Kode di Git tidak menjamin deployment sudah selesai atau environment sedang menjalankan commit tersebut.",
      },
      {
        id: "D",
        label: "Restart manual semua server produksi sampai bug-nya terasa hilang",
        isRecommended: false,
        feedback:
          "Restart membabi-buta justru berisiko menyebabkan downtime dan tidak menjelaskan apakah image yang ditarik benar-benar versi baru.",
      },
    ],
    bestPractice:
      "Biasakan menanamkan **immutable Git Commit SHA** saat build (bukan tag `:latest`), mengeksposnya di endpoint `/version` atau header `X-App-Version`, serta menempelkan `service.version` pada setiap log & Sentry release.",
    pros: [
      "Dalam hitungan detik kamu bisa membedakan masalah 'belum ter-deploy', 'kena cache CDN', atau 'fix-nya memang belum menyelesaikan bug'.",
      "Rollback deterministik karena setiap rilis punya SHA yang jelas.",
    ],
    cons: [
      "Perlu disiplin konfigurasi build-args CI/CD sejak awal (usaha kecil 15 menit, manfaat seumur proyek).",
    ],
    proTip:
      "Jangan tampilkan detail sensitif (versi OS/library) di endpoint `/version` publik — cukup commit SHA pendek (`489ec32`) dan environment name.",
  },
  {
    id: 22,
    domain: "FDE & Deploy",
    level: "Mid",
    title: "Memproses File CSV 10GB Tanpa OOM & Menangani Koma di Dalam Teks",
    scenario:
      "Klien mengirim file CSV transaksi harian berukuran 10GB ke SFTP. Beberapa kolom alamat mengandung koma (`\"Jl. Thamrin, Jakarta\"`) dan container worker kamu hanya punya RAM 512MB.",
    question:
      "Cara memproses file CSV ini yang paling aman dari OOM dan bug pergeseran kolom adalah?",
    options: [
      {
        id: "A",
        label: "Baca secara streaming line-by-line dengan parser standar RFC 4180 (`csv.DictReader` / `csv-parse`), proses dalam micro-batch 1.000 baris (backpressure), dan insert bulk/COPY ke DB",
        isRecommended: true,
        feedback:
          "Tepat! RAM tetap konstan ~30MB meski file 10GB, koma di dalam tanda kutip tertangani rapi oleh parser RFC 4180, dan throughput tetap sangat tinggi.",
      },
      {
        id: "B",
        label: "Muat seluruh file dengan `fs.readFileSync()` / `pandas.read_csv()` lalu pecah tiap baris dengan `.split(',')`",
        isRecommended: false,
        feedback:
          "Dua bencana sekaligus: container 512MB langsung mati OOMKilled, dan `.split(',')` akan memecah `\"Jl. Thamrin, Jakarta\"` menjadi dua kolom berbeda!",
      },
      {
        id: "C",
        label: "Naikkan RAM container menjadi 32GB supaya `readFileSync` muat",
        isRecommended: false,
        feedback:
          "Boros biaya infrastruktur dan akan jebol lagi begitu ukuran file klien tumbuh menjadi 40GB bulan depan.",
      },
      {
        id: "D",
        label: "Hapus semua tanda koma di dalam file pakai `replace(',', '')` sebelum diparsing",
        isRecommended: false,
        feedback:
          "Menghapus koma akan menghancurkan delimiter kolom CSV itu sendiri!",
      },
    ],
    bestPractice:
      "Selalu perlakukan file besar dengan **Streaming + Backpressure + Micro-Batching** (RAM O(1)), gunakan **RFC 4180 CSV parser** (jangan pernah `.split(',')`), tangani UTF-8 BOM (`utf-8-sig`), dan kirim baris yang gagal validasi ke tabel/file *quarantine/DLQ* agar 1 baris kotor tidak menghentikan 10 juta baris lainnya.",
    pros: [
      "Penggunaan memori konstan O(1) — jalan mulus di container 512MB untuk file puluhan GB.",
      "Aman dari koma, tanda kutip ganda, dan newline di dalam teks.",
      "Mudah ditambahkan checkpoint nomor baris agar bisa resume jika worker restart.",
    ],
    cons: [
      "Perlu perhatian ekstra pada penanganan partial failure (catat batch/offset yang sudah sukses agar idempotent saat rerun).",
    ],
    proTip:
      "Jika ditanya di interview cara proses CSV tanpa memuat ke memori, sebutkan 3 kata kunci emas: **Streaming (generator / ReadStream)**, **Backpressure**, dan **RFC 4180 Parser + Micro-batch DB COPY**.",
  },
  {
    id: 23,
    domain: "FDE & Deploy",
    level: "Mid",
    title: "FDE Pushback: VP Klien Minta Fitur Custom Mendadak Sebelum Rilis",
    scenario:
      "Dua hari sebelum jadwal go-live, VP klien menelepon dan meminta tambahan fitur integrasi laporan kustom baru agar langsung masuk rilis minggu ini — padahal belum pernah diuji dan berisiko mengganggu modul utama.",
    question: "Respons FDE mana yang paling profesional dan efektif?",
    options: [
      {
        id: "A",
        label: "Validasi urgensi bisnisnya, jelaskan risiko stabilitas jika dipaksakan tanpa uji penuh, lalu tawarkan 2 opsi terukur (mis. export sementara untuk minggu ini + implementasi penuh teruji di sprint berikutnya)",
        isRecommended: true,
        feedback:
          "Tepat! Klien merasa didengar, kualitas produksi tetap terlindungi, dan mereka tetap mendapat solusi praktis untuk kebutuhan mendesaknya.",
      },
      {
        id: "B",
        label: "Langsung iyakan dan lembur sampai pagi tanpa testing demi menyenangkan VP klien",
        isRecommended: false,
        feedback:
          "Jika rilis hari Jumat crash di produksi, kepercayaan klien justru hancur lebih parah dibanding menunda 1 fitur tambahan.",
      },
      {
        id: "C",
        label: "Tolak mentah-mentah: 'Tidak bisa, itu di luar kontrak dan sprint sudah dikunci'",
        isRecommended: false,
        feedback:
          "Terlalu kaku dan defensif — merusak kemitraan tanpa membantu klien mencari jalan keluar untuk masalah bisnisnya.",
      },
      {
        id: "D",
        label: "Diam saja dan pura-pura tidak dengar sampai rilis selesai",
        isRecommended: false,
        feedback:
          "Menghindari komunikasi dengan stakeholder kunci adalah kesalahan fatal bagi seorang FDE.",
      },
    ],
    bestPractice:
      "Prinsip FDE saat menghadapi scope creep: **Empathy first, transparent trade-offs, options over flat 'no'**. Biarkan klien melihat risiko nyata dan memilih antara Opsi A (workaround cepat & aman) atau Opsi B (geser jadwal rilis).",
    pros: [
      "Menjaga stabilitas go-live sekaligus mempertahankan kepercayaan eksekutif klien.",
      "Mengubah percakapan dari 'konflik' menjadi 'kolaborasi prioritas bersama'.",
    ],
    cons: [
      "Membutuhkan ketenangan dan persiapan data dampak yang jelas saat berbicara di bawah tekanan.",
    ],
    proTip:
      "Kalimat ampuh untuk interview FDE: *'I want to make sure your Monday meeting has the numbers you need without putting our Friday launch at risk. Here are two options we can do...'*",
  },
  {
    id: 24,
    domain: "FDE & Deploy",
    level: "Mid",
    title: "FDE De-escalation: Klien Menuduh Sistem Kita Error Padahal Data Upstream Mereka Berubah",
    scenario:
      "Pipeline sinkronisasi klien gagal pagi ini dan manajer operasional klien marah di Slack sambil mengancam eskalasi. Dari log, ternyata tim IT mereka diam-diam mengubah nama kolom CSV dari `cust_id` menjadi `customer_code` tanpa pemberitahuan.",
    question: "Bagaimana langkah FDE mengelola insiden sekaligus menjaga hubungan klien?",
    options: [
      {
        id: "A",
        label: "Validasi dampak bisnis mereka dulu, tunjukkan bukti log & perubahan header secara objektif tanpa nada menyalahkan, aktifkan mitigasi/mapping sementara agar data jalan hari ini, lalu sepakati Data Contract & alert skema",
        isRecommended: true,
        feedback:
          "Tepat! Blameless de-escalation: fokus pulihkan operasional klien dulu, lalu bangun guardrail agar perubahan format tidak memecahkan pipeline lagi.",
      },
      {
        id: "B",
        label: "Balas di Slack publik sambil me-mention bos mereka bahwa ini 100% kesalahan tim IT mereka yang tidak memberi tahu",
        isRecommended: false,
        feedback:
          "Menyudutkan tim IT klien di depan umum menciptakan musuh internal yang akan menghambat seluruh kerja sama ke depan.",
      },
      {
        id: "C",
        label: "Diam-diam ubah kode kita tanpa memberi tahu klien agar mereka tidak marah",
        isRecommended: false,
        feedback:
          "Tanpa komunikasi transparan dan kesepakatan skema, masalah serupa pasti terulang lagi bulan depan.",
      },
      {
        id: "D",
        label: "Tunggu tiket resmi masuk ke backlog minggu depan karena penyebabnya dari sisi klien",
        isRecommended: false,
        feedback:
          "Kurang ownership — FDE dinilai dari keberhasilan operasional klien, bukan sekadar melempar tanggung jawab.",
      },
    ],
    bestPractice:
      "Terapkan **3-Step De-escalation**: (1) **Validate** dampaknya, (2) **Diagnose** bersama pakai fakta log yang netral, (3) **Pivot to Solution** (mitigasi cepat hari ini + pencegahan jangka panjang lewat schema validation / data contract).",
    pros: [
      "Meredakan tensi dalam menit dan mengubah tim IT klien menjadi sekutu teknis.",
      "Mencegah insiden berulang lewat kontrak skema yang jelas.",
    ],
    cons: [
      "Membutuhkan kedewasaan emosional untuk tidak terpancing defensif saat disalahkan.",
    ],
    proTip:
      "Ganti kata *'Tim kalian mengubah kolomnya...'* dengan kalimat netral berbasis fakta: *'Di log jam 06:00 terlihat header file berubah dari `cust_id` ke `customer_code` — mari kita pasang mapping sementara sekarang supaya laporan pagi ini tetap jalan.'*",
  },
];
