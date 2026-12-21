import fs from "node:fs";
import path from "node:path";

const rawPath = path.resolve("knowledge_from_gpt.txt");
const outPath = path.resolve("src/data/knowledge.json");

const raw = fs.readFileSync(rawPath, "utf8").replace(/\r\n/g, "\n");
const lines = raw.split("\n");

const PART_TO_CAT = {
  1: "python-fundamentals",
  2: "python-advanced",
  3: "http-networking",
  4: "backend-api",
  5: "database-sql",
  6: "auth-security",
  7: "system-design",
  8: "distributed-systems",
  9: "devops-infra",
  10: "monitoring-prod",
};

// Carefully formatted code snippets for items whose inline code was squished in the txt export
const CODE_OVERRIDES = {
  1: {
    lang: "python",
    code: `my_list = [1, 2, 3]\nmy_list.append(4)  # ✅ Boleh diubah\n\nmy_tuple = (1, 2, 3)\n# my_tuple[0] = 9  # ❌ TypeError (immutable)`,
  },
  2: {
    lang: "python",
    code: `user = {"name": "Alex", "age": 21}  # Dictionary (key-value)\nunique_ids = {1, 2, 3, 3}           # Set -> {1, 2, 3}`,
  },
  5: {
    lang: "python",
    code: `a = [1, 2]\nb = [1, 2]\nprint(a == b)  # True  (nilai sama)\nprint(a is b)  # False (objek di memori berbeda)`,
  },
  6: {
    lang: "python",
    code: `def example(*args, **kwargs):\n    print("args:", args)      # (1, 2)\n    print("kwargs:", kwargs)  # {'name': 'Alex'}\n\nexample(1, 2, name="Alex")`,
  },
  7: {
    lang: "python",
    code: `square = lambda x: x * x\nprint(square(5))  # 25`,
  },
  9: {
    lang: "python",
    code: `numbers = [1, 2, 3, 4]\nsquares = [x * x for x in numbers]  # [1, 4, 9, 16]`,
  },
  10: {
    lang: "python",
    code: `try:\n    result = 10 / 0\nexcept ZeroDivisionError:\n    print("Cannot divide by zero")\nfinally:\n    print("Finished")`,
  },
  13: {
    lang: "python",
    code: `def logger(func):\n    def wrapper():\n        print("Before")\n        func()\n        print("After")\n    return wrapper\n\n@logger\ndef hello():\n    print("Hello")`,
  },
  14: {
    lang: "python",
    code: `def numbers():\n    yield 1\n    yield 2\n    yield 3\n\nfor n in numbers():\n    print(n)`,
  },
  32: {
    lang: "python",
    code: `def add(a: int, b: int) -> int:\n    return a + b`,
  },
  42: {
    lang: "http",
    code: `GET /users/123      # Mengambil data user\nPOST /users         # Membuat user baru`,
  },
  43: {
    lang: "http",
    code: `PUT /users/123      # Ganti seluruh resource user\nPATCH /users/123    # Ubah sebagian field saja (mis. email)`,
  },
  44: {
    lang: "text",
    code: `2xx Success      : 200 OK | 201 Created | 202 Accepted | 204 No Content\n3xx Redirect     : 301 Moved Permanently | 304 Not Modified\n4xx Client Error : 400 Bad Request | 401 Unauthorized | 403 Forbidden\n                   404 Not Found | 409 Conflict | 422 Unprocessable | 429 Too Many\n5xx Server Error : 500 Internal | 502 Bad Gateway | 503 Unavailable | 504 Timeout`,
  },
  48: {
    lang: "http",
    code: `Content-Type: application/json\nAuthorization: Bearer <token>\nAccept: application/json\nCache-Control: no-cache`,
  },
  51: {
    lang: "http",
    code: `GET /users/123?role=admin\n# Path param  -> 123 (identitas resource)\n# Query param -> role=admin (filter/opsi)\n# Body        -> JSON payload (di POST/PUT/PATCH)`,
  },
  62: {
    lang: "http",
    code: `GET  /api/users\nPOST /api/orders`,
  },
  67: {
    lang: "http",
    code: `GET /api/v1/users\nGET /api/v2/users`,
  },
  68: {
    lang: "http",
    code: `GET /users?page=1&limit=20`,
  },
  90: {
    lang: "sql",
    code: `BEGIN;\n\nUPDATE accounts SET balance = balance - 100000 WHERE id = 1;\nUPDATE accounts SET balance = balance + 100000 WHERE id = 2;\n\nCOMMIT;`,
  },
  181: {
    lang: "text",
    code: `Logs    -> Catatan kejadian detail     (Contoh: Error saat payment)\nMetrics -> Data numerik agregat        (Contoh: CPU 80%, 500 req/s)\nTraces  -> Jejak perjalanan 1 request  (API -> Service A -> DB)`,
  },
  186: {
    lang: "json",
    code: `{\n  "level": "error",\n  "service": "payment-service",\n  "trace_id": "abc123",\n  "message": "Payment timeout",\n  "status_code": 504\n}`,
  },
};

// Bespoke relatable analogies for popular & foundational concepts
const ANALOGIES = {
  1: "Bayangkan List seperti papan tulis yang isinya bisa dihapus dan ditulis ulang, sedangkan Tuple seperti prasasti batu yang sudah dipahat permanen.",
  2: "Dictionary seperti kamus bahasa (cari kata → dapat artinya), sedangkan Set seperti daftar tamu VIP yang tidak boleh ada nama duplikat.",
  3: "return itu seperti chef menyerahkan makanan ke pelayan untuk diantar ke meja, sedangkan print() cuma teriak 'Makanan jadi!' tanpa menyerahkan apa-apa.",
  4: "Mutable seperti dokumen Google Docs yang bisa diedit langsung, sedangkan Immutable seperti file PDF terkunci — mau ubah ya harus bikin salinan baru.",
  5: "== mengecek apakah dua mobil model dan warnanya sama, sedangkan is mengecek apakah keduanya benar-benar satu mobil yang sama di garasi.",
  13: "Decorator seperti membungkus kado dengan pita dan kartu ucapan: isi kadonya (function asli) tidak berubah, tapi tampilannya dapat fitur ekstra.",
  14: "Generator seperti dispenser air minum — kamu ambil segelas demi segelas saat butuh, bukan menuang seluruh galon sekaligus ke lantai (memori).",
  16: "Shallow copy seperti memfotokopi daftar alamat rumah (rumahnya tetap sama), sedangkan deep copy benar-benar membangun duplikat rumahnya juga.",
  20: "Synchronous seperti antre di kasir satu per satu; Asynchronous seperti memesan kopi lalu duduk baca buku sambil menunggu namamu dipanggil.",
  21: "GIL seperti satu mikrofon di ruang rapat: meski ada banyak peserta (thread), hanya satu orang yang boleh bicara menjalankan Python bytecode pada satu waktu.",
  24: "Event loop seperti resepsionis lincah: begitu satu tamu lagi isi formulir (menunggu I/O), dia langsung melayani tamu berikutnya tanpa bengong.",
  26: "Race condition seperti dua orang bersamaan mengambil sisa 1 tiket konser terakhir — tanpa kunci antrean, keduanya bisa merasa berhasil beli.",
  28: "Deadlock seperti dua mobil berhadapan di gang sempit dan dua-duanya menolak mundur — akhirnya macet selamanya.",
  29: "Memory leak seperti terus meminjam buku dari perpustakaan tanpa pernah mengembalikannya sampai rak kamarmu penuh sesak.",
  36: "Mocking seperti menggunakan boneka crash-test saat menguji airbag mobil — aman, cepat, dan terkontrol tanpa harus menabrakkan mobil sungguhan.",
  37: "Dependency injection seperti colokan listrik standar: alat elektronik tidak bikin pembangkit listrik sendiri, cukup menerima daya dari luar.",
  38: "SOLID seperti aturan tata kota yang rapi: tiap gedung punya fungsi jelas, mudah direnovasi tanpa merobohkan gedung sebelahnya.",
  42: "GET seperti membaca buku di perpustakaan (tidak mengubah koleksi), sedangkan POST seperti mendaftarkan buku baru ke rak perpustakaan.",
  45: "401 = 'Kamu siapa? Tunjukkan KTP dulu!' (belum login). 403 = 'Aku tahu kamu siapa, tapi kamu tidak boleh masuk ruang VIP ini!' (tidak punya izin).",
  52: "HTTP biasa seperti mengirim kartu pos terbuka yang bisa dibaca tukang pos; HTTPS seperti surat dalam brankas tersegel yang hanya bisa dibuka penerima.",
  53: "TCP seperti kirim paket pakai resi & tanda tangan penerima (pasti sampai & urut); UDP seperti siaran radio (cepat, tapi kalau kelewat ya sudah).",
  54: "DNS adalah buku kontak HP-nya internet: kamu cukup ingat nama 'google.com', DNS yang mencari nomor IP aslinya.",
  55: "CORS seperti satpam browser yang memastikan situs asing tidak diam-diam mengambil datamu dari situs bank tanpa izin resmi dari server bank.",
  59: "Tombol panggil lift itu idempotent: ditekan 1 kali atau 10 kali hasilnya tetap sama (lift datang). Tombol 'Transfer Uang' tidak idempotent kalau tanpa pengaman!",
  69: "Offset pagination seperti bilang 'lewati 1000 orang pertama'; Cursor pagination seperti bilang 'lanjutkan tepat setelah si Budi' — jauh lebih cepat dan stabil.",
  70: "Rate limiting seperti aturan 'maksimal ambil 3 kupon per menit' agar antrean tidak jebol oleh satu orang yang serakah.",
  73: "Middleware seperti pos pemeriksaan bandara (cek tiket, X-ray, imigrasi) yang harus dilewati penumpang sebelum masuk pesawat (handler utama).",
  76: "Authentication = cek paspor di imigrasi (verifikasi identitas). Authorization = cek boarding pass apakah kamu duduk di kelas Bisnis atau Ekonomi.",
  80: "Alih-alih kamu menelepon kurir tiap 5 menit ('Sudah sampai belum?'), webhook adalah kurir yang langsung mengirim WA begitu paket tiba.",
  85: "Database index seperti daftar isi di belakang buku tebal — kamu langsung lompat ke halaman yang tepat tanpa membaca dari halaman 1.",
  89: "ACID memastikan transfer bank tidak pernah 'saldo pengirim terpotong tapi penerima tidak dapat uang' meski listrik server tiba-tiba mati.",
  95: "N+1 query seperti pergi ke supermarket 1 kali untuk lihat daftar 100 barang, lalu bolak-balik 100 kali lagi untuk mengambil 1 barang tiap perjalanan.",
  100: "Connection pooling seperti punya armada taksi yang standby di lobi kantor — karyawan tinggal naik tanpa harus beli mobil baru tiap kali mau pergi.",
  101: "OAuth 2.0 seperti kunci valet hotel: kamu memberi tukang parkir kunci khusus yang hanya bisa menyalakan mobil, bukan membuka brankas bagasi.",
  104: "Password hashing seperti membuat jus buah: mudah memblender apel jadi jus, tapi mustahil mengembalikan jus menjadi apel utuh lagi.",
  117: "Circuit breaker persis seperti sekring listrik di rumah: saat ada korsleting, sekring langsung memutus arus agar kebakaran tidak merembet ke seluruh rumah.",
  123: "Monolith seperti restoran satu dapur besar yang kompak; Microservices seperti food court dengan banyak kios spesialis yang bisa buka-tutup sendiri.",
  130: "Load balancer seperti petugas parkir mall yang mengarahkan mobil ke beberapa loket pembayaran agar tidak menumpuk di satu antrean saja.",
  132: "Caching seperti menaruh catatan rumus yang sering dipakai di meja belajar, alih-alih bolak-balik mencari di gudang buku setiap kali butuh.",
  137: "Saga pattern seperti memesan paket liburan: kalau hotel penuh setelah tiket pesawat terbeli, sistem otomatis membatalkan (compensate) tiket pesawatnya.",
  143: "RabbitMQ seperti kantor pos pintar yang menyortir surat lalu membuangnya setelah diterima; Kafka seperti buku catatan permanen yang bisa dibaca ulang banyak tim.",
  153: "Dead Letter Queue seperti kotak 'Surat Gagal Kirim' di kantor pos — dipisahkan dulu agar tidak menyumbat antrean surat lain, lalu diperiksa petugas.",
  159: "CAP theorem: saat kabel telepon antar cabang putus (Partition), kamu harus pilih — tutup loket sementara biar saldo akurat (Consistency) atau tetap layani pelanggan walau data mungkin telat sinkron (Availability).",
  161: "Docker seperti kontainer kapal standar: barang di dalamnya (kode + library) dijamin bisa diangkut dan dijalankan sama persis di pelabuhan mana pun.",
  165: "Jika Docker adalah satu kontainer kapal, Kubernetes adalah kapten pelabuhan otomatis yang mengatur ratusan kapal, rute, dan penggantian kontainer rusak.",
  173: "Blue-Green deployment seperti membangun jembatan baru di sebelah jembatan lama; begitu beres dan teruji, arus lalu lintas langsung dialihkan dalam sekejap.",
  177: "Liveness = 'Apakah pasien masih bernapas?' (kalau tidak, restart). Readiness = 'Apakah pasien sudah cukup sehat untuk menerima tamu (traffic)?'",
  181: "Logs = buku harian detail; Metrics = speedometer & indikator bensin di dashboard; Traces = rekaman GPS perjalanan satu paket dari gudang sampai rumah.",
  191: "P99 latency bukan rata-rata — ia menunjukkan pengalaman 1% pengguna paling lambat, tempat masalah serius biasanya bersembunyi.",
  192: "SLI adalah angka di termometer, SLO adalah target suhu ruangan ideal (mis. 22°C), dan SLA adalah kontrak ganti rugi jika suhu melanggar batas.",
};

// Smart category fallback analogies so every single card feels clear and human
const CATEGORY_TIPS = {
  "python-fundamentals":
    "Kuasai konsep ini karena menjadi fondasi harian saat menulis kode Python yang bersih, aman, dan mudah di-debug.",
  "python-advanced":
    "Di level Mid–Senior, memahami cara kerja internal runtime dan concurrency sangat membantu mencegah bug tersembunyi di produksi.",
  "http-networking":
    "Hampir semua komunikasi web dan API bertumpu pada kontrak HTTP ini — memahami detailnya mempercepat debugging lintas frontend & backend.",
  "backend-api":
    "Desain API yang baik terasa intuitif bagi consumer-nya, tahan terhadap input tak terduga, dan mudah berkembang tanpa merusak client lama.",
  "database-sql":
    "Database sering menjadi bottleneck utama aplikasi; memahami cara kerja query, index, dan transaksi membuat sistem jauh lebih tangguh.",
  "auth-security":
    "Keamanan bukan fitur tambahan di akhir — satu celah kecil pada auth atau reliability bisa berdampak besar pada kepercayaan pengguna.",
  "system-design":
    "Tidak ada arsitektur yang sempurna untuk semua kasus; tugas engineer adalah memahami trade-off dan memilih desain yang paling pas dengan skala saat ini.",
  "distributed-systems":
    "Di sistem terdistribusi, jaringan pasti bisa gagal dan pesan bisa terlambat atau duplikat — rancang sistem dengan asumsi kegagalan itu wajar.",
  "devops-infra":
    "Kode baru bernilai setelah berjalan stabil di production; memahami container, deployment, dan automasi menjembatani dev dan ops.",
  "monitoring-prod":
    "Kamu tidak bisa memperbaiki apa yang tidak bisa kamu ukur — observability yang baik mengubah panik saat outage menjadi investigasi terstruktur.",
};

// Level assignment rules per part + specific overrides
function assignLevel(id, part) {
  if (part === 1) return id <= 12 ? "Junior" : "Mid";
  if (part === 2) return id <= 25 || id === 28 || id === 26 ? "Mid" : id >= 34 ? "Mid" : "Senior";
  if (part === 3) return id <= 52 || id === 54 || id === 56 || id === 57 ? "Junior" : "Mid";
  if (part === 4) return id <= 64 || id === 67 || id === 68 || id === 73 || id === 76 ? "Junior" : id >= 70 && id <= 72 ? "Senior" : "Mid";
  if (part === 5) return id <= 86 ? "Junior" : id <= 96 ? "Mid" : "Senior";
  if (part === 6) return id <= 106 || id === 109 || id === 111 ? "Mid" : id >= 114 ? "Senior" : "Mid";
  if (part === 7) return id <= 125 || id === 130 || id === 131 || id === 132 ? "Mid" : id >= 135 ? "Staff" : "Senior";
  if (part === 8) return id <= 146 ? "Mid" : id >= 152 ? "Staff" : "Senior";
  if (part === 9) return id <= 164 || id === 167 || id === 168 || id === 169 ? "Junior" : id >= 173 && id <= 179 ? "Senior" : "Mid";
  if (part === 10) return id <= 183 || id === 188 || id === 189 ? "Mid" : id >= 191 ? "Senior" : "Mid";
  return "Mid";
}

// Parse lines into 200 items
let currentPart = 1;
let expectedId = 1;
const parsed = [];
let currentItem = null;

for (let i = 0; i < lines.length; i++) {
  const line = lines[i].trimEnd();
  const partMatch = line.match(/^Part\s+(\d+)\s+—/);
  if (partMatch) {
    currentPart = parseInt(partMatch[1], 10);
    // Skip the subtitle line right after Part header
    continue;
  }

  // Skip Part subtitle lines (like "Fokus: ...", "Ini bagian...", "Database adalah...", "Bagian ini...")
  if (
    /^(Fokus:|Ini bagian|Database adalah|Bagian ini|Ini melanjutkan)/.test(line)
  ) {
    continue;
  }

  const qMatch = line.match(new RegExp(`^${expectedId}\\.\\s+(.+)$`));
  if (qMatch) {
    if (currentItem) {
      parsed.push(currentItem);
    }
    currentItem = {
      id: expectedId,
      part: currentPart,
      question: qMatch[1].trim(),
      rawLines: [],
    };
    expectedId++;
  } else if (currentItem) {
    currentItem.rawLines.push(line);
  }
}
if (currentItem) parsed.push(currentItem);

if (parsed.length !== 200) {
  console.error(`Expected 200 items, got ${parsed.length}`);
  process.exit(1);
}

// Clean & enrich each of the 200 items
function extractShortAnswer(text, bullets) {
  const cleaned = text.replace(/\s+/g, " ").trim();
  if (cleaned) {
    const firstSentence = cleaned.match(/^(.+?[.!?])(\s|$)/);
    if (firstSentence && firstSentence[1].length >= 25 && firstSentence[1].length <= 180) {
      return firstSentence[1].trim();
    }
    if (cleaned.length <= 175) return cleaned;
    return cleaned.slice(0, 170).replace(/\s+\S*$/, "") + "...";
  }
  if (bullets && bullets.length > 0) {
    const joined = bullets.slice(0, 2).join(" • ");
    return joined.length <= 175 ? joined : joined.slice(0, 170) + "...";
  }
  return "";
}

// Curated False trivia twists for even-better variety in Trivia mode
const FALSE_TRIVIA = {
  1: {
    statement: "Di Python, Tuple bersifat mutable sehingga elemennya bisa diubah langsung dengan method .append().",
    isTrue: false,
    explanation: "Salah! List yang bersifat mutable dan punya .append(), sedangkan Tuple bersifat immutable.",
  },
  2: {
    statement: "Set di Python menyimpan data dalam bentuk pasangan key-value dan mengizinkan elemen duplikat.",
    isTrue: false,
    explanation: "Salah! Dictionary menyimpan key-value, sedangkan Set menyimpan elemen unik tanpa duplikat.",
  },
  3: {
    statement: "Perintah print() di dalam function akan mengembalikan nilai ke pemanggil dan menghentikan eksekusi function.",
    isTrue: false,
    explanation: "Salah! Itu tugas return. print() hanya menampilkan teks ke output dan mengembalikan None.",
  },
  5: {
    statement: "Operator == dan is di Python selalu menghasilkan nilai boolean yang sama untuk dua list identik.",
    isTrue: false,
    explanation: "Salah! == membandingkan nilai (True untuk [1,2] == [1,2]), sedangkan is mengecek identitas objek di memori (False).",
  },
  11: {
    statement: "Method append() menambahkan setiap elemen dari sebuah iterable satu per satu ke akhir list.",
    isTrue: false,
    explanation: "Salah! Itu adalah perilaku extend(). append() menambahkan seluruh objek sebagai satu elemen tunggal.",
  },
  15: {
    statement: "Keyword yield mengakhiri function secara permanen dan membuang seluruh state lokalnya seperti return.",
    isTrue: false,
    explanation: "Salah! yield menghasilkan nilai sementara sambil mempertahankan state generator agar bisa dilanjutkan.",
  },
  16: {
    statement: "Shallow copy menyalin semua objek nested secara rekursif sehingga perubahan di dalam nested object tidak memengaruhi salinannya.",
    isTrue: false,
    explanation: "Salah! Itu adalah deep copy. Shallow copy tetap mempertahankan referensi ke objek nested yang sama.",
  },
  21: {
    statement: "GIL (Global Interpreter Lock) pada CPython tradisional membuat multithreading sangat cepat untuk tugas CPU-bound.",
    isTrue: false,
    explanation: "Salah! GIL justru membatasi eksekusi bytecode Python ke satu thread pada satu waktu, sehingga kurang efektif untuk CPU-bound.",
  },
  23: {
    statement: "Asyncio paling cocok digunakan untuk tugas CPU-bound berat seperti enkripsi video dibanding I/O-bound.",
    isTrue: false,
    explanation: "Salah! Asyncio dirancang untuk I/O-bound (HTTP, DB, socket), bukan CPU-bound.",
  },
  42: {
    statement: "HTTP method POST secara default dijamin idempotent dan safe, sedangkan GET tidak.",
    isTrue: false,
    explanation: "Salah! Justru GET bersifat safe & idempotent, sedangkan POST tidak safe dan tidak dijamin idempotent.",
  },
  43: {
    statement: "HTTP PATCH mengganti seluruh representasi resource, sedangkan PUT hanya mengubah sebagian field saja.",
    isTrue: false,
    explanation: "Salah! Terbalik — PUT mengganti keseluruhan resource, sedangkan PATCH melakukan perubahan parsial.",
  },
  45: {
    statement: "Status code 403 Forbidden berarti client belum login/terautentikasi, sedangkan 401 berarti sudah login tapi tidak punya izin.",
    isTrue: false,
    explanation: "Salah! Terbalik — 401 (Unauthorized) adalah gagal autentikasi, sedangkan 403 (Forbidden) adalah gagal otorisasi/permission.",
  },
  49: {
    statement: "Header Accept menjelaskan format body yang dikirim oleh client, sedangkan Content-Type menentukan format response yang diinginkan.",
    isTrue: false,
    explanation: "Salah! Terbalik — Content-Type menjelaskan format body yang dikirim, Accept menjelaskan format response yang diinginkan.",
  },
  53: {
    statement: "UDP menjamin setiap paket tiba secara berurutan dan tidak hilang, sedangkan TCP tidak menjamin delivery.",
    isTrue: false,
    explanation: "Salah! TCP yang reliable dan ordered; UDP mengirim datagram tanpa jaminan delivery atau urutan.",
  },
  57: {
    statement: "Data yang tersimpan di localStorage akan dikirim otomatis oleh browser pada setiap HTTP request ke server.",
    isTrue: false,
    explanation: "Salah! Cookie yang dikirim otomatis oleh browser sesuai aturan domain/path; localStorage hanya diakses lewat JavaScript.",
  },
  59: {
    statement: "HTTP POST secara semantik bersifat idempotent, sehingga mengirimnya 5 kali selalu dijamin punya efek yang sama.",
    isTrue: false,
    explanation: "Salah! GET, PUT, dan DELETE secara semantik idempotent, sedangkan POST secara default tidak idempotent.",
  },
  69: {
    statement: "Offset pagination umumnya lebih stabil dan efisien daripada cursor pagination untuk dataset besar yang terus berubah.",
    isTrue: false,
    explanation: "Salah! Cursor pagination lebih stabil dan cepat pada dataset besar yang dinamis dibanding offset.",
  },
  76: {
    statement: "Authentication menentukan hak akses (permission) user, sedangkan Authorization memverifikasi identitas user.",
    isTrue: false,
    explanation: "Salah! Terbalik — Authentication = verifikasi identitas; Authorization = penentuan izin/hak akses.",
  },
  84: {
    statement: "INNER JOIN mengembalikan semua baris dari tabel kiri meskipun tidak ada data yang cocok di tabel kanan.",
    isTrue: false,
    explanation: "Salah! Itu adalah LEFT JOIN. INNER JOIN hanya mengembalikan baris yang cocok di kedua tabel.",
  },
  86: {
    statement: "Menambahkan sebanyak mungkin database index selalu mempercepat operasi INSERT, UPDATE, dan DELETE.",
    isTrue: false,
    explanation: "Salah! Index mempercepat READ/SELECT, tetapi menambah overhead storage dan memperlambat INSERT/UPDATE/DELETE.",
  },
  99: {
    statement: "Vertical scaling berarti menambah jumlah server/node database, sedangkan horizontal scaling berarti upgrade CPU/RAM satu server.",
    isTrue: false,
    explanation: "Salah! Terbalik — Vertical = scale-up resource 1 server; Horizontal = menambah node/server.",
  },
  102: {
    statement: "OAuth 2.0 dan JWT adalah hal yang sama persis, dan OAuth 2.0 wajib selalu menggunakan format JWT.",
    isTrue: false,
    explanation: "Salah! OAuth 2.0 adalah authorization framework, sedangkan JWT adalah format token. OAuth tidak wajib memakai JWT.",
  },
  106: {
    statement: "Cara terbaik mencegah SQL Injection adalah menggabungkan string input user langsung ke dalam query SQL.",
    isTrue: false,
    explanation: "Salah! String concatenation justru penyebab SQL Injection. Gunakan parameterized queries / prepared statements.",
  },
  123: {
    statement: "Microservices selalu lebih sederhana dalam urusan transaksi lintas data dan observability dibanding monolith.",
    isTrue: false,
    explanation: "Salah! Microservices justru menambah kompleksitas komunikasi jaringan, observability, dan distributed data.",
  },
  131: {
    statement: "Horizontal scaling dilakukan dengan memperbesar kapasitas RAM dan CPU pada satu server tunggal.",
    isTrue: false,
    explanation: "Salah! Itu vertical scaling. Horizontal scaling menambah jumlah instance/server.",
  },
  151: {
    statement: "At-least-once delivery menjamin pesan tidak akan pernah diterima secara duplikat oleh consumer.",
    isTrue: false,
    explanation: "Salah! At-least-once mencegah pesan hilang tapi duplikasi tetap bisa terjadi, sehingga consumer harus idempotent.",
  },
  159: {
    statement: "CAP theorem menyatakan bahwa dalam kondisi normal tanpa gangguan jaringan, sistem tetap hanya boleh memilih 2 dari 3 sifat.",
    isTrue: false,
    explanation: "Salah! Trade-off C vs A pada CAP theorem terjadi ketika ada Network Partition (P).",
  },
  162: {
    statement: "Docker Container adalah template statis (immutable), sedangkan Docker Image adalah instance aplikasi yang sedang berjalan.",
    isTrue: false,
    explanation: "Salah! Terbalik — Image adalah template immutable, sedangkan Container adalah instance yang berjalan dari image tersebut.",
  },
  177: {
    statement: "Readiness probe mengecek apakah aplikasi masih hidup untuk di-restart, sedangkan Liveness mengecek kesiapan menerima traffic.",
    isTrue: false,
    explanation: "Salah! Terbalik — Liveness = cek masih hidup; Readiness = cek apakah siap menerima traffic.",
  },
  185: {
    statement: "Span ID mengidentifikasi keseluruhan perjalanan distributed request, sedangkan Trace ID hanya menandai satu operasi kecil.",
    isTrue: false,
    explanation: "Salah! Terbalik — Trace ID melacak keseluruhan request, sedangkan Span ID menandai satu operasi di dalam trace.",
  },
  191: {
    statement: "P99 latency adalah nilai rata-rata (mean) waktu respons dari seluruh request yang masuk ke server.",
    isTrue: false,
    explanation: "Salah! P99 adalah persentil ke-99 (99% request lebih cepat dari nilai ini), berguna melihat tail latency.",
  },
};

function buildTrivia(id, question, shortAnswer) {
  if (FALSE_TRIVIA[id]) return FALSE_TRIVIA[id];
  // Construct a clean, accurate True statement from the question + shortAnswer
  let subject = question
    .replace(/^Apa (itu|perbedaan|kekurangan|yang perlu dicek|yang harus dipertimbangkan)\s+/i, "")
    .replace(/^Bagaimana (cara |mencegah |menangani |menyimpan |melakukan )/i, "")
    .replace(/^Kapan menggunakan\s+/i, "")
    .replace(/\?$/, "")
    .trim();

  const startsWithSubject =
    shortAnswer.toLowerCase().startsWith(subject.toLowerCase().slice(0, 12));

  let statement = startsWithSubject
    ? shortAnswer
    : `Terkait "${subject}": ${shortAnswer.charAt(0).toLowerCase() + shortAnswer.slice(1)}`;

  if (!/[.!?]$/.test(statement)) statement += ".";

  return {
    statement,
    isTrue: true,
    explanation: `Benar! ${shortAnswer}`,
  };
}

function deriveTags(catId, question) {
  const tags = [catId.split("-")[0]];
  const qLower = question.toLowerCase();
  const keywords = [
    "python", "oop", "async", "http", "rest", "api", "sql", "nosql",
    "index", "acid", "transaction", "oauth", "jwt", "security", "cache",
    "microservices", "monolith", "kafka", "rabbitmq", "docker", "kubernetes",
    "ci/cd", "nginx", "logging", "tracing", "latency", "debugging", "testing",
  ];
  for (const kw of keywords) {
    if (qLower.includes(kw) && !tags.includes(kw)) tags.push(kw);
  }
  return tags.slice(0, 3);
}

const enriched200 = parsed.map((item) => {
  const catId = PART_TO_CAT[item.part];
  const bullets = [];
  const textParagraphs = [];

  for (const rawLine of item.rawLines) {
    const trimmed = rawLine.trim();
    if (!trimmed) continue;

    // Skip raw squished code lines if we have a clean CODE_OVERRIDES
    if (CODE_OVERRIDES[item.id]) {
      const looksLikeCode =
        /^(my_list|user =|a = \[|def |square =|numbers =|try:|GET |POST |PUT |PATCH |Code\t|200\t|201\t|202\t|204\t|301\t|304\t|400\t|401\t|403\t|404\t|405\t|409\t|422\t|429\t|500\t|502\t|503\t|504\t|Content-Type:|Authorization:|Accept:|Cache-Control:|BEGIN;|UPDATE |SET |WHERE |COMMIT;|Pilar\t|Logs\t|Metrics\t|Traces\t|\{|\}|  ")/.test(
          trimmed
        );
      if (looksLikeCode) continue;
    }

    if (trimmed.startsWith("- ")) {
      bullets.push(trimmed.slice(2).trim());
    } else if (/^\d+\.\s+/.test(trimmed)) {
      bullets.push(trimmed);
    } else if (trimmed !== "Contoh:" && trimmed !== "Urutan umumnya:") {
      textParagraphs.push(trimmed);
    }
  }

  const answer =
    textParagraphs.join("\n\n") ||
    (bullets.length > 0 ? bullets.join("\n") : "");
  const shortAnswer = extractShortAnswer(textParagraphs[0] || answer, bullets);
  const codeObj = CODE_OVERRIDES[item.id];

  return {
    id: item.id,
    part: item.part,
    categoryId: catId,
    level: assignLevel(item.id, item.part),
    question: item.question,
    shortAnswer,
    answer,
    ...(bullets.length > 0 ? { bulletPoints: bullets } : {}),
    ...(codeObj ? { codeSnippet: codeObj.code, codeLang: codeObj.lang } : {}),
    analogy: ANALOGIES[item.id] || CATEGORY_TIPS[catId],
    keyTakeaway: shortAnswer,
    tags: deriveTags(catId, item.question),
    source: "gpt-200",
    trivia: buildTrivia(item.id, item.question, shortAnswer),
  };
});

// 20 Curated Bonus SWE Cards (201–220) covering universal Software Engineering across all levels!
const BONUS_20 = [
  {
    id: 201,
    part: 11,
    categoryId: "cs-engineering-craft",
    level: "Junior",
    question: "Apa itu Big-O Notation dan mengapa penting bagi Software Engineer?",
    shortAnswer: "Big-O menggambarkan bagaimana waktu eksekusi atau penggunaan memori sebuah algoritma tumbuh seiring bertambahnya ukuran input (n).",
    answer: "Big-O Notation mengukur kompleksitas waktu (time complexity) dan ruang (space complexity) pada skenario terburuk saat skala data membesar. Dengan Big-O, engineer bisa memprediksi apakah kode yang cepat di 100 data tetap cepat di 10 juta data.",
    bulletPoints: [
      "O(1) Constant: akses elemen array/hash map — paling cepat.",
      "O(log n) Logarithmic: binary search — sangat efisien untuk data terurut.",
      "O(n) Linear: loop satu kali menyusuri seluruh data.",
      "O(n log n): sorting efisien seperti Merge Sort / Timsort.",
      "O(n²) Quadratic: nested loop — berbahaya untuk dataset besar.",
    ],
    analogy: "Bayangkan mencari nama di buku telepon: O(1) langsung tahu halamannya, O(log n) buka tengah-tengah lalu belah dua, O(n) baca satu per satu dari halaman pertama.",
    keyTakeaway: "Selalu waspadai nested loop O(n²) di jalur hot-path; seringkali bisa diturunkan menjadi O(n) dengan Hash Map.",
    tags: ["algorithms", "big-o", "cs"],
    source: "curated-bonus",
    trivia: {
      statement: "Algoritma dengan kompleksitas O(n²) selalu lebih cepat dibanding O(log n) ketika jumlah input sangat besar.",
      isTrue: false,
      explanation: "Salah! O(log n) jauh lebih cepat dan skalabel dibanding O(n²) saat ukuran data membesar.",
    },
  },
  {
    id: 202,
    part: 11,
    categoryId: "cs-engineering-craft",
    level: "Junior",
    question: "Kapan sebaiknya memilih Hash Map dibanding Array?",
    shortAnswer: "Pilih Hash Map saat butuh pencarian, penambahan, atau pengecekan keberadaan data berdasarkan key secara cepat O(1) rata-rata.",
    answer: "Array unggul ketika data diakses berdasarkan indeks numerik berurutan dan hemat memori. Hash Map (Dictionary/Object) unggul ketika kamu sering melakukan lookup berdasarkan key (misalnya userId atau email) tanpa harus memindai seluruh daftar.",
    analogy: "Array seperti loker bernomor urut 1–100; Hash Map seperti sistem penitipan tas dengan kode tiket unik yang langsung menunjuk raknya.",
    keyTakeaway: "Mengubah pencarian list O(n) di dalam loop menjadi lookup Hash Map O(1) adalah optimasi paling umum di engineering.",
    tags: ["data-structures", "hashmap", "array"],
    source: "curated-bonus",
    trivia: {
      statement: "Lookup berdasarkan key di Hash Map memiliki kompleksitas waktu rata-rata O(1).",
      isTrue: true,
      explanation: "Benar! Fungsi hash langsung memetakan key ke bucket memori sehingga rata-rata O(1).",
    },
  },
  {
    id: 203,
    part: 11,
    categoryId: "cs-engineering-craft",
    level: "Junior",
    question: "Apa perbedaan Stack (LIFO) dan Queue (FIFO)?",
    shortAnswer: "Stack mengikuti prinsip Last-In First-Out (masuk terakhir, keluar pertama), sedangkan Queue mengikuti First-In First-Out (masuk pertama, keluar pertama).",
    answer: "Stack digunakan untuk call stack eksekusi fungsi, fitur Undo/Redo, dan DFS. Queue digunakan untuk antrean job background, task scheduling, dan BFS.",
    analogy: "Stack seperti tumpukan piring — piring yang ditaruh paling atas diambil duluan. Queue seperti antrean kasir — yang datang duluan dilayani duluan.",
    keyTakeaway: "Kenali pola akses data: butuh undo/backtrack → Stack; butuh antrean adil/level-order → Queue.",
    tags: ["data-structures", "stack", "queue"],
    source: "curated-bonus",
    trivia: {
      statement: "Queue bekerja dengan prinsip LIFO (Last-In, First-Out) seperti tumpukan piring.",
      isTrue: false,
      explanation: "Salah! Queue menggunakan prinsip FIFO (First-In, First-Out). Stack yang menggunakan LIFO.",
    },
  },
  {
    id: 204,
    part: 11,
    categoryId: "cs-engineering-craft",
    level: "Junior",
    question: "Apa perbedaan Git Merge dan Git Rebase?",
    shortAnswer: "Git Merge menggabungkan branch dengan membuat merge commit baru yang mempertahankan sejarah cabang, sedangkan Git Rebase memindahkan commit ke atas branch target sehingga riwayatnya linear.",
    answer: "Merge aman untuk branch bersama karena tidak menulis ulang riwayat commit. Rebase menghasilkan histori commit yang bersih dan linear, namun berbahaya jika dilakukan pada branch publik yang sedang dipakai rekan tim lain (karena mengubah hash commit).",
    codeSnippet: `# Merge (aman untuk branch bersama)\ngit checkout main && git merge feature/login\n\n# Rebase (rapikan histori lokal sebelum PR)\ngit checkout feature/login && git rebase main`,
    codeLang: "bash",
    analogy: "Merge seperti mengikat dua tali jadi satu simpul; Rebase seperti memindahkan gerbong keretamu agar langsung menyambung lurus di belakang lokomotif terbaru.",
    keyTakeaway: "Aturan emas Git: jangan pernah rebase commit yang sudah di-push ke branch bersama (seperti main).",
    tags: ["git", "workflow", "vcs"],
    source: "curated-bonus",
    trivia: {
      statement: "Git Rebase aman dilakukan kapan saja pada branch main yang dipakai bersama seluruh tim.",
      isTrue: false,
      explanation: "Salah! Rebase menulis ulang hash commit, sehingga dapat merusak sinkronisasi jika dilakukan pada branch publik/bersama.",
    },
  },
  {
    id: 205,
    part: 11,
    categoryId: "cs-engineering-craft",
    level: "Mid",
    question: "Apa perbedaan BFS (Breadth-First Search) dan DFS (Depth-First Search)?",
    shortAnswer: "BFS menelusuri graph/tree lapis demi lapis menggunakan Queue, sedangkan DFS menelusuri satu cabang sampai ujung terdalam menggunakan Stack/rekursi.",
    answer: "BFS ideal untuk mencari jalur terpendek pada unweighted graph (misalnya jarak koneksi pertemanan). DFS ideal untuk eksplorasi semua kemungkinan, topological sort, deteksi siklus, dan pemecahan maze.",
    analogy: "BFS seperti riak air yang melebar merata ke segala arah; DFS seperti menjelajah satu lorong labirin sampai mentok baru mundur memilih cabang lain.",
    keyTakeaway: "Cari shortest path tanpa bobot → BFS; cek siklus atau eksplorasi jalur penuh → DFS.",
    tags: ["algorithms", "graph", "tree"],
    source: "curated-bonus",
    trivia: {
      statement: "BFS menggunakan Queue dan sangat cocok untuk mencari jalur terpendek pada unweighted graph.",
      isTrue: true,
      explanation: "Benar! Karena BFS mengunjungi node berdasarkan jarak level terdekat terlebih dahulu.",
    },
  },
  {
    id: 206,
    part: 11,
    categoryId: "cs-engineering-craft",
    level: "Mid",
    question: "Apa itu Binary Search dan apa syarat utamanya?",
    shortAnswer: "Binary Search adalah algoritma pencarian O(log n) yang membagi ruang pencarian menjadi dua di setiap langkah, dengan syarat data harus terurut (sorted) atau monotonik.",
    answer: "Dengan membandingkan target terhadap elemen tengah, Binary Search langsung membuang setengah ruang pencarian setiap iterasi. Untuk 1 juta data, Binary Search hanya butuh maksimal ~20 perbandingan!",
    codeSnippet: `def binary_search(nums, target):\n    lo, hi = 0, len(nums) - 1\n    while lo <= hi:\n        mid = (lo + hi) // 2\n        if nums[mid] == target: return mid\n        if nums[mid] < target: lo = mid + 1\n        else: hi = mid - 1\n    return -1`,
    codeLang: "python",
    analogy: "Seperti menebak angka 1–100 dengan selalu menebak nilai tengah (50, lalu 75/25, dst.) — maksimal 7 tebakan pasti ketemu.",
    keyTakeaway: "Binary Search tidak hanya untuk array terurut — bisa juga dipakai untuk mencari nilai optimum pada fungsi yang monotonik.",
    tags: ["algorithms", "binary-search", "cs"],
    source: "curated-bonus",
    trivia: {
      statement: "Binary Search bisa langsung dijalankan pada array acak tanpa diurutkan terlebih dahulu.",
      isTrue: false,
      explanation: "Salah! Binary Search mensyaratkan data terurut (atau memiliki properti monotonik).",
    },
  },
  {
    id: 207,
    part: 11,
    categoryId: "cs-engineering-craft",
    level: "Mid",
    question: "Bagaimana cara melakukan Code Review yang efektif dan konstruktif?",
    shortAnswer: "Fokus pada kebenaran logika, keamanan, keterbacaan, dan maintainability kode — bukan menyerang penulisnya atau berdebat soal gaya format yang bisa diotomasi linter.",
    answer: "Code review yang sehat menjaga kualitas codebase sekaligus menjadi sarana transfer ilmu tim. Berikan alasan jelas di setiap saran, bedakan antara blocker wajib dan nitpick opsional, serta apresiasi solusi yang rapi.",
    bulletPoints: [
      "Cek edge cases, error handling, dan dampak performa/keamanan.",
      "Serahkan urusan formatting ke ESLint/Prettier/Ruff.",
      "Gunakan bahasa kolaboratif ('Bagaimana kalau kita...' alih-alih 'Kenapa kamu...').",
      "Jaga ukuran PR tetap kecil agar mudah direview tuntas.",
    ],
    analogy: "Code review seperti dua pilot saling mengecek checklist sebelum lepas landas — tujuannya keselamatan penerbangan bersama, bukan mencari siapa yang salah.",
    keyTakeaway: "Review the code, not the coder — dan buat PR yang kecil serta berfokus pada satu tujuan.",
    tags: ["engineering-craft", "code-review", "teamwork"],
    source: "curated-bonus",
    trivia: {
      statement: "Tujuan utama code review adalah menemukan kesalahan gaya penulisan spasi agar linter tidak perlu digunakan.",
      isTrue: false,
      explanation: "Salah! Formatting sebaiknya diotomasi oleh linter/formatter agar reviewer fokus pada desain, bug, dan maintainability.",
    },
  },
  {
    id: 208,
    part: 11,
    categoryId: "cs-engineering-craft",
    level: "Mid",
    question: "Apa perbedaan Polling, Long Polling, SSE, dan WebSockets?",
    shortAnswer: "Polling bertanya berkala, SSE mengalirkan data satu arah (server → client) via HTTP, dan WebSockets membuka koneksi dua arah (full-duplex) persisten.",
    answer: "Memilih mekanisme real-time bergantung pada arah komunikasi dan skala: gunakan SSE untuk live feed/notifikasi/AI streaming (ringan & HTTP-friendly), dan WebSockets untuk chat interaktif, kolaborasi live, atau multiplayer game.",
    bulletPoints: [
      "Short Polling: client request tiap X detik — sederhana tapi boros.",
      "SSE (Server-Sent Events): 1 arah server → client, otomatis reconnect.",
      "WebSockets: 2 arah real-time latency sangat rendah.",
    ],
    analogy: "Polling seperti terus SMS 'Sudah sampai?'; SSE seperti berlangganan siaran berita live; WebSocket seperti panggilan telepon dua arah yang terus tersambung.",
    keyTakeaway: "Jangan langsung pakai WebSocket jika hanya butuh push satu arah dari server — SSE jauh lebih sederhana dan stabil di balik proxy.",
    tags: ["realtime", "websockets", "sse"],
    source: "curated-bonus",
    trivia: {
      statement: "Server-Sent Events (SSE) dirancang untuk komunikasi dua arah penuh (full-duplex) layaknya WebSockets.",
      isTrue: false,
      explanation: "Salah! SSE bersifat satu arah (server ke client). Untuk dua arah real-time gunakan WebSockets.",
    },
  },
  {
    id: 209,
    part: 11,
    categoryId: "cs-engineering-craft",
    level: "Mid",
    question: "Apa itu Design Pattern (Strategy, Factory, Observer) dan kapan memakainya?",
    shortAnswer: "Design Pattern adalah solusi rancangan yang sudah teruji untuk masalah desain software yang berulang, digunakan saat kompleksitas memang membutuhkannya — bukan dipaksakan.",
    answer: "Strategy memungkinkan menukar algoritma/perilaku saat runtime (mis. metode pembayaran). Factory memusatkan logika pembuatan objek. Observer memberi tahu banyak subscriber saat suatu state berubah (event listener).",
    analogy: "Design pattern seperti resep teknik dasar memasak: kamu pakai teknik yang tepat untuk bahan yang ada, bukan mencampur semua teknik ke satu piring.",
    keyTakeaway: "Hindari over-engineering: terapkan pattern ketika muncul variasi nyata, bukan 'siapa tahu nanti butuh'.",
    tags: ["design-patterns", "oop", "architecture"],
    source: "curated-bonus",
    trivia: {
      statement: "Strategy pattern memungkinkan kita mengganti perilaku atau algoritma secara dinamis tanpa tumpukan if-else yang rumit.",
      isTrue: true,
      explanation: "Benar! Strategy membungkus tiap algoritma ke interface yang sama sehingga mudah ditukar.",
    },
  },
  {
    id: 210,
    part: 11,
    categoryId: "cs-engineering-craft",
    level: "Mid",
    question: "Apa perbedaan SSR, SSG, ISR, dan CSR pada Web Modern (Next.js)?",
    shortAnswer: "CSR merender di browser, SSR merender di server tiap request, SSG merender sekali saat build, dan ISR memperbarui halaman statis secara berkala di background.",
    answer: "Memilih strategi rendering memengaruhi SEO, kecepatan load awal (LCP/TTFB), dan kesegaran data. Aplikasi modern seperti Next.js App Router memungkinkan mencampur strategi ini per halaman atau komponen.",
    bulletPoints: [
      "CSR: interaktif tinggi, cocok untuk dashboard privat.",
      "SSR: data selalu segar & SEO bagus, beban server lebih tinggi.",
      "SSG: super cepat lewat CDN, cocok untuk blog/docs.",
      "ISR: kecepatan statis dengan pembaruan data berkala.",
    ],
    analogy: "SSG seperti makanan katering yang sudah dimasak pagi hari; SSR seperti dimasak segar tiap pesanan datang; CSR seperti kirim bahan mentah lalu dimasak di meja tamu.",
    keyTakeaway: "Pilih rendering paling statis yang masih memenuhi kebutuhan kesegaran data halaman tersebut.",
    tags: ["nextjs", "frontend", "rendering"],
    source: "curated-bonus",
    trivia: {
      statement: "SSG (Static Site Generation) merender HTML halaman pada setiap request user di server.",
      isTrue: false,
      explanation: "Salah! Itu SSR. SSG merender HTML sekali saat build time sehingga bisa langsung disajikan dari CDN.",
    },
  },
  {
    id: 211,
    part: 11,
    categoryId: "cs-engineering-craft",
    level: "Mid",
    question: "Apa itu Feature Flag (Feature Toggle) dan manfaatnya?",
    shortAnswer: "Feature Flag adalah mekanisme mengaktifkan atau mematikan fitur saat runtime tanpa perlu deploy ulang kode.",
    answer: "Feature flags memisahkan proses deployment (kode naik ke server) dari release (fitur dibuka ke pengguna). Ini memungkinkan canary rollout ke 5% user, A/B testing, dan kill-switch instan jika fitur bermasalah.",
    analogy: "Seperti sakelar lampu di rumah: kabelnya sudah terpasang di dinding, kamu tinggal menyalakan atau mematikan lampu kapan saja tanpa membongkar tembok.",
    keyTakeaway: "Jangan lupa membersihkan feature flag lama setelah fitur 100% stabil agar kode tidak penuh percabangan mati.",
    tags: ["deployment", "feature-flags", "devops"],
    source: "curated-bonus",
    trivia: {
      statement: "Feature Flag memisahkan deployment kode dari release fitur ke pengguna.",
      isTrue: true,
      explanation: "Benar! Kode bisa di-deploy dalam keadaan nonaktif lalu dinyalakan bertahap lewat konfigurasi.",
    },
  },
  {
    id: 212,
    part: 11,
    categoryId: "cs-engineering-craft",
    level: "Mid",
    question: "Apa itu DRY, KISS, dan YAGNI dalam Software Engineering?",
    shortAnswer: "DRY = jangan duplikasi logika sembarangan, KISS = jaga solusi tetap sederhana, YAGNI = jangan bangun fitur yang belum dibutuhkan sekarang.",
    answer: "Ketiga prinsip ini membantu menjaga codebase tetap ramping dan mudah dipelihara. Namun hati-hati dengan 'wrong abstraction' — sedikit duplikasi yang jelas terkadang lebih baik daripada abstraksi DRY yang dipaksakan.",
    analogy: "KISS & YAGNI seperti berkemas untuk liburan akhir pekan: bawa barang yang benar-benar dibutuhkan, bukan seluruh isi lemari.",
    keyTakeaway: "Duplikasi kecil jauh lebih murah daripada abstraksi yang salah dan kaku.",
    tags: ["clean-code", "principles", "craft"],
    source: "curated-bonus",
    trivia: {
      statement: "Prinsip YAGNI menganjurkan engineer membangun semua fitur masa depan sejak awal agar tidak perlu refactor nanti.",
      isTrue: false,
      explanation: "Salah! YAGNI (You Aren't Gonna Need It) justru melarang membangun fitur spekulatif yang belum benar-benar dibutuhkan.",
    },
  },
  {
    id: 213,
    part: 11,
    categoryId: "cs-engineering-craft",
    level: "Senior",
    question: "Apa itu Technical Debt dan bagaimana mengelolanya secara sehat?",
    shortAnswer: "Technical Debt adalah konsekuensi jangka panjang dari keputusan teknis cepat/sementara yang membuat perubahan di masa depan menjadi lebih lambat jika tidak dibayar (refactor).",
    answer: "Sama seperti utang finansial, tech debt tidak selalu buruk jika diambil secara sadar untuk mengejar momentum bisnis — asalkan dicatat, diukur dampaknya, dan dijadwalkan pelunasannya secara rutin.",
    analogy: "Seperti memasak cepat tanpa langsung mencuci panci: makanan cepat tersaji, tapi kalau panci kotor terus menumpuk, dapur akhirnya tidak bisa dipakai memasak.",
    keyTakeaway: "Komunikasikan tech debt ke product/bisnis dalam bahasa dampak (kecepatan delivery, risiko outage), bukan sekadar 'kodenya jelek'.",
    tags: ["tech-debt", "leadership", "craft"],
    source: "curated-bonus",
    trivia: {
      statement: "Semua technical debt selalu buruk dan harus dihapus hingga nol sebelum merilis produk apa pun.",
      isTrue: false,
      explanation: "Salah! Tech debt yang diambil secara sadar dan terukur bisa membantu bisnis bergerak cepat, asalkan dikelola dan dibayar berkala.",
    },
  },
  {
    id: 214,
    part: 11,
    categoryId: "cs-engineering-craft",
    level: "Senior",
    question: "Apa itu Idempotency pada Distributed Systems & Payment API?",
    shortAnswer: "Idempotency memastikan bahwa eksekusi ulang operasi yang sama (karena retry jaringan) menghasilkan efek akhir yang identik tanpa duplikasi data atau double charge.",
    answer: "Di dunia jaringan yang tidak sempurna, timeout bisa terjadi setelah server sukses memproses request. Dengan Idempotency-Key yang disimpan bersama transaksi di database, retry dari client akan mengembalikan hasil transaksi pertama.",
    analogy: "Seperti nomor resi unik pada formulir transfer: jika formulir yang sama terkirim dua kali karena sinyal jelek, bank langsung tahu itu transaksi yang sama.",
    keyTakeaway: "Setiap endpoint kritikal (pembayaran, pembuatan order) wajib dirancang idempotent di level database, bukan hanya di memori.",
    tags: ["reliability", "idempotency", "distributed"],
    source: "curated-bonus",
    trivia: {
      statement: "Pengecekan idempotency di memori aplikasi saja sudah cukup aman untuk menangani concurrent retry pada multi-instance server.",
      isTrue: false,
      explanation: "Salah! Di multi-instance server, gunakan unique constraint / atomic check di database atau shared store.",
    },
  },
  {
    id: 215,
    part: 11,
    categoryId: "cs-engineering-craft",
    level: "Senior",
    question: "Apa itu Back-of-the-Envelope Estimation dalam System Design?",
    shortAnswer: "Estimasi cepat skala sistem (QPS, storage, bandwidth, memori) menggunakan angka pendekatan sebelum menentukan arsitektur.",
    answer: "Estimasi kasar membantu menyaring desain yang tidak masuk akal sejak awal. Misalnya: 1 juta DAU dengan rata-rata 10 request/hari ≈ 10 juta req/hari ≈ ~115 QPS (rata-rata), dan peak traffic bisa 3–5× lipatnya (~500 QPS).",
    codeSnippet: `Aturan cepat:\n1 hari   ≈ 86.400 detik ≈ 10^5 detik\n1 juta req/hari ≈ 12 QPS\n1 KB × 1 juta   = 1 GB\nPeak QPS        ≈ 2x - 5x Average QPS`,
    codeLang: "text",
    analogy: "Seperti mengukur luas ruangan dengan langkah kaki sebelum membeli sofa — tidak perlu presisi milimeter, cukup untuk tahu apakah sofanya muat lewat pintu.",
    keyTakeaway: "Jangan menghafal angka mati; latih kepekaan orde besaran (ratusan vs jutaan QPS, MB vs TB).",
    tags: ["system-design", "estimation", "scalability"],
    source: "curated-bonus",
    trivia: {
      statement: "1 hari memiliki sekitar 86.400 detik (sering dibulatkan ke 100.000 detik untuk estimasi cepat QPS).",
      isTrue: true,
      explanation: "Benar! Pembulatan ke 10^5 detik membuat konversi request/hari ke QPS sangat mudah dihitung di kepala.",
    },
  },
  {
    id: 216,
    part: 11,
    categoryId: "cs-engineering-craft",
    level: "Senior",
    question: "Apa itu Consistent Hashing dan mengapa dipakai di Distributed Cache/DB?",
    shortAnswer: "Consistent Hashing memetakan server dan data ke dalam sebuah hash ring sehingga saat server ditambah atau mati, hanya sebagian kecil data yang perlu dipindahkan.",
    answer: "Dengan modulo hashing biasa (hash(key) % N), menambah 1 server mengubah hampir seluruh pemetaan key (cache miss massal!). Consistent hashing dengan virtual nodes menjaga distribusi merata dan meminimalkan perpindahan key.",
    analogy: "Seperti membagi meja bundar ke 4 pelayan: jika 1 pelayan istirahat, hanya tamu di kursinya yang diambil alih pelayan sebelah, bukan semua tamu pindah meja.",
    keyTakeaway: "Consistent hashing adalah kunci skalabilitas elastis pada Redis Cluster, Cassandra, DynamoDB, dan CDN.",
    tags: ["distributed", "hashing", "caching"],
    source: "curated-bonus",
    trivia: {
      statement: "Consistent Hashing meminimalkan jumlah key yang harus di-remap ketika jumlah node/server berubah.",
      isTrue: true,
      explanation: "Benar! Rata-rata hanya K/N key yang berpindah saat satu node ditambah atau dihapus.",
    },
  },
  {
    id: 217,
    part: 11,
    categoryId: "cs-engineering-craft",
    level: "Senior",
    question: "Apa itu Outbox Pattern dalam Event-Driven Architecture?",
    shortAnswer: "Outbox Pattern menyimpan perubahan data bisnis dan event ke tabel outbox dalam satu database transaction yang sama, lalu relay terpisah mengirim event tersebut ke message broker.",
    answer: "Masalah klasik 'dual write': update DB sukses tapi publish ke Kafka gagal (atau sebaliknya), sehingga sistem tidak konsisten. Outbox Pattern menjamin atomisitas lokal dan pengiriman minimal sekali (at-least-once) ke broker.",
    analogy: "Seperti menaruh surat yang harus dikirim di kotak 'Surat Keluar' di meja kerjamu saat itu juga — kurir kantor akan mengambil dan mengirimnya dengan pasti.",
    keyTakeaway: "Gunakan Transactional Outbox kapan pun kamu harus memperbarui database sekaligus mempublikasikan event secara andal.",
    tags: ["distributed", "outbox", "messaging"],
    source: "curated-bonus",
    trivia: {
      statement: "Outbox Pattern menyelesaikan masalah dual-write antara database dan message broker menggunakan transaksi database lokal.",
      isTrue: true,
      explanation: "Benar! Data dan event dicatat secara atomik di DB yang sama sebelum dikirim asynchronous ke broker.",
    },
  },
  {
    id: 218,
    part: 11,
    categoryId: "cs-engineering-craft",
    level: "Staff",
    question: "Apa itu RFC / Engineering Design Doc dan kapan harus menulisnya?",
    shortAnswer: "Design Doc (RFC) adalah dokumen ringkas yang memaparkan masalah, konteks, opsi solusi beserta trade-off, dan risiko sebelum tim menulis kode berskala besar.",
    answer: "Di level Senior/Staff, dampak terbesar sering datang sebelum baris kode pertama ditulis. RFC menyelaraskan tim, mengungkap blind spot arsitektur lebih awal, dan menjadi catatan sejarah mengapa keputusan teknis tertentu diambil.",
    bulletPoints: [
      "Context & Problem Statement (apa masalah bisnis/teknisnya).",
      "Goals & Non-Goals (batasan ruang lingkup).",
      "Proposed Design + Alternatives Considered (trade-off).",
      "Rollout, Observability, Security, & Rollback plan.",
    ],
    analogy: "Seperti cetak biru arsitek sebelum membangun rumah: jauh lebih murah menggeser dinding di atas kertas daripada membongkar tembok beton.",
    keyTakeaway: "Design doc yang baik selalu menyertakan bagian 'Non-Goals' dan 'Alternatif yang Ditolak' beserta alasannya.",
    tags: ["staff-eng", "rfc", "architecture"],
    source: "curated-bonus",
    trivia: {
      statement: "Bagian 'Non-Goals' dalam Engineering Design Doc berguna untuk memperjelas apa yang sengaja tidak dikerjakan agar scope tidak melebar.",
      isTrue: true,
      explanation: "Benar! Non-Goals mencegah scope creep dan menyamakan ekspektasi semua stakeholder.",
    },
  },
  {
    id: 219,
    part: 11,
    categoryId: "cs-engineering-craft",
    level: "Staff",
    question: "Apa itu Blameless Postmortem dan mengapa krusial untuk budaya engineering?",
    shortAnswer: "Blameless Postmortem adalah evaluasi insiden produksi yang berfokus pada celah sistem dan proses — bukan menyalahkan individu — agar kegagalan serupa tidak terulang.",
    answer: "Jika tim takut disalahkan, orang akan menyembunyikan masalah dan memperlambat pemulihan insiden. Dengan pendekatan blameless, engineer merasa aman mengungkap fakta, lalu tim memperkuat guardrail otomatis (CI checks, canary, alert).",
    analogy: "Dalam industri penerbangan, investigasi kecelakaan selalu mencari perbaikan prosedur dan alat kokpit agar pilot mana pun terlindungi dari kesalahan manusia.",
    keyTakeaway: "Human error adalah gejala, bukan root cause — perbaiki sistemnya agar kesalahan manusia tidak mudah menyebabkan outage.",
    tags: ["staff-eng", "postmortem", "culture"],
    source: "curated-bonus",
    trivia: {
      statement: "Blameless Postmortem berarti tidak ada akuntabilitas dan tidak perlu membuat action item perbaikan setelah outage.",
      isTrue: false,
      explanation: "Salah! Blameless tetap menuntut akuntabilitas tinggi lewat root cause analysis dan action items perbaikan sistem.",
    },
  },
  {
    id: 220,
    part: 11,
    categoryId: "cs-engineering-craft",
    level: "Staff",
    question: "Apa itu Conway's Law dan bagaimana pengaruhnya pada arsitektur software?",
    shortAnswer: "Conway's Law menyatakan bahwa struktur desain sistem yang dihasilkan organisasi cenderung mencerminkan struktur komunikasi tim di dalamnya.",
    answer: "Jika organisasi terpecah kaku antara tim Frontend, Backend, dan DBA tanpa kolaborasi erat, arsitekturnya pun akan punya banyak handoff lambat. Inverse Conway Maneuver memanfaatkan hukum ini dengan menyusun tim lintas fungsi sesuai bounded context yang diinginkan.",
    analogy: "Jika 4 tim terpisah diminta merancang compiler tanpa koordinasi intens, besar kemungkinan mereka akan menghasilkan compiler 4-pass sesuai jumlah timnya.",
    keyTakeaway: "Merancang arsitektur microservices yang sukses sering kali menuntut perubahan struktur kepemilikan tim juga.",
    tags: ["staff-eng", "architecture", "organization"],
    source: "curated-bonus",
    trivia: {
      statement: "Conway's Law menyatakan bahwa arsitektur sistem cenderung mencerminkan pola komunikasi organisasi yang membangunnya.",
      isTrue: true,
      explanation: "Benar! Karena itu desain organisasi dan desain arsitektur saling memengaruhi erat.",
    },
  },
];

const DATA_WORKFLOWS_15 = [
  {
    id: 221,
    part: 12,
    categoryId: "data-workflows-lifecycle",
    level: "Junior",
    question: "Apa itu Data Lifecycle dan tahapan utamanya?",
    shortAnswer: "Data Lifecycle adalah perjalanan penuh data dari mulai diciptakan/diambil, disimpan, diproses, digunakan, diarsipkan, hingga dihapus secara aman.",
    answer: "Memahami data lifecycle membantu engineer merancang sistem yang efisien, patuh regulasi privasi, dan tidak membengkak biaya storage-nya.",
    bulletPoints: [
      "Generation / Ingestion: data masuk dari user, API, sensor, atau DB operasional.",
      "Storage: disimpan di database, object storage (S3), atau data lake.",
      "Processing / Transformation: dibersihkan, divalidasi, diagregasi.",
      "Serving / Consumption: dipakai oleh aplikasi, dashboard BI, atau model ML.",
      "Archival & Retention / Deletion: dipindahkan ke cold storage lalu dihapus sesuai TTL/kebijakan privasi.",
    ],
    analogy: "Seperti siklus bahan makanan di restoran: belanja bahan (ingestion), masuk kulkas (storage), dimasak (transform), disajikan ke meja (serving), lalu sisa dibuang sesuai tanggal kedaluwarsa (retention/deletion).",
    keyTakeaway: "Data tanpa kebijakan archival dan deletion akan menjadi liabilitas biaya sekaligus risiko kepatuhan privasi.",
    tags: ["data-lifecycle", "data-eng", "architecture"],
    source: "curated-bonus",
    trivia: {
      statement: "Data Lifecycle berakhir begitu data berhasil disimpan ke dalam database produksi.",
      isTrue: false,
      explanation: "Salah! Data lifecycle mencakup seluruh siklus hingga transformasi, konsumsi, pengarsipan (archival), dan penghapusan aman (deletion).",
    },
  },
  {
    id: 222,
    part: 12,
    categoryId: "data-workflows-lifecycle",
    level: "Junior",
    question: "Apa perbedaan ETL dan ELT?",
    shortAnswer: "ETL melakukan transformasi data sebelum dimuat ke storage tujuan, sedangkan ELT memuat data mentah dulu ke warehouse/lake lalu mentransformasinya di sana.",
    answer: "ETL (Extract, Transform, Load) cocok ketika data harus dibersihkan atau disamarkan (mis. hapus PII) sebelum masuk sistem tujuan. ELT (Extract, Load, Transform) populer di era cloud warehouse modern (BigQuery, Snowflake) karena compute-nya elastis dan data mentah tetap terjaga untuk reprocessing.",
    analogy: "ETL seperti mencuci dan memotong sayur di pasar sebelum dibawa pulang; ELT seperti membawa pulang semua belanjaan ke dapur besar lalu mengolahnya sesuai resep yang dibutuhkan hari itu.",
    keyTakeaway: "ELT memberi fleksibilitas menyimpan raw data, tetapi tetap perhatikan PII masking sebelum data mentah terekspos luas.",
    tags: ["etl", "elt", "data-pipeline"],
    source: "curated-bonus",
    trivia: {
      statement: "Pada pendekatan ELT, data ditransformasi terlebih dahulu di server staging sebelum dimuat ke data warehouse.",
      isTrue: false,
      explanation: "Salah! Itu ETL. Pada ELT, data mentah di-Load dulu ke target warehouse/lake, baru di-Transform di dalamnya.",
    },
  },
  {
    id: 223,
    part: 12,
    categoryId: "data-workflows-lifecycle",
    level: "Junior",
    question: "Apa perbedaan OLTP dan OLAP?",
    shortAnswer: "OLTP dioptimalkan untuk transaksi operasional harian yang cepat dan banyak (row-based), sedangkan OLAP dioptimalkan untuk query analitik agregasi data besar (columnar).",
    answer: "Menjalankan query analitik berat (misalnya rekap penjualan 5 tahun) langsung di database OLTP produksi dapat mengunci tabel dan melumpuhkan aplikasi user. Karena itu, data biasanya dialirkan ke sistem OLAP terpisah.",
    bulletPoints: [
      "OLTP (PostgreSQL, MySQL): banyak INSERT/UPDATE kecil, latency milidetik.",
      "OLAP (BigQuery, ClickHouse, Snowflake): scan jutaan baris pada kolom tertentu untuk agregasi.",
    ],
    analogy: "OLTP seperti mesin kasir toko yang melayani transaksi cepat satu per satu; OLAP seperti ruang akuntansi pusat yang menganalisis tren penjualan seluruh cabang setahun terakhir.",
    keyTakeaway: "Pisahkan beban kerja OLAP dari database OLTP produksi agar performa aplikasi pengguna tidak terganggu.",
    tags: ["oltp", "olap", "database"],
    source: "curated-bonus",
    trivia: {
      statement: "Database OLAP umumnya menggunakan penyimpanan berbasis kolom (columnar) agar agregasi analitik sangat cepat.",
      isTrue: true,
      explanation: "Benar! Columnar storage hanya membaca kolom yang dibutuhkan query dan punya rasio kompresi tinggi.",
    },
  },
  {
    id: 224,
    part: 12,
    categoryId: "data-workflows-lifecycle",
    level: "Mid",
    question: "Apa perbedaan Batch Processing dan Stream Processing?",
    shortAnswer: "Batch memproses kumpulan data secara berkala dalam potongan besar (mis. tiap jam/hari), sedangkan Stream memproses data secara kontinu segera setelah event tiba.",
    answer: "Batch lebih sederhana, murah, dan mudah di-debug untuk laporan harian atau billing bulanan. Stream diperlukan saat latency rendah krusial, seperti deteksi fraud kartu kredit, live pricing, atau real-time alerting.",
    analogy: "Batch seperti mencuci baju seminggu sekali saat keranjang penuh; Stream seperti langsung mencuci cangkir kopi tiap kali selesai dipakai.",
    keyTakeaway: "Mulailah dengan Batch jika kebutuhan bisnis cukup dengan delay menit/jam — Stream jauh lebih kompleks secara operasional.",
    tags: ["batch", "streaming", "data-pipeline"],
    source: "curated-bonus",
    trivia: {
      statement: "Stream processing selalu lebih murah dan lebih sederhana dioperasikan dibanding batch processing untuk semua kasus.",
      isTrue: false,
      explanation: "Salah! Stream processing lebih kompleks (state management, late events, backpressure) dan biasanya lebih mahal dibanding batch.",
    },
  },
  {
    id: 225,
    part: 12,
    categoryId: "data-workflows-lifecycle",
    level: "Mid",
    question: "Apa itu CDC (Change Data Capture)?",
    shortAnswer: "CDC adalah teknik menangkap setiap perubahan (INSERT, UPDATE, DELETE) di database secara real-time dari transaction log (WAL/binlog) lalu mengalirkannya ke sistem hilir.",
    answer: "Dengan tools seperti Debezium, aplikasi tidak perlu melakukan polling berat ke tabel produksi atau menulis dual-write manual. Setiap perubahan row otomatis menjadi stream event yang andal untuk sinkronisasi search index, cache, atau data warehouse.",
    analogy: "Daripada menanyakan isi seluruh buku kas setiap jam, CDC cukup menyalin tiap baris baru yang ditulis di catatan transaksi (WAL) secara langsung.",
    keyTakeaway: "Log-based CDC meminimalkan beban query ke database produksi dibanding polling berkala.",
    tags: ["cdc", "streaming", "database"],
    source: "curated-bonus",
    trivia: {
      statement: "Log-based CDC membaca transaction log database (seperti WAL/binlog) sehingga tidak membebani tabel produksi dengan query polling berat.",
      isTrue: true,
      explanation: "Benar! Membaca log transaksi jauh lebih ringan dan akurat, termasuk menangkap operasi DELETE.",
    },
  },
  {
    id: 226,
    part: 12,
    categoryId: "data-workflows-lifecycle",
    level: "Mid",
    question: "Apa itu Medallion Architecture (Bronze, Silver, Gold)?",
    shortAnswer: "Pola pengorganisasian lapisan data dalam data lakehouse: Bronze (mentah apa adanya), Silver (bersih & terstandar), dan Gold (siap pakai untuk analitik/bisnis).",
    answer: "Pemisahan lapisan ini membuat pipeline mudah diaudit dan diulang (reprocess) tanpa mengambil ulang dari sumber asli jika ada bug pada logika bisnis di lapisan hilir.",
    bulletPoints: [
      "Bronze: raw ingestion, append-only, persis seperti sumber.",
      "Silver: deduplikasi, validasi tipe data, join antar-entitas.",
      "Gold: tabel agregasi KPI bisnis, siap dikonsumsi BI/ML.",
    ],
    analogy: "Seperti pengolahan kopi: Bronze = biji mentah dari kebun, Silver = biji sudah disortir dan disangrai, Gold = secangkir espresso siap diminum pelanggan.",
    keyTakeaway: "Jangan pernah memodifikasi lapisan Bronze — ia adalah jaring pengamanmu saat perlu melakukan backfill ulang.",
    tags: ["lakehouse", "medallion", "data-modeling"],
    source: "curated-bonus",
    trivia: {
      statement: "Lapisan Bronze dalam Medallion Architecture berisi tabel agregasi final yang sudah dibersihkan khusus untuk dashboard eksekutif.",
      isTrue: false,
      explanation: "Salah! Itu lapisan Gold. Bronze menyimpan data mentah (raw) apa adanya dari sumber.",
    },
  },
  {
    id: 227,
    part: 12,
    categoryId: "data-workflows-lifecycle",
    level: "Mid",
    question: "Apa itu DAG Orchestration (seperti Airflow / Dagster) dalam Data Workflow?",
    shortAnswer: "DAG (Directed Acyclic Graph) mendefinisikan urutan task data dan dependensinya tanpa siklus, sehingga orchestrator bisa menjadwalkan, retry, dan memantau alur pipeline secara otomatis.",
    answer: "Orchestrator menangani hal-hal krusial yang rawan gagal jika hanya memakai cron biasa: dependency antar-job, retry dengan backoff, alerting saat gagal, dan visualisasi status eksekusi.",
    analogy: "Seperti resep bertahap yang jelas: kamu tidak bisa memanggang kue sebelum adonan dicampur, dan orchestrator memastikan tiap langkah berjalan di urutan yang benar.",
    keyTakeaway: "Cron cukup untuk 1 script sederhana; begitu job saling bergantung dan butuh retry/backfill, gunakan DAG orchestrator.",
    tags: ["orchestration", "dag", "airflow"],
    source: "curated-bonus",
    trivia: {
      statement: "DAG (Directed Acyclic Graph) mengizinkan task A bergantung pada B sekaligus B bergantung kembali pada A membentuk lingkaran.",
      isTrue: false,
      explanation: "Salah! 'Acyclic' berarti tidak boleh ada siklus/lingkaran agar urutan eksekusi selalu deterministik.",
    },
  },
  {
    id: 228,
    part: 12,
    categoryId: "data-workflows-lifecycle",
    level: "Mid",
    question: "Apa itu Idempotent Pipeline dan Backfill dalam Data Engineering?",
    shortAnswer: "Pipeline idempotent menghasilkan output yang sama persis meski dijalankan ulang untuk rentang waktu yang sama, sehingga proses backfill (memproses ulang data masa lalu) aman dari duplikasi.",
    answer: "Jika job tanggal 10 Januari gagal di tengah jalan atau ada revisi rumus metrik, engineer menjalankan backfill. Tanpa idempotency (misalnya memakai INSERT tanpa overwrite partisi/upsert), data akan terhitung ganda.",
    analogy: "Seperti menimpa ulang file laporan bulan Januari (overwrite partition) alih-alih terus menempelkan baris baru di bawah laporan yang sudah ada.",
    keyTakeaway: "Desain setiap batch job dengan pola overwrite-partition atau merge/upsert berdasarkan tanggal partisi agar selalu aman di-rerun.",
    tags: ["idempotency", "backfill", "data-pipeline"],
    source: "curated-bonus",
    trivia: {
      statement: "Pipeline data yang idempotent aman dijalankan ulang (backfill) pada partisi tanggal yang sama tanpa menghasilkan data duplikat.",
      isTrue: true,
      explanation: "Benar! Dengan overwrite partisi atau upsert, hasil akhirnya selalu konsisten meski dijalankan berkali-kali.",
    },
  },
  {
    id: 229,
    part: 12,
    categoryId: "data-workflows-lifecycle",
    level: "Mid",
    question: "Apa perbedaan Data Warehouse, Data Lake, dan Data Lakehouse?",
    shortAnswer: "Data Warehouse menyimpan data terstruktur untuk BI cepat, Data Lake menyimpan segala format data mentah murah di object storage, dan Lakehouse menggabungkan keduanya dengan transaksi ACID.",
    answer: "Format tabel terbuka seperti Apache Iceberg dan Delta Lake membawa fitur ACID, time-travel, dan schema enforcement ke atas object storage murah (S3/GCS), melahirkan arsitektur Lakehouse.",
    analogy: "Data Warehouse seperti perpustakaan rapi berkatalog; Data Lake seperti gudang kontainer besar untuk segala barang; Lakehouse adalah gudang besar yang punya sistem katalog dan transaksi seakurat perpustakaan.",
    keyTakeaway: "Lakehouse mengurangi duplikasi data antara tim analytics (BI) dan tim machine learning.",
    tags: ["data-warehouse", "data-lake", "lakehouse"],
    source: "curated-bonus",
    trivia: {
      statement: "Data Lakehouse menggabungkan penyimpanan murah ala Data Lake dengan dukungan transaksi ACID dan manajemen schema ala Data Warehouse.",
      isTrue: true,
      explanation: "Benar! Teknologi seperti Apache Iceberg dan Delta Lake memungkinkan hal ini.",
    },
  },
  {
    id: 230,
    part: 12,
    categoryId: "data-workflows-lifecycle",
    level: "Senior",
    question: "Apa itu Schema Evolution dan Backward/Forward Compatibility?",
    shortAnswer: "Schema Evolution adalah kemampuan mengubah struktur data (mis. menambah kolom) dari waktu ke waktu tanpa merusak producer maupun consumer yang sudah berjalan.",
    answer: "Dalam sistem event atau tabel analitik jangka panjang, schema pasti berubah. Backward compatibility berarti consumer versi baru tetap bisa membaca data lama; Forward compatibility berarti consumer versi lama tetap bisa membaca data baru (mis. mengabaikan field opsional baru).",
    bulletPoints: [
      "Aman: menambah field opsional dengan nilai default.",
      "Berbahaya (breaking): menghapus field wajib, mengganti tipe data, atau mengubah makna kolom.",
    ],
    analogy: "Seperti formulir pendaftaran baru yang menambah kolom opsional 'Media Sosial' — formulir lama tetap valid dibaca oleh sistem baru.",
    keyTakeaway: "Gunakan Schema Registry (Avro/Protobuf/JSON Schema) untuk mencegah breaking change masuk ke stream produksi.",
    tags: ["schema-evolution", "data-contracts", "streaming"],
    source: "curated-bonus",
    trivia: {
      statement: "Mengubah tipe kolom dari string menjadi integer secara langsung pada event stream yang aktif adalah perubahan yang backward-compatible.",
      isTrue: false,
      explanation: "Salah! Mengubah tipe data kolom secara langsung adalah breaking change yang dapat merusak consumer lama.",
    },
  },
  {
    id: 231,
    part: 12,
    categoryId: "data-workflows-lifecycle",
    level: "Senior",
    question: "Apa itu Data Contract dan mengapa penting antar tim Backend & Data?",
    shortAnswer: "Data Contract adalah kesepakatan eksplisit (sering tervalidasi otomatis di CI) mengenai schema, semantik, SLA freshness, dan kualitas data antara producer dan consumer.",
    answer: "Tanpa data contract, tim backend bisa mengubah nama kolom database tanpa sadar telah mematahkan 15 dashboard finance dan model ML di hilir. Data contract menjadikan data sebagai produk dengan API yang jelas.",
    analogy: "Sama seperti kontrak OpenAPI/Swagger di REST API, tapi berlaku untuk tabel dan event stream yang dikonsumsi tim data.",
    keyTakeaway: "Geser validasi kualitas data ke hulu (shift-left) agar data rusak tidak sempat mencemari laporan bisnis.",
    tags: ["data-contracts", "governance", "data-eng"],
    source: "curated-bonus",
    trivia: {
      statement: "Data Contract membantu mencegah perubahan diam-diam di sisi producer merusak pipeline dan dashboard di sisi consumer.",
      isTrue: true,
      explanation: "Benar! Kontrak menetapkan schema, semantik, dan ekspektasi kualitas secara eksplisit.",
    },
  },
  {
    id: 232,
    part: 12,
    categoryId: "data-workflows-lifecycle",
    level: "Senior",
    question: "Apa itu Data Lineage dan Data Observability?",
    shortAnswer: "Data Lineage memetakan asal-usul dan aliran transformasi data dari hulu ke hilir, sedangkan Data Observability memantau kesehatan data (freshness, volume, schema, anomaly).",
    answer: "Ketika angka revenue di dashboard terlihat aneh, lineage langsung menunjukkan tabel sumber dan job mana yang menyuplai angka tersebut, sehingga root cause ditemukan dalam menit bukan hari.",
    bulletPoints: [
      "Freshness: apakah data terbaru sudah tiba tepat waktu?",
      "Volume: apakah jumlah baris mendadak turun drastis atau melonjak?",
      "Completeness & Null rate: apakah kolom penting tiba-tiba kosong?",
    ],
    analogy: "Data Lineage seperti label rantai pasok makanan ('dari kebun A → pabrik B → toko C'); Data Observability seperti uji kualitas rutin di tiap titik.",
    keyTakeaway: "Pipeline yang 'sukses hijau' secara teknis tetap bisa menghasilkan data kosong atau salah — pantau kualitas datanya, bukan hanya status job-nya.",
    tags: ["lineage", "data-observability", "quality"],
    source: "curated-bonus",
    trivia: {
      statement: "Jika status eksekusi job Airflow berwarna hijau (success), maka data yang dihasilkan dijamin akurat dan lengkap.",
      isTrue: false,
      explanation: "Salah! Job bisa sukses secara kode tapi menghasilkan 0 baris atau nilai null karena masalah di sumber — itulah mengapa Data Observability diperlukan.",
    },
  },
  {
    id: 233,
    part: 12,
    categoryId: "data-workflows-lifecycle",
    level: "Senior",
    question: "Apa itu Event Time vs Processing Time dan Watermarking pada Streaming?",
    shortAnswer: "Event Time adalah waktu kejadian sebenarnya terjadi di sumber, Processing Time adalah waktu saat server memprosesnya, dan Watermark menandai batas kapan sistem menganggap data terlambat sudah selesai.",
    answer: "Di dunia nyata, HP pengguna bisa offline 10 menit lalu baru mengirim event. Jika kita mengagregasi berdasarkan Processing Time, statistik jam kejadian akan meleset. Watermark menyeimbangkan antara akurasi (menunggu late events) dan latency hasil.",
    analogy: "Event Time = tanggal surat dicap pos; Processing Time = tanggal surat sampai di mejamu; Watermark = batas waktu kamu menunggu kiriman susulan sebelum menutup rekap harian.",
    keyTakeaway: "Untuk analitik akurat pada stream, selalu agregasi berdasarkan Event Time dengan strategi penanganan late-arriving data.",
    tags: ["streaming", "watermark", "distributed"],
    source: "curated-bonus",
    trivia: {
      statement: "Event Time selalu identik dengan Processing Time karena jaringan internet tidak pernah mengalami delay.",
      isTrue: false,
      explanation: "Salah! Jaringan bisa delay atau perangkat offline, sehingga Processing Time sering lebih lambat daripada Event Time.",
    },
  },
  {
    id: 234,
    part: 12,
    categoryId: "data-workflows-lifecycle",
    level: "Mid",
    question: "Apa itu Partitioning dan Clustering/Sorting pada Storage Analitik (Parquet/Iceberg)?",
    shortAnswer: "Partitioning membagi file data ke folder berdasarkan kolom tertentu (mis. tanggal), sedangkan Clustering mengurutkan data di dalam file agar query hanya membaca sebagian kecil data (partition pruning).",
    answer: "Menyimpan 10 TB log dalam satu folder membuat setiap query memindai seluruh 10 TB (mahal dan lambat). Dengan partitioning `dt=2026-12-21` dan format columnar Parquet, query harian cukup membaca beberapa MB saja.",
    analogy: "Partitioning seperti memisahkan map arsip ke lemari berdasarkan tahun & bulan; Clustering seperti mengurutkan dokumen di dalam map berdasarkan abjad nama pelanggan.",
    keyTakeaway: "Hindari over-partitioning (terlalu banyak file super kecil / small file problem) — pilih partition key dengan kardinalitas wajar seperti tanggal.",
    tags: ["parquet", "partitioning", "performance"],
    source: "curated-bonus",
    trivia: {
      statement: "Membuat partisi berdasarkan user_id yang memiliki jutaan nilai unik di data lake biasanya praktik terbaik karena menghasilkan jutaan file kecil.",
      isTrue: false,
      explanation: "Salah! Itu menyebabkan 'small file problem' yang merusak performa. Gunakan kolom berkardinalitas rendah/sedang seperti tanggal untuk partisi.",
    },
  },
  {
    id: 235,
    part: 12,
    categoryId: "data-workflows-lifecycle",
    level: "Staff",
    question: "Bagaimana mengelola Data Retention, Tiered Storage, dan Hak Hapus (GDPR/UU PDP)?",
    shortAnswer: "Terapkan kebijakan TTL otomatis (Hot → Warm → Cold/Archive → Delete), pisahkan/enkripsi data PII, dan siapkan alur penghapusan atau anonimisasi (crypto-shredding) saat user meminta hapus data.",
    answer: "Di skala produksi, menyimpan semua data selamanya mahal dan melanggar regulasi privasi. Crypto-shredding (mengenkripsi PII tiap user dengan kunci unik, lalu menghapus kuncinya saat user keluar) memudahkan pemenuhan hak hapus bahkan pada backup atau data lake immutable.",
    analogy: "Seperti menyimpan dokumen aktif di meja (Hot), arsip tahun lalu di lemari gudang (Cold), dan mencacah dokumen yang sudah lewat masa simpannya secara otomatis.",
    keyTakeaway: "Rancang klasifikasi PII dan kebijakan retention sejak hari pertama — merapikannya setelah data menyebar ke 50 tabel jauh lebih mahal.",
    tags: ["governance", "privacy", "data-lifecycle"],
    source: "curated-bonus",
    trivia: {
      statement: "Crypto-shredding memungkinkan pemenuhan permintaan penghapusan data pribadi pada storage immutable dengan cara menghapus kunci enkripsi spesifik milik user tersebut.",
      isTrue: true,
      explanation: "Benar! Tanpa kuncinya, data terenkripsi tidak lagi dapat dibaca sehingga efektif terhapus secara kriptografis.",
    },
  },
];

const ADVANCED_30 = [
  {
    id: 236,
    part: 5,
    categoryId: "database-sql",
    level: "Advanced",
    question: "Apa trade-off arsitektur B-Tree vs LSM-Tree pada storage engine database?",
    shortAnswer: "B-Tree unggul untuk read cepat dan update in-place (PostgreSQL/MySQL), sedangkan LSM-Tree unggul untuk write throughput sangat tinggi lewat append-only MemTable & SSTable (RocksDB/Cassandra) dengan biaya compaction.",
    answer: "B-Tree memodifikasi halaman disk 4KB–16KB secara in-place sehingga random write bisa memicu write amplification dan page split, tetapi lookup/range scan sangat prediktif. LSM-Tree mengubah random write menjadi sequential append (WAL + MemTable → SSTable immutable) sehingga write sangat kencang, namun read harus mengecek beberapa level SSTable (dibantu Bloom Filter) dan background compaction memakan CPU/I/O.",
    bulletPoints: [
      "B-Tree: read latency rendah & stabil, cocok untuk OLTP read-heavy / update-in-place.",
      "LSM-Tree: write throughput tinggi & kompresi bagus, cocok untuk time-series, log, write-heavy KV.",
      "Waspadai compaction stall pada LSM-Tree yang bisa menyebabkan lonjakan P99 latency.",
    ],
    analogy: "B-Tree seperti langsung menyelipkan kartu nama baru ke urutan abjad di laci arsip; LSM-Tree seperti menumpuk nota harian di kotak masuk dulu, lalu merapikannya ke lemari besar secara berkala di malam hari.",
    keyTakeaway: "Pilih storage engine sesuai pola dominan workload (read-heavy vs write-heavy) dan pahami biaya background compaction.",
    tags: ["database-internals", "b-tree", "lsm-tree"],
    source: "curated-bonus",
    trivia: {
      statement: "LSM-Tree mengubah random write menjadi sequential append ke MemTable dan SSTable immutable sehingga sangat cepat untuk workload write-heavy.",
      isTrue: true,
      explanation: "Benar! Trade-off-nya adalah read amplification (dibantu Bloom Filter) dan beban background compaction.",
    },
  },
  {
    id: 237,
    part: 5,
    categoryId: "database-sql",
    level: "Advanced",
    question: "Bagaimana cara kerja MVCC di PostgreSQL dan mengapa table bloat & transaction ID wraparound bisa terjadi?",
    shortAnswer: "MVCC di PostgreSQL menyimpan versi row lama (dead tuples) agar reader tidak memblokir writer, tetapi dead tuples menumpuk jadi bloat jika autovacuum kalah cepat dan XID 32-bit bisa wraparound jika tidak di-freeze.",
    answer: "Saat UPDATE atau DELETE terjadi di Postgres, row lama tidak langsung dihapus dari page — ia hanya ditandai dengan `xmax` agar transaksi concurrent lain tetap melihat snapshot konsisten. Autovacuum bertugas membersihkan dead tuples dan melakukan freeze XID. Long-running transaction mencegah vacuum membersihkan tuple yang lebih baru darinya, memicu bloat parah dan degradasi index scan.",
    analogy: "MVCC seperti menyimpan draf lama dokumen agar orang yang sedang membacanya tidak terganggu saat kamu mengedit; Vacuum adalah petugas kebersihan yang membuang draf lama setelah tidak ada lagi yang membacanya.",
    keyTakeaway: "Pantau dead tuples, long-running idle-in-transaction sessions, dan age(datfrozenxid) pada cluster Postgres produksi.",
    tags: ["postgres", "mvcc", "internals"],
    source: "curated-bonus",
    trivia: {
      statement: "Long-running transaction di PostgreSQL tidak berpengaruh pada kemampuan autovacuum membersihkan dead tuples.",
      isTrue: false,
      explanation: "Salah! Transaksi yang terbuka lama menahan horizon visibility sehingga autovacuum tidak bisa menghapus dead tuples baru, memicu table bloat.",
    },
  },
  {
    id: 238,
    part: 5,
    categoryId: "database-sql",
    level: "Advanced",
    question: "Bagaimana Write-Ahead Log (WAL), fsync, dan Group Commit menjamin Durability tanpa menghancurkan throughput?",
    shortAnswer: "Database menulis perubahan ke sequential WAL dan memanggil fsync sebelum mengembalikan COMMIT, lalu menggabungkan beberapa transaksi concurrent dalam satu kali fsync (group commit) agar throughput tetap tinggi.",
    answer: "Menulis langsung ke data page yang tersebar di disk sangat lambat dan rentan corrupt jika listrik mati di tengah jalan. Dengan WAL, cukup sequential write + fsync; jika server crash, database melakukan redo dari WAL. Group commit membatch beberapa commit yang tiba bersamaan ke dalam satu disk flush sehingga biaya latency fsync teramortisasi.",
    analogy: "Seperti mencatat pesanan di buku kasir urut (cepat) sebelum memperbarui buku stok di gudang — dan menyobek 5 struk dalam satu tarikan printer sekaligus (group commit).",
    keyTakeaway: "Mematikan synchronous_commit/fsync menaikkan throughput drastis tetapi membuka risiko kehilangan transaksi terakhir saat OS crash.",
    tags: ["wal", "durability", "storage"],
    source: "curated-bonus",
    trivia: {
      statement: "Group commit menggabungkan beberapa transaksi yang commit bersamaan ke dalam satu operasi fsync ke disk untuk meningkatkan throughput.",
      isTrue: true,
      explanation: "Benar! Ini mengurangi bottleneck I/O disk tanpa mengorbankan durability.",
    },
  },
  {
    id: 239,
    part: 8,
    categoryId: "distributed-systems",
    level: "Advanced",
    question: "Bagaimana algoritma konsensus Raft mencegah split-brain dan menjamin linearizability?",
    shortAnswer: "Raft menggunakan term number monotonik dan mayoritas kuorum (N/2 + 1) untuk pemilihan leader serta replikasi log, sehingga mustahil ada dua leader aktif dengan kuorum sah pada term yang sama.",
    answer: "Setiap operasi write harus direplikasi ke mayoritas node sebelum di-commit. Jika network partition membelah cluster 5 node menjadi 3 dan 2, hanya sisi berisi 3 node (kuorum) yang bisa memilih leader dan menerima write. Sisi minoritas (2 node) gagal mencapai kuorum sehingga split-brain dicegah.",
    bulletPoints: [
      "Cluster 3 node tahan 1 node mati; 5 node tahan 2 node mati.",
      "Cluster genap (mis. 4 node) punya toleransi kegagalan sama dengan 3 node (tetap butuh 3 suara untuk kuorum).",
      "Read dari follower berisiko stale kecuali memakai ReadIndex atau Lease Read.",
    ],
    analogy: "Seperti rapat parlemen yang butuh suara mayoritas (>50%) untuk mengesahkan undang-undang — dua kelompok terpisah tidak mungkin sama-sama punya >50% suara di saat yang sama.",
    keyTakeaway: "Selalu jalankan cluster Raft/etcd/Consul dengan jumlah node ganjil (3 atau 5) lintas availability zone.",
    tags: ["raft", "consensus", "distributed"],
    source: "curated-bonus",
    trivia: {
      statement: "Cluster Raft dengan 4 node mampu bertahan dari 2 kegagalan node sekaligus, lebih kuat daripada cluster 3 node.",
      isTrue: false,
      explanation: "Salah! Kuorum dari 4 adalah 3, jadi 4 node hanya tahan 1 kegagalan (sama dengan 3 node). Untuk tahan 2 kegagalan butuh 5 node.",
    },
  },
  {
    id: 240,
    part: 8,
    categoryId: "distributed-systems",
    level: "Advanced",
    question: "Mengapa distributed lock saja (seperti Redis SETNX/Redlock) tidak cukup aman, dan bagaimana Fencing Token menyelesaikannya?",
    shortAnswer: "GC pause atau network delay bisa membuat pemegang lock lama bangun setelah TTL lock kedaluwarsa lalu menimpa data; Fencing Token (nomor urut monotonik yang dicek oleh storage) menolak write dari pemegang lock usang.",
    answer: "Client A memperoleh lock (TTL 10s), lalu terkena GC pause 15 detik. Lock kedaluwarsa, Client B mengambil lock dan menulis data baru. Saat Client A bangun, ia merasa masih memegang lock dan menimpa data B! Dengan fencing token (mis. A dapat token #33, B dapat token #34), storage menolak write dari token #33 karena sudah melihat token #34.",
    analogy: "Seperti kartu akses kamar hotel: begitu tamu baru check-in dengan kartu generasi #34, pintu otomatis memblokir kartu lama #33 milik tamu sebelumnya.",
    keyTakeaway: "Untuk correctness (bukan sekadar efisiensi), validasi fencing token wajib dilakukan di resource/storage tujuan, bukan hanya percaya pada lock service.",
    tags: ["distributed-lock", "fencing-token", "correctness"],
    source: "curated-bonus",
    trivia: {
      statement: "Distributed lock dengan TTL di Redis sudah menjamin 100% tidak akan ada dua client menulis bersamaan meski terjadi GC pause panjang.",
      isTrue: false,
      explanation: "Salah! Client yang terkena GC pause bisa bangun setelah TTL habis dan tetap menulis; dibutuhkan fencing token yang diverifikasi oleh storage.",
    },
  },
  {
    id: 241,
    part: 8,
    categoryId: "distributed-systems",
    level: "Advanced",
    question: "Apa kelemahan Two-Phase Commit (2PC) dibanding Saga dan TCC (Try-Confirm-Cancel)?",
    shortAnswer: "2PC bersifat blocking (jika coordinator crash saat fase prepare, participant menahan lock tanpa batas), sedangkan Saga & TCC menghindari distributed lock dengan trade-off tidak adanya isolasi ACID penuh.",
    answer: "Pada 2PC, seluruh participant mengunci resource selama fase prepare sampai coordinator mengirim commit/abort — buruk untuk latency dan availability lintas microservices. Saga memecahnya jadi transaksi lokal + compensating action (tetapi dirty read/anomaly bisa terlihat sebelum kompensasi). TCC menambahkan fase Try (reservasi stok/saldo) agar konflik berkurang sebelum Confirm/Cancel.",
    analogy: "2PC seperti semua tamu restoran harus diam memegang garpu sampai manajer selesai mengecek semua dapur; TCC seperti memesan meja (Try) lalu konfirmasi datang (Confirm) atau batal (Cancel).",
    keyTakeaway: "Hindari 2PC lintas microservices ber-latency tinggi; gunakan Outbox + Saga/TCC dan rancang kompensasi yang idempotent.",
    tags: ["2pc", "saga", "tcc"],
    source: "curated-bonus",
    trivia: {
      statement: "Two-Phase Commit (2PC) bersifat non-blocking sehingga participant langsung melepas lock otomatis jika coordinator mati di fase prepare.",
      isTrue: false,
      explanation: "Salah! 2PC adalah blocking protocol — jika coordinator crash setelah participant vote YES, participant harus menahan lock menunggu keputusan.",
    },
  },
  {
    id: 242,
    part: 8,
    categoryId: "distributed-systems",
    level: "Advanced",
    question: "Mengapa wall clock (NTP) tidak bisa diandalkan untuk mengurutkan event di distributed system, dan apa peran HLC / Vector Clock?",
    shortAnswer: "Jam fisik antar server bisa meleset (clock skew) atau mundur saat sinkronisasi NTP; Logical/Vector Clock dan Hybrid Logical Clock (HLC) melacak hubungan sebab-akibat (causality) secara deterministik.",
    answer: "Strategi Last-Write-Wins (LWW) berbasis timestamp NTP bisa diam-diam membuang data lebih baru jika jam server pengirim sedikit lebih lambat. Vector Clock mendeteksi konflik concurrent secara akurat, sementara HLC (dipakai di CockroachDB/YugabyteDB) menggabungkan waktu fisik + counter logis agar tetap dekat dengan wall clock namun menjaga ordering kausal.",
    analogy: "Seperti dua cabang toko dengan jam dinding yang selisih 3 detik — kamu tidak bisa tahu nota mana terjadi duluan hanya dari jam dinding, melainkan dari nomor urut berantai antar-transaksi.",
    keyTakeaway: "Jangan pernah memakai timestamp lokal client/server sebagai satu-satunya penentu urutan transaksi kritikal.",
    tags: ["clocks", "hlc", "distributed"],
    source: "curated-bonus",
    trivia: {
      statement: "Sinkronisasi NTP menjamin jam fisik seluruh server di data center selalu identik sampai tingkat mikrodetik tanpa pernah mundur.",
      isTrue: false,
      explanation: "Salah! NTP tetap memiliki clock skew (bisa puluhan milidetik) dan bahkan bisa melompat mundur (step adjustment).",
    },
  },
  {
    id: 243,
    part: 8,
    categoryId: "distributed-systems",
    level: "Advanced",
    question: "Apa itu CRDT (Conflict-Free Replicated Data Types) dan kapan dipakai dibanding Consensus (Raft)?",
    shortAnswer: "CRDT adalah struktur data yang secara matematis dijamin konvergen ke state identik saat digabungkan (merge) dalam urutan apa pun tanpa koordinasi pusat — ideal untuk offline-first & kolaborasi real-time.",
    answer: "Operasi merge pada state-based CRDT bersifat komutatif, asosiatif, dan idempotent (semilattice). Contohnya G-Counter, PN-Counter, LWW-Element-Set, atau RGA/Yjs untuk rich-text editing. Berbeda dengan Raft yang butuh kuorum online, CRDT mengutamakan Availability & local-first UX, meski tidak cocok untuk invariant ketat seperti 'saldo tidak boleh negatif'.",
    analogy: "Seperti dua orang mencatat jumlah pengunjung di dua pintu masuk berbeda: cukup menjumlahkan angka masing-masing saat bertemu (G-Counter) tanpa harus telepon tiap 1 orang masuk.",
    keyTakeaway: "Gunakan CRDT untuk kolaborasi offline-first (Figma, Notion, shopping cart); gunakan konsensus/DB transaksi untuk invariant keuangan ketat.",
    tags: ["crdt", "eventual-consistency", "distributed"],
    source: "curated-bonus",
    trivia: {
      statement: "CRDT sangat cocok untuk menjaga invariant ketat seperti mencegah saldo rekening bank menjadi negatif tanpa koordinasi antar-node.",
      isTrue: false,
      explanation: "Salah! Menjaga invariant lintas node (seperti saldo >= 0) membutuhkan koordinasi/konsensus; CRDT unggul untuk state yang selalu bisa di-merge tanpa konflik.",
    },
  },
  {
    id: 244,
    part: 7,
    categoryId: "system-design",
    level: "Advanced",
    question: "Apa itu Cache Stampede (Thundering Herd) dan bagaimana Singleflight / Probabilistic Early Expiration mencegahnya?",
    shortAnswer: "Cache Stampede terjadi saat key populer kedaluwarsa dan ribuan request serentak menghantam database; Singleflight menggabungkan request identik yang sedang berjalan jadi 1 query DB saja.",
    answer: "Ketika 10.000 RPS mengakses key yang baru expired, semua thread mengalami cache miss bersamaan dan mengeksekusi query berat ke DB hingga DB tumbang. Mitigasinya: (1) Request Coalescing / Singleflight (hanya 1 goroutine/worker yang query DB, sisanya menunggu hasil yang sama), (2) Probabilistic Early Expiration (XFetch) untuk refresh sebelum TTL habis, dan (3) Jitter pada TTL.",
    analogy: "Daripada 500 orang serentak berlari ke dapur menanyakan apakah nasi goreng sudah matang, satu perwakilan saja yang mengecek lalu mengumumkan hasilnya ke semua orang (Singleflight).",
    keyTakeaway: "Selalu tambahkan TTL jitter dan pertimbangkan request coalescing (Singleflight) pada endpoint ber-traffic tinggi.",
    tags: ["caching", "singleflight", "scalability"],
    source: "curated-bonus",
    trivia: {
      statement: "Pattern Singleflight (request coalescing) memastikan hanya satu eksekusi ke database yang berjalan untuk banyak request concurrent pada key yang sama.",
      isTrue: true,
      explanation: "Benar! Request lain yang meminta key sama akan menunggu dan berbagi hasil dari eksekusi tunggal tersebut.",
    },
  },
  {
    id: 245,
    part: 7,
    categoryId: "system-design",
    level: "Advanced",
    question: "Bagaimana menangani Hot Key Problem dan Cache Penetration (key tidak ada) di Redis berskala besar?",
    shortAnswer: "Hot Key diatasi dengan local in-memory cache (L1) atau key salting/sharding; Cache Penetration diatasi dengan caching nilai null (TTL singkat) dan Bloom Filter sebelum menyentuh DB.",
    answer: "Walau Redis di-cluster ke 20 shard, satu key viral (mis. profil selebriti) tetap hanya mendarat di 1 shard sehingga CPU shard tersebut 100%. Solusinya: L1 cache singkat di memori aplikasi (mis. 5 detik) atau memecah key menjadi `key#1..N` yang dibaca acak. Untuk serangan cache penetration (request ribuan ID palsu yang tak ada di cache maupun DB), pasang Bloom Filter atau cache negative result.",
    analogy: "Hot Key seperti satu loket tiket diserbu seluruh stadion — solusinya buka loket fotokopi mini di tiap pintu (L1 cache). Bloom Filter seperti satpam dengan daftar cepat yang langsung menolak nama yang pasti tidak terdaftar.",
    keyTakeaway: "Bloom Filter tidak pernah memberi false negative (jika bilang 'tidak ada', pasti tidak ada), sehingga sangat efektif melindungi DB.",
    tags: ["redis", "hot-key", "bloom-filter"],
    source: "curated-bonus",
    trivia: {
      statement: "Menambah lebih banyak shard Redis secara otomatis menyelesaikan masalah Hot Key pada satu key tunggal yang viral.",
      isTrue: false,
      explanation: "Salah! Satu key tetap di-hash ke satu shard saja. Diperlukan L1 local cache, read replica, atau key salting.",
    },
  },
  {
    id: 246,
    part: 5,
    categoryId: "database-sql",
    level: "Advanced",
    question: "Bagaimana menjalankan Zero-Downtime Schema Migration dengan pola Expand-and-Contract?",
    shortAnswer: "Pecah perubahan breaking (seperti rename/ubah tipe kolom) menjadi 4 fase aman: Expand (tambah kolom baru), Dual-Write & Backfill, Switch Read ke kolom baru, lalu Contract (hapus kolom lama).",
    answer: "Menjalankan `ALTER TABLE RENAME COLUMN` atau `ADD COLUMN NOT NULL` (tanpa default aman) langsung di produksi dapat mengambil `ACCESS EXCLUSIVE LOCK` dan mematahkan versi aplikasi lama yang masih berjalan selama rolling deploy. Gunakan juga `CREATE INDEX CONCURRENTLY` di Postgres agar tidak memblokir write.",
    bulletPoints: [
      "1. Expand: tambah kolom baru nullable tanpa merusak kode lama.",
      "2. Migrate: deploy kode dual-write, lalu backfill data historis per batch kecil.",
      "3. Switch: pindahkan pembacaan ke kolom baru dan validasi konsistensi.",
      "4. Contract: hapus dual-write, baru drop kolom lama di deploy terpisah.",
    ],
    analogy: "Seperti mengganti ban mobil yang sedang melaju dengan cara memasang roda cadangan paralel dulu, memindahkan beban, baru melepas roda lama.",
    keyTakeaway: "Setiap migrasi database harus backward-compatible dengan minimal 1 versi kode aplikasi sebelumnya agar rollback selalu aman.",
    tags: ["migration", "zero-downtime", "postgres"],
    source: "curated-bonus",
    trivia: {
      statement: "Pada pola Expand-and-Contract, kolom lama langsung dihapus dalam satu rilis yang sama dengan penambahan kolom baru.",
      isTrue: false,
      explanation: "Salah! Penghapusan kolom lama (Contract) dilakukan di rilis terpisah setelah seluruh instance aplikasi sudah berhenti membacanya.",
    },
  },
  {
    id: 247,
    part: 5,
    categoryId: "database-sql",
    level: "Advanced",
    question: "Mengapa memperbesar ukuran Database Connection Pool justru sering menurunkan throughput produksi (Little's Law)?",
    shortAnswer: "Terlalu banyak koneksi aktif memicu context switching CPU, lock contention, dan thrashing memori di database; pool kecil yang optimal + PgBouncer transaction pooling jauh lebih cepat.",
    answer: "Menurut Little's Law (L = λW) dan benchmark HikariCP/PostgreSQL, database dengan 8 core hanya bisa mengeksekusi ~8 query CPU-bound secara paralel sejati. Membuka 500 koneksi aktif membuat ratusan proses berebut CPU & buffer lock, memperpanjang waktu layanan (W) dan meruntuhkan throughput. Rumus awal klasik: `(core_count * 2) + effective_spindle_count`, dibantu connection pooler seperti PgBouncer.",
    analogy: "Memasukkan 100 mobil sekaligus ke jalan tol 4 lajur tidak membuat arus lebih cepat — justru menciptakan kemacetan total; gerbang antrean di luar tol (pool kecil) menjaga arus tetap kencang.",
    keyTakeaway: "Jika 50 pod aplikasi masing-masing punya pool 20, itu 1.000 koneksi ke DB! Gunakan PgBouncer dalam mode transaction pooling.",
    tags: ["connection-pool", "performance", "littles-law"],
    source: "curated-bonus",
    trivia: {
      statement: "Semakin besar ukuran connection pool aplikasi (misalnya 500 koneksi per server), maka throughput PostgreSQL selalu semakin tinggi.",
      isTrue: false,
      explanation: "Salah! Koneksi aktif berlebihan menyebabkan context switching dan lock contention yang justru menurunkan throughput drastis.",
    },
  },
  {
    id: 248,
    part: 7,
    categoryId: "system-design",
    level: "Advanced",
    question: "Apa itu Tail Latency Amplification pada arsitektur microservices, dan bagaimana Hedged Requests mengatasinya?",
    shortAnswer: "Jika 1 request user memanggil 50 service secara paralel dan masing-masing punya 1% peluang lambat (P99), maka peluang user terkena lambat melonjak jadi ~39% (1 - 0.99^50); Hedged Request mengirim duplikat request jika respons melewati ambang P95.",
    answer: "Fenomena klasik dari paper Jeff Dean & Luiz Barroso ('The Tail at Scale'): fan-out besar memperparah tail latency secara eksponensial. Hedged Request menunggu sebentar (mis. P95 latency = 15ms); jika belum ada jawaban, ia mengirim request kedua yang idempotent ke replica lain dan mengambil siapa yang lebih dulu selesai, hanya menambah ~5% traffic ekstra namun memangkas P99 secara dramatis.",
    codeSnippet: `P(setidaknya 1 lambat dari N fan-out) = 1 - (0.99)^N\nN = 10  ->  9.6% user kena P99\nN = 50  -> 39.5% user kena P99\nN = 100 -> 63.4% user kena P99`,
    codeLang: "text",
    analogy: "Jika kamu pesan 50 menu sekaligus dan harus menunggu semua jadi baru makan, cukup 1 koki saja yang lambat maka seluruh meja ikut menunggu.",
    keyTakeaway: "Hedged request hanya boleh dipakai untuk operasi read/idempotent dan harus dibatasi budget-nya agar tidak memicu retry storm.",
    tags: ["tail-latency", "microservices", "reliability"],
    source: "curated-bonus",
    trivia: {
      statement: "Jika 1 request melakukan fan-out paralel ke 100 service yang masing-masing punya P99 lambat (1%), lebih dari 60% request keseluruhan berpotensi terkena tail latency.",
      isTrue: true,
      explanation: "Benar! 1 - (0.99^100) ≈ 63.4% kemungkinan setidaknya satu downstream mengalami tail latency.",
    },
  },
  {
    id: 249,
    part: 6,
    categoryId: "auth-security",
    level: "Advanced",
    question: "Apa perbedaan Adaptive Load Shedding dan Bulkhead Pattern untuk mencegah cascading failure?",
    shortAnswer: "Load Shedding menolak kelebihan traffic lebih awal (fail-fast 503) saat antrean/latency mulai jenuh agar sisa request tetap sehat, sedangkan Bulkhead mengisolasi resource (thread/connection pool) per fitur/tenant agar 1 area bermasalah tidak menenggelamkan seluruh sistem.",
    answer: "Saat server overload, melayani semua request di antrean panjang membuat SEMUA request timeout (goodput jatuh ke 0). Load shedding dengan algoritma seperti CoDel (Controlled Delay) membuang request berprioritas rendah di pintu masuk. Bulkhead memastikan jika service rekomendasi lambat, thread pool checkout tetap 100% aman.",
    analogy: "Bulkhead seperti sekat kedap air di lambung kapal (satu ruang bocor, kapal tetap mengapung); Load Shedding seperti petugas stasiun menutup gerbang sementara saat peron penuh agar kereta tetap bisa berangkat aman.",
    keyTakeaway: "Lebih baik menolak 20% traffic dengan cepat (503) dan melayani 80% dengan sehat, daripada mencoba melayani 100% lalu semuanya gagal timeout.",
    tags: ["resilience", "load-shedding", "bulkhead"],
    source: "curated-bonus",
    trivia: {
      statement: "Bulkhead pattern mengisolasi pool resource antar fitur atau tenant sehingga kegagalan satu downstream tidak menghabiskan seluruh thread aplikasi.",
      isTrue: true,
      explanation: "Benar! Isolasi pool mencegah satu dependency lambat melumpuhkan endpoint lain yang tidak terkait.",
    },
  },
  {
    id: 250,
    part: 4,
    categoryId: "backend-api",
    level: "Advanced",
    question: "Apa perbedaan algoritma Rate Limiting: Token Bucket, Leaky Bucket, Fixed Window, dan Sliding Window Counter?",
    shortAnswer: "Token Bucket mengizinkan burst terkendali, Leaky Bucket meratakan laju output konstan, Fixed Window rentan lonjakan 2x di perbatasan menit, dan Sliding Window Counter menyeimbangkan akurasi tinggi dengan memori sangat hemat.",
    answer: "Pada skala terdistribusi (multi-instance), rate limiter biasanya dijalankan atomik di Redis menggunakan Lua script agar terhindar dari race condition (check-then-increment). Fixed Window sederhana tapi jika limit 100/menit, user bisa kirim 100 di detik 0:59 dan 100 lagi di 1:01 (200 request dalam 2 detik!). Sliding Window Counter menghitung bobot jendela sebelumnya + sekarang dengan memori O(1) per key.",
    analogy: "Token Bucket seperti ember kupon yang terisi rutin (kalau penuh bisa dipakai sekaligus buat burst); Leaky Bucket seperti corong berlubang kecil yang meneteskan air dengan kecepatan konstan.",
    keyTakeaway: "Untuk API publik modern, Token Bucket atau Sliding Window Counter dengan Redis Lua atomic script adalah standar industri.",
    tags: ["rate-limiting", "redis", "algorithms"],
    source: "curated-bonus",
    trivia: {
      statement: "Fixed Window rate limiter kebal terhadap lonjakan traffic 2x lipat di sekitar pergantian batas jendela waktu.",
      isTrue: false,
      explanation: "Salah! Boundary burst tepat di akhir jendela N dan awal jendela N+1 adalah kelemahan klasik Fixed Window.",
    },
  },
  {
    id: 251,
    part: 8,
    categoryId: "distributed-systems",
    level: "Advanced",
    question: "Mengapa Apache Kafka sangat cepat padahal menulis ke disk? (Page Cache, Zero-Copy sendfile, ISR & acks=all)",
    shortAnswer: "Kafka memanfaatkan sequential disk I/O, OS Page Cache (bukan JVM heap), dan syscall Zero-Copy (sendfile) yang mengirim data langsung dari page cache ke NIC tanpa menyalin lewat user-space.",
    answer: "Dari sisi durability, kombinasi `acks=all` + `min.insync.replicas=2` (dengan `replication.factor=3`) + `unclean.leader.election.enable=false` menjamin pesan yang sudah di-ack tidak hilang meski 1 broker mati mendadak. Jika jumlah ISR jatuh di bawah `min.insync.replicas`, broker menolak write baru demi mencegah data loss.",
    analogy: "Zero-copy seperti memindahkan koper langsung dari bagasi pesawat ke truk kargo tanpa harus dibawa masuk dulu ke ruang tunggu terminal (user space).",
    keyTakeaway: "Di Kafka produksi untuk data kritikal, selalu set `acks=all`, `replication.factor=3`, dan `min.insync.replicas=2`.",
    tags: ["kafka", "internals", "zero-copy"],
    source: "curated-bonus",
    trivia: {
      statement: "Setting acks=all di Kafka saja sudah menjamin tidak ada data loss bahkan jika min.insync.replicas bernilai 1.",
      isTrue: false,
      explanation: "Salah! Jika hanya leader yang ada di ISR (min.insync.replicas=1), acks=all tetap sukses di 1 broker dan data hilang jika broker itu mati sebelum replikasi.",
    },
  },
  {
    id: 252,
    part: 8,
    categoryId: "distributed-systems",
    level: "Advanced",
    question: "Bagaimana mekanisme Exactly-Once Semantics (EOS) di Kafka bekerja (Idempotent Producer + Transactions)?",
    shortAnswer: "Idempotent Producer mencegah duplikasi akibat retry jaringan lewat Producer ID (PID) + sequence number, sementara Kafka Transactions mengikat consume-process-produce secara atomik dengan consumer isolation level `read_committed`.",
    answer: "EOS bawaan Kafka bekerja end-to-end khusus untuk alur Kafka → Kafka (mis. Kafka Streams/Flink). Jika output-nya ke sistem eksternal (mis. PostgreSQL atau REST API), kamu tetap wajib mengandalkan idempotency key atau transactional outbox/dedup table di sisi tujuan.",
    analogy: "Idempotent producer seperti memberi nomor urut pada tiap halaman faks agar mesin penerima langsung membuang halaman duplikat jika dikirim ulang.",
    keyTakeaway: "EOS Kafka tidak otomatis membuat panggilan HTTP atau INSERT ke database eksternal menjadi exactly-once — desain consumer tetap harus idempotent.",
    tags: ["kafka", "eos", "distributed"],
    source: "curated-bonus",
    trivia: {
      statement: "Mengaktifkan enable.idempotence=true di Kafka Producer otomatis membuat HTTP webhook ke third-party payment gateway menjadi exactly-once.",
      isTrue: false,
      explanation: "Salah! Idempotence Kafka hanya mencegah duplikasi pesan masuk ke broker Kafka; efek ke sistem eksternal tetap butuh idempotency tersendiri.",
    },
  },
  {
    id: 253,
    part: 12,
    categoryId: "data-workflows-lifecycle",
    level: "Advanced",
    question: "Apa bahaya operasional terbesar pada PostgreSQL Logical Replication Slot (CDC) dan bagaimana mitigasinya?",
    shortAnswer: "Jika consumer CDC (seperti Debezium) mati atau tertinggal jauh, Postgres tidak boleh menghapus file WAL yang belum terbaca sehingga disk primary bisa penuh 100% dan mematikan database.",
    answer: "Replication slot menjamin tidak ada perubahan WAL yang hilang, namun menahan segmen WAL di direktori `pg_wal` selama slot aktif belum maju (confirmed_flush_lsn). Mitigasinya: set `max_slot_wal_keep_size` (Postgres 13+) sebagai pengaman disk, pasang alert ketat pada replication lag, dan gunakan heartbeat table agar LSN tetap maju pada tabel ber-traffic rendah.",
    analogy: "Seperti menyimpan seluruh rekaman CCTV tanpa boleh ditimpa sampai petugas arsip mengambilnya — kalau petugasnya cuti 2 minggu, harddisk langsung penuh dan kamera berhenti merekam.",
    keyTakeaway: "Jangan pernah membuat logical replication slot di Postgres produksi tanpa monitoring lag dan batas `max_slot_wal_keep_size`.",
    tags: ["cdc", "postgres", "reliability"],
    source: "curated-bonus",
    trivia: {
      statement: "Logical replication slot yang dibiarkan tidak dikonsumsi di PostgreSQL dapat menyebabkan disk primary penuh oleh tumpukan file WAL.",
      isTrue: true,
      explanation: "Benar! Postgres menahan file WAL hingga slot membaca atau batas max_slot_wal_keep_size tercapai.",
    },
  },
  {
    id: 254,
    part: 12,
    categoryId: "data-workflows-lifecycle",
    level: "Advanced",
    question: "Bagaimana mengatasi Data Skew & Straggler Tasks pada distributed data processing (Spark / Flink)?",
    shortAnswer: "Data skew terjadi ketika satu key (mis. NULL atau merchant raksasa) menumpuk di satu partisi sehingga 1 task berjalan 100x lebih lama; diatasi dengan Salting (two-phase aggregation), Broadcast Join, atau Adaptive Query Execution (AQE).",
    answer: "Dalam shuffle join atau GROUP BY, seluruh baris dengan key yang sama dikirim ke satu reducer/partition. Jika 80% transaksi berasal dari 1 key, 99 executor menganggur menunggu 1 executor OOM. Dengan Salting, tambahkan angka acak `0..N` ke key untuk agregasi parsial tahap 1, lalu buang salt untuk agregasi final tahap 2.",
    analogy: "Seperti membagi 10 kasir berdasarkan huruf awal nama: kasir huruf 'A' antreannya mengular 2 jam sementara kasir huruf 'Z' kosong — salting memecah antrean 'A' jadi A-1, A-2, A-3.",
    keyTakeaway: "Jika 99% stage Spark selesai dalam 10 detik tapi 1 task terakhir macet 20 menit, hampir pasti kamu terkena Data Skew.",
    tags: ["spark", "data-skew", "data-eng"],
    source: "curated-bonus",
    trivia: {
      statement: "Broadcast Join cocok digunakan ketika kedua tabel yang di-join sama-sama berukuran sangat besar (terabyte).",
      isTrue: false,
      explanation: "Salah! Broadcast Join hanya efektif saat salah satu tabel cukup kecil untuk disalin ke memori setiap executor, sehingga menghindari shuffle mahal.",
    },
  },
  {
    id: 255,
    part: 12,
    categoryId: "data-workflows-lifecycle",
    level: "Advanced",
    question: "Apa perbedaan Copy-on-Write (CoW) vs Merge-on-Read (MoR) pada Apache Iceberg / Delta Lake?",
    shortAnswer: "Copy-on-Write menulis ulang seluruh file Parquet saat ada update/delete (read super cepat, write mahal), sedangkan Merge-on-Read menulis file delta/delete kecil (write cepat untuk CDC, read lebih lambat sampai compaction berjalan).",
    answer: "Lakehouse modern melacak snapshot tabel melalui metadata manifest list dengan Optimistic Concurrency Control (atomic swap pointer metadata). Memilih CoW vs MoR adalah trade-off klasik antara write latency (streaming CDC tiap menit → MoR + async compaction) vs read latency (batch harian BI → CoW).",
    analogy: "CoW seperti mencetak ulang seluruh bab buku tiap ada 1 typo (pembaca langsung baca mulus); MoR seperti menempelkan sticky-note ralat (cepat ditulis, tapi pembaca harus mencocokkan ralat sampai edisi baru dicetak).",
    keyTakeaway: "Pada tabel Iceberg/Delta berbasis MoR, jadwalkan background compaction & expire_snapshots rutin agar performa query tidak merosot.",
    tags: ["iceberg", "lakehouse", "storage"],
    source: "curated-bonus",
    trivia: {
      statement: "Strategi Merge-on-Read (MoR) di Apache Iceberg memprioritaskan kecepatan write/CDC dengan menunda penggabungan file hingga saat read atau compaction.",
      isTrue: true,
      explanation: "Benar! MoR menulis delete/delta files kecil sehingga menghindari rewrite file Parquet besar pada setiap update.",
    },
  },
  {
    id: 256,
    part: 3,
    categoryId: "http-networking",
    level: "Advanced",
    question: "Apa penyebab Ephemeral Port Exhaustion (`TIME_WAIT`) dan Nagle's Algorithm latency spike di backend high-throughput?",
    shortAnswer: "Membuka-tutup ribuan koneksi TCP singkat per detik menghabiskan ephemeral port karena state `TIME_WAIT` (~60s); solusinya HTTP Keep-Alive & connection pooling, sementara `TCP_NODELAY` mencegah delay 40ms akibat interaksi Nagle + Delayed ACK.",
    answer: "Setiap koneksi keluar memakai 4-tuple `(src_ip, src_port, dst_ip, dst_port)`. Tanpa HTTP Keep-Alive ke upstream (mis. Redis/API internal), 1.000 RPS koneksi baru cepat menghabiskan ~28.000 ephemeral port. Selain itu, Nagle's algorithm menahan paket kecil menunggu ACK, yang jika bertemu TCP Delayed ACK memicu jeda tetap ~40ms pada protokol request-response.",
    analogy: "Tanpa Keep-Alive seperti menutup telepon dan memutar ulang nomor setiap 1 kalimat; `TIME_WAIT` adalah jeda tunggu gagang telepon dingin sebelum nomor itu boleh dipakai lagi.",
    keyTakeaway: "Aktifkan HTTP Keep-Alive / connection pooling ke semua upstream internal dan pastikan `TCP_NODELAY` aktif untuk API ber-latency rendah.",
    tags: ["tcp", "linux", "networking"],
    source: "curated-bonus",
    trivia: {
      statement: "Mengaktifkan HTTP Keep-Alive dan connection pooling membantu mencegah ephemeral port exhaustion akibat tumpukan socket TIME_WAIT.",
      isTrue: true,
      explanation: "Benar! Koneksi TCP dipakai ulang untuk banyak request sehingga tidak terus-menerus membuka dan menutup port baru.",
    },
  },
  {
    id: 257,
    part: 3,
    categoryId: "http-networking",
    level: "Advanced",
    question: "Bagaimana HTTP/3 (QUIC) menyelesaikan Head-of-Line (HoL) Blocking yang masih ada di HTTP/2?",
    shortAnswer: "HTTP/2 melakukan multiplexing banyak stream di atas 1 koneksi TCP sehingga 1 paket hilang menahan seluruh stream; HTTP/3 berjalan di atas UDP (QUIC) dengan stream independen, TLS 1.3 terintegrasi, dan Connection ID yang tahan pindah jaringan.",
    answer: "Di HTTP/2, TCP tidak tahu konsep stream HTTP — jika 1 segmen TCP drop di jaringan seluler, kernel menahan semua data berikutnya sampai retransmit tiba (TCP-level HoL blocking). QUIC memindahkan reliability & stream framing ke user-space di atas UDP, sehingga packet loss pada stream A tidak memblokir stream B, sekaligus mendukung perpindahan Wi-Fi ke 5G tanpa putus koneksi.",
    analogy: "HTTP/2 seperti satu jalur tol tunggal tempat 1 mobil mogok menghentikan seluruh mobil di belakangnya; HTTP/3 seperti beberapa jalur paralel independen sehingga gangguan di jalur 1 tidak menghambat jalur 2.",
    keyTakeaway: "HTTP/3 memberikan peningkatan paling terasa pada pengguna mobile dengan jaringan tidak stabil atau packet loss tinggi.",
    tags: ["http3", "quic", "networking"],
    source: "curated-bonus",
    trivia: {
      statement: "HTTP/2 sudah menghilangkan seluruh bentuk Head-of-Line blocking, termasuk di level transport TCP.",
      isTrue: false,
      explanation: "Salah! HTTP/2 hanya mengatasi HoL di level aplikasi HTTP, tetapi masih terkena TCP-level HoL blocking saat terjadi packet loss. HTTP/3 (QUIC) yang mengatasinya.",
    },
  },
  {
    id: 258,
    part: 9,
    categoryId: "devops-infra",
    level: "Advanced",
    question: "Apa itu eBPF dan mengapa ia merevolusi observability, security, dan networking Kubernetes (mis. Cilium)?",
    shortAnswer: "eBPF memungkinkan menjalankan program sandbox yang terverifikasi secara aman langsung di dalam Linux kernel tanpa mengubah kode kernel atau memuat kernel module berisiko.",
    answer: "Dengan eBPF, tools seperti Cilium menggantikan `iptables` (yang O(n) dan melambat saat ribuan Kubernetes Services) dengan hash map kernel O(1) berkecepatan tinggi. Di sisi observability (Pixie/Beyla), eBPF bisa menangkap latency HTTP/gRPC/SQL dan syscall langsung di kernel dengan overhead sangat rendah tanpa harus mengubah kode aplikasi.",
    analogy: "Seperti memasang sensor transparan langsung di jalur pipa utama gedung secara aman tanpa membongkar pipa atau meminta tiap ruangan memasang meteran sendiri.",
    keyTakeaway: "eBPF menjadi fondasi modern untuk CNI Kubernetes, runtime security (Falco/Tetragon), dan zero-instrumentation tracing.",
    tags: ["ebpf", "kubernetes", "linux"],
    source: "curated-bonus",
    trivia: {
      statement: "Program eBPF dijalankan melalui verifier kernel Linux untuk memastikan program tidak crash atau terjebak infinite loop di dalam kernel.",
      isTrue: true,
      explanation: "Benar! eBPF verifier memvalidasi keamanan memori dan terminasi sebelum bytecode di-JIT-compile di kernel.",
    },
  },
  {
    id: 259,
    part: 2,
    categoryId: "python-advanced",
    level: "Advanced",
    question: "Bagaimana Garbage Collection (Generational GC & Stop-the-World pauses) memengaruhi P99 latency aplikasi backend?",
    shortAnswer: "Saat heap penuh atau siklus GC mayor berjalan, runtime bisa menjeda eksekusi aplikasi (Stop-the-World) puluhan hingga ratusan milidetik, langsung menciptakan lonjakan tajam pada P99 latency.",
    answer: "Generational GC (seperti di Python, JVM, .NET) memanfaatkan hipotesis bahwa sebagian besar objek berumur pendek (Gen 0 cepat dibersihkan). Namun alokasi objek besar sementara di hot-path (mis. JSON parsing berulang atau cache in-memory raksasa yang lolos ke Gen lama) memicu Full GC. Di CPython, objek ber-referensi siklik tidak bisa dibersihkan reference counting sehingga memicu cyclic GC.",
    analogy: "Seperti kasir yang tiba-tiba menutup loket 3 menit setiap jam untuk menyapu lantai belakang — rata-rata antrean terlihat cepat, tapi pelanggan yang pas kena waktu sapu menunggu sangat lama (P99).",
    keyTakeaway: "Kurangi alokasi objek sementara di hot-path dan ukur korelasi lonjakan P99 terhadap metrik GC pause / heap allocation rate.",
    tags: ["gc", "memory", "performance"],
    source: "curated-bonus",
    trivia: {
      statement: "Reference counting di CPython sudah cukup untuk membersihkan objek yang saling mereferensi secara siklik (circular reference) tanpa butuh cyclic garbage collector.",
      isTrue: false,
      explanation: "Salah! Reference count objek siklik tidak pernah mencapai 0, sehingga CPython memerlukan cyclic GC terpisah untuk membersihkannya.",
    },
  },
  {
    id: 260,
    part: 6,
    categoryId: "auth-security",
    level: "Advanced",
    question: "Apa itu Zero-Trust Architecture, mTLS, dan Workload Identity (SPIFFE/SPIRE) pada microservices?",
    shortAnswer: "Zero-Trust tidak pernah mempercayai request hanya karena berasal dari jaringan internal; setiap service saling memverifikasi identitas kriptografis lewat mTLS menggunakan sertifikat berumur pendek yang dirotasi otomatis (SPIFFE/SPIRE).",
    answer: "Model keamanan lama ('castle-and-moat') menganggap lalu lintas di dalam VPC aman — begitu 1 pod terkompromi, penyerang bebas bergerak lateral. Dengan mTLS (mutual TLS), baik server maupun client membuktikan identitasnya lewat sertifikat X.509 (SVID) berumur singkat (mis. 1 jam), sehingga static API key antar-service tidak lagi diperlukan.",
    analogy: "Bukan sekadar mengecek KTP di gerbang masuk gedung, melainkan setiap ruangan di dalam gedung saling memverifikasi kartu akses terenkripsi yang diperbarui tiap jam.",
    keyTakeaway: "Perlakukan jaringan internal (VPC/cluster) seolah-olah tidak tepercaya: enkripsi dan autentikasi setiap hop antar-service.",
    tags: ["zero-trust", "mtls", "security"],
    source: "curated-bonus",
    trivia: {
      statement: "Pada mTLS (mutual TLS), hanya server yang membuktikan identitasnya lewat sertifikat kepada client, sedangkan client tidak perlu sertifikat.",
      isTrue: false,
      explanation: "Salah! Itu TLS satu arah biasa. Pada mTLS, kedua belah pihak (client dan server) saling memverifikasi sertifikat kriptografis.",
    },
  },
  {
    id: 261,
    part: 6,
    categoryId: "auth-security",
    level: "Advanced",
    question: "Mengapa OAuth 2.0 PKCE wajib dipakai untuk public client, dan apa bahaya JWT algorithm confusion (`alg: none` / RS256→HS256)?",
    shortAnswer: "PKCE mencegah pencurian authorization code saat redirect lewat challenge kriptografis dinamis, sedangkan JWT algorithm confusion terjadi jika server mempercayai header `alg` dari token tak tepercaya alih-alih memaksa algoritma & kunci eksplisit.",
    answer: "Public client (SPA/Mobile) tidak bisa menyimpan `client_secret` dengan aman, sehingga PKCE (`code_verifier` + `code_challenge`) wajib dipakai menggantikan Implicit Flow yang sudah deprecated. Pada validasi JWT, jangan pernah membaca `alg` dari header untuk memilih verifikasi — penyerang bisa mengirim token bertanda tangan HS256 menggunakan public key RS256 server sebagai secret!",
    analogy: "PKCE seperti kode rahasia sekali pakai yang kamu sebutkan saat memesan dan harus kamu ulangi saat mengambil pesanan agar orang yang mencuri nomor antreanmu tidak bisa mengambilnya.",
    keyTakeaway: "Selalu hardcode / whitelist algoritma verifikasi JWT di sisi server (mis. `algorithms: ['RS256']`) dan gunakan OAuth Authorization Code + PKCE.",
    tags: ["oauth", "pkce", "jwt-security"],
    source: "curated-bonus",
    trivia: {
      statement: "Server sebaiknya selalu mempercayai field `alg` di dalam header JWT secara otomatis untuk menentukan metode verifikasi tanda tangan.",
      isTrue: false,
      explanation: "Salah! Mempercayai header `alg` secara buta membuka kerentanan kritis seperti `alg: none` atau RS256-to-HS256 key confusion.",
    },
  },
  {
    id: 262,
    part: 7,
    categoryId: "system-design",
    level: "Advanced",
    question: "Apa itu Cell-Based Architecture dan mengapa raksasa cloud (AWS, Slack, DoorDash) memakainya di skala global?",
    shortAnswer: "Cell-Based Architecture membagi sistem menjadi beberapa 'sel' independen berukuran tetap (masing-masing melayani sebagian kecil tenant/user) sehingga blast radius kegagalan kode, DB, atau traffic spike terisolasi di 1 sel saja.",
    answer: "Saat satu cluster raksasa melayani 100% pengguna, satu bug konfigurasi atau noisy neighbor bisa menjatuhkan seluruh produk global. Dengan 20 sel independen + routing layer super tipis di depan, gangguan pada 1 sel maksimal hanya berdampak ke 5% user, dan deployment baru bisa diuji dulu di 'canary cell' sebelum digulirkan bertahap.",
    analogy: "Seperti membangun 10 gedung apartemen terpisah dengan genset masing-masing daripada 1 gedung pencakar langit raksasa dengan 1 gardu listrik — jika 1 gardu rusak, 9 gedung lain tetap menyala normal.",
    keyTakeaway: "Cell-based architecture membatasi blast radius secara struktural sekaligus membuat kapasitas skala lebih terprediksi.",
    tags: ["cell-architecture", "scalability", "reliability"],
    source: "curated-bonus",
    trivia: {
      statement: "Tujuan utama Cell-Based Architecture adalah membatasi blast radius kegagalan agar gangguan pada satu sel tidak menjatuhkan seluruh populasi pengguna.",
      isTrue: true,
      explanation: "Benar! Setiap sel terisolasi secara data, compute, dan deployment sehingga dampak outage terkendali.",
    },
  },
  {
    id: 263,
    part: 10,
    categoryId: "monitoring-prod",
    level: "Advanced",
    question: "Apa itu Chaos Engineering dan bagaimana prinsip Steady-State Hypothesis membedakannya dari sekadar 'merusak server secara acak'?",
    shortAnswer: "Chaos Engineering adalah eksperimen terkontrol untuk memverifikasi ketahanan sistem di bawah kegagalan nyata: definisikan steady state (SLI normal), suntikkan fault terukur (latency/zone outage) dengan blast radius kecil, lalu verifikasi apakah sistem tetap stabil.",
    answer: "Banyak tim memasang circuit breaker, fallback, dan failover multi-AZ, tapi tidak pernah mengujinya sampai outage sungguhan terjadi — dan ternyata failover-nya gagal karena konfigurasi kadaluarsa! GameDays & fault injection rutin mengungkap kelemahan tersembunyi di jam kerja saat seluruh tim siap siaga.",
    analogy: "Seperti vaksinasi terkontrol dan simulasi evakuasi kebakaran rutin — jauh lebih baik menemukan pintu darurat macet saat simulasi siang hari daripada saat kebakaran tengah malam.",
    keyTakeaway: "Fallback atau disaster recovery yang tidak pernah diuji secara berkala sebaiknya dianggap tidak berfungsi.",
    tags: ["chaos-engineering", "sre", "reliability"],
    source: "curated-bonus",
    trivia: {
      statement: "Chaos Engineering berarti mematikan server produksi secara acak tanpa hipotesis, tanpa monitoring, dan tanpa tombol abort.",
      isTrue: false,
      explanation: "Salah! Chaos Engineering adalah eksperimen ilmiah terkontrol dengan steady-state hypothesis, blast radius terbatas, dan kill-switch instan.",
    },
  },
  {
    id: 264,
    part: 10,
    categoryId: "monitoring-prod",
    level: "Advanced",
    question: "Apa itu High-Cardinality Metrics Problem di Prometheus dan bagaimana Tail-Based Sampling di OpenTelemetry menghemat biaya tracing?",
    shortAnswer: "Memasukkan label berkardinalitas tinggi (seperti `user_id` atau `request_id`) ke Prometheus menciptakan jutaan time-series unik hingga TSDB OOM; Tail-Based Sampling menyimpan 100% trace yang error/lambat sambil hanya menyimpan sebagian kecil trace normal.",
    answer: "Prometheus menyimpan 1 time-series untuk setiap kombinasi unik label — 1 juta user × 10 endpoint = 10 juta series yang menghancurkan memori! Simpan ID unik di Logs/Traces/Exemplars, bukan label metrik. Untuk tracing berskala besar, Head-Based Sampling membuang 99% trace di awal (berisiko membuang trace error), sedangkan Tail-Based Sampling di OTel Collector menunggu trace selesai dulu lalu memilih semua trace yang error atau melebihi P99.",
    analogy: "High-cardinality metric seperti membuat 1 grafik dinding terpisah untuk setiap pengunjung mall; Tail-Based Sampling seperti kamera dashcam yang otomatis menyimpan rekaman tiap kali terjadi pengereman mendadak.",
    keyTakeaway: "Jangan pernah menaruh `user_id`, `email`, atau `trace_id` sebagai label metrik Prometheus — gunakan Exemplars untuk menghubungkan metrik ke trace.",
    tags: ["observability", "prometheus", "opentelemetry"],
    source: "curated-bonus",
    trivia: {
      statement: "Menambahkan user_id sebagai label pada metrik counter Prometheus adalah praktik terbaik untuk menganalisis performa per user.",
      isTrue: false,
      explanation: "Salah! Label berkardinalitas tinggi seperti user_id menyebabkan ledakan time-series yang membuat Prometheus OOM. Gunakan logs/traces/exemplars.",
    },
  },
  {
    id: 265,
    part: 2,
    categoryId: "python-advanced",
    level: "Advanced",
    question: "Apa itu Lock-Free Programming, Compare-And-Swap (CAS), dan ABA Problem pada concurrency tingkat rendah?",
    shortAnswer: "CAS adalah instruksi atomik CPU yang mengubah nilai memori hanya jika nilainya masih sesuai ekspektasi tanpa mutex lock; ABA Problem terjadi saat nilai berubah A → B → A sehingga CAS keliru mengira tidak ada perubahan terjadi.",
    answer: "Lock-free data structures menghindari deadlock dan priority inversion dari OS mutex dengan memakai operasi atomik CPU (`cmpxchg` / CAS loop). Namun pada struktur berbasis pointer (seperti lock-free stack), node A bisa di-pop, memori dialokasi ulang jadi A lagi di alamat yang sama (ABA), lalu CAS thread lain sukses secara keliru dan merusak pointer. Solusinya: versioned/tagged pointer atau Hazard Pointers.",
    analogy: "Kamu melihat koper A di bangku lalu menoleh sebentar; seseorang menukar isinya dengan B lalu menaruh koper mirip A lagi di tempatnya. Tanpa segel versi (tagged counter), kamu mengira koper itu tidak pernah disentuh.",
    keyTakeaway: "Operasi CAS menjamin atomisitas nilai, bukan sejarah perubahan — gunakan version counter (tagged pointer) jika ABA bisa terjadi.",
    tags: ["concurrency", "cas", "lock-free"],
    source: "curated-bonus",
    trivia: {
      statement: "ABA Problem pada Compare-And-Swap (CAS) dapat terjadi ketika suatu nilai berubah dari A ke B lalu kembali lagi ke A sebelum thread lain mengeksekusi CAS.",
      isTrue: true,
      explanation: "Benar! CAS hanya membandingkan nilai saat ini terhadap ekspektasi A, sehingga perlu version tag/counter untuk mendeteksi perubahan antara.",
    },
  },
];

const finalData = [...enriched200, ...BONUS_20, ...DATA_WORKFLOWS_15, ...ADVANCED_30];

fs.mkdirSync(path.dirname(outPath), { recursive: true });
fs.writeFileSync(outPath, JSON.stringify(finalData, null, 2), "utf8");

// Quick stats report
const byLevel = finalData.reduce((acc, x) => {
  acc[x.level] = (acc[x.level] || 0) + 1;
  return acc;
}, {});
const triviaSplit = finalData.reduce(
  (acc, x) => {
    acc[x.trivia.isTrue ? "true" : "false"]++;
    return acc;
  },
  { true: 0, false: 0 }
);

console.log(`Generated ${finalData.length} knowledge items -> ${outPath}`);
console.log("By level:", byLevel);
console.log("Trivia split:", triviaSplit);
