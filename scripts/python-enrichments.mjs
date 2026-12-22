// Detailed yet simple, friendly Indonesian explanations + code examples + analogies
// for all 40 Python cards (Part 1: 1–20, Part 2: 21–40).

export const PYTHON_ENRICHMENTS = {
  1: {
    answer:
      "List bersifat mutable (bisa diubah setelah dibuat: tambah, hapus, ganti isi), sedangkan Tuple bersifat immutable (strukturnya terkunci setelah dibuat). Karena immutable, Tuple lebih hemat memori, sedikit lebih cepat dibaca, dan aman dipakai sebagai key di dictionary atau data tetap seperti koordinat `(lat, lng)`.",
    bulletPoints: [
      "List `[1, 2, 3]` → pakai saat isi data akan bertambah/berubah (daftar user, keranjang belanja).",
      "Tuple `(1, 2, 3)` → pakai untuk data tetap/konstanta atau return beberapa nilai dari function.",
      "Jebakan: Tuple berisi 1 elemen wajib pakai koma di belakang: `(5,)`, bukan `(5)` (yang dianggap integer biasa).",
    ],
    code: `my_list = [1, 2, 3]\nmy_list.append(4)       # ✅ [1, 2, 3, 4]\n\nmy_tuple = (1, 2, 3)\n# my_tuple[0] = 9       # ❌ TypeError: tuple immutable\nsingle = (5,)           # ✅ tuple 1 elemen`,
  },
  2: {
    answer:
      "Dictionary menyimpan data dalam pasangan `key: value` (seperti JSON), sedangkan Set hanya menyimpan kumpulan nilai unik tanpa duplikat dan tanpa urutan indeks. Keduanya memakai hash table di belakang layar, jadi pencarian `x in my_dict` atau `x in my_set` sangat cepat — rata-rata O(1)!",
    bulletPoints: [
      "Dictionary `{'name': 'Alex'}` → untuk memetakan kunci ke nilai (profil user, hitung frekuensi kata).",
      "Set `{1, 2, 3}` → untuk membuang duplikat, cek keanggotaan cepat, atau operasi himpunan (irisan/gabungan).",
      "Jebakan: `{}` kosong membuat Dictionary, BUKAN Set! Untuk Set kosong wajib tulis `set()`.",
    ],
    code: `user = {"name": "Alex", "age": 21}\nprint(user.get("role", "guest"))  # 'guest' (aman tanpa KeyError)\n\nunique_ids = {1, 2, 2, 3}         # otomatis jadi {1, 2, 3}\nempty_set = set()                 # ✅ Set kosong`,
  },
  3: {
    answer:
      "`return` mengirimkan hasil perhitungan kembali ke pemanggil function supaya bisa disimpan ke variabel atau diproses lagi, sekaligus langsung menghentikan eksekusi function. Sebaliknya, `print()` hanya menampilkan teks ke layar/console dan mengembalikan `None`.",
    bulletPoints: [
      "Pakai `return` untuk logika bisnis/perhitungan yang hasilnya masih dipakai kode lain.",
      "Pakai `print()` (atau `logging`) hanya untuk melihat output di terminal/debugging.",
      "Jika function lupa diberi `return`, Python otomatis mengembalikan `None`.",
    ],
    code: `def tambah_return(a, b):\n    return a + b\n\ndef tambah_print(a, b):\n    print(a + b)\n\nx = tambah_return(2, 3)  # x == 5 ✅ bisa dipakai lagi\ny = tambah_print(2, 3)   # cetak 5 ke layar, tapi y == None!`,
  },
  4: {
    answer:
      "Mutable berarti isi objek bisa dimodifikasi langsung di alamat memori yang sama (`list`, `dict`, `set`). Immutable berarti nilainya tidak bisa diubah — setiap 'perubahan' sebenarnya membuat objek baru di memori (`int`, `float`, `str`, `tuple`, `bool`).",
    bulletPoints: [
      "Kenapa penting? Mengubah list yang dikirim ke function bisa ikut mengubah list asli di luar function (side effect).",
      "Jebakan klasik Python: JANGAN pakai list kosong sebagai default parameter (`def add(x, arr=[])`) karena list itu dipakai bersama lintas panggilan!",
    ],
    code: `# ❌ Jebakan mutable default argument:\ndef bad_add(x, arr=[]):\n    arr.append(x)\n    return arr\n\n# ✅ Cara aman:\ndef good_add(x, arr=None):\n    if arr is None:\n        arr = []\n    arr.append(x)\n    return arr`,
  },
  5: {
    answer:
      "Operator `==` membandingkan apakah **nilainya sama**, sedangkan `is` mengecek apakah dua variabel menunjuk ke **objek yang sama persis di memori** (`id(a) == id(b)`). Dalam keseharian, pakai `==` untuk membandingkan nilai, dan pakai `is` khusus saat mengecek `None` (`if x is None:`).",
    bulletPoints: [
      "`a == b` → True jika isi datanya sama walau berada di tempat memori berbeda.",
      "`a is b` → True hanya jika keduanya benar-benar 1 objek yang sama.",
      "Best practice PEP 8: selalu tulis `if x is None:` atau `if x is not None:`, bukan `== None`.",
    ],
    code: `a = [1, 2]\nb = [1, 2]\nc = a\n\nprint(a == b)  # True  (isinya sama)\nprint(a is b)  # False (2 list berbeda di memori)\nprint(a is c)  # True  (referensi ke list yang sama)`,
  },
  6: {
    answer:
      "`*args` memungkinkan function menerima jumlah argumen posisi (positional) yang fleksibel dan mengumpulkannya sebagai `tuple`. `**kwargs` menerima argumen bernama (keyword arguments) secara fleksibel dan mengumpulkannya sebagai `dict`. Nama `args` dan `kwargs` hanyalah konvensi — yang sakti adalah tanda `*` dan `**`-nya.",
    bulletPoints: [
      "Sangat sering dipakai di decorator, wrapper function, dan library/SDK.",
      "Urutan wajib di parameter function: `(param_biasa, *args, **kwargs)`.",
    ],
    code: `def log_event(level, *args, **kwargs):\n    print("Level:", level)\n    print("Args:", args)      # ('login', 'success')\n    print("Kwargs:", kwargs)  # {'user_id': 42}\n\nlog_event("INFO", "login", "success", user_id=42)`,
    analogy:
      "`*args` seperti kantong serbaguna untuk barang tanpa label (diurutkan sesuai urutan masuk), sedangkan `**kwargs` seperti map berlabel nama (`user_id=42`).",
  },
  7: {
    answer:
      "`lambda` adalah cara membuat function mini satu baris tanpa nama (`anonymous function`). Biasanya dipakai sebentar saja sebagai argumen fungsi lain seperti `sorted()`, `map()`, atau `filter()` — bukan untuk logika rumit banyak baris.",
    bulletPoints: [
      "Sintaks: `lambda parameter: ekspresi_hasil` (otomatis me-return hasil ekspresi).",
      "Jika butuh lebih dari 1 baris atau dipakai berulang kali, tetap gunakan `def` biasa agar kode mudah dibaca.",
    ],
    code: `users = [{"name": "Budi", "age": 30}, {"name": "Ani", "age": 22}]\n# Urutkan berdasarkan umur tanpa bikin function def terpisah:\nurutan = sorted(users, key=lambda u: u["age"])\n# [{'name': 'Ani', 'age': 22}, {'name': 'Budi', 'age': 30}]`,
    analogy:
      "`lambda` seperti catatan tempel (sticky note) sekali pakai untuk fungsi singkat, sedangkan `def` seperti dokumen resmi yang diberi judul dan disimpan rapi.",
  },
  8: {
    answer:
      "Ketiganya mengatur alur eksekusi di dalam loop (atau blok kode), tapi efeknya sangat berbeda: `break` keluar total dari loop, `continue` melompati sisa iterasi saat ini dan lanjut ke iterasi berikutnya, sedangkan `pass` tidak melakukan apa-apa (hanya pengisi sintaks agar Python tidak error).",
    bulletPoints: [
      "`break` → berhenti cari begitu target sudah ketemu.",
      "`continue` → skip data yang tidak valid/kosong lalu lanjut ke baris berikutnya.",
      "`pass` → placeholder sementara saat bikin kerangka `def` atau `class` yang belum diisi.",
    ],
    code: `for n in [1, 2, 3, 4, 5]:\n    if n == 2:\n        continue  # lewati angka 2\n    if n == 4:\n        break     # berhenti total di angka 4\n    print(n)      # Output: 1, 3`,
    analogy:
      "`break` = langsung keluar dari antrean; `continue` = skip orang ini, panggil orang berikutnya; `pass` = diam sebentar tanpa melakukan apa-apa.",
  },
  9: {
    answer:
      "List comprehension adalah cara khas Python ('Pythonic') untuk membuat list baru dari iterable (seperti list/range) hanya dalam satu baris yang ringkas, mudah dibaca, dan biasanya sedikit lebih cepat dibanding loop `for` + `.append()` biasa.",
    bulletPoints: [
      "Bentuk dasar: `[ekspresi for item in iterable if kondisi]`.",
      "Bisa juga dipakai untuk dict (`{k: v for ...}`) dan set (`{x for ...}`).",
      "Hindari membuat list comprehension bersarang 3 lapis — kalau sudah susah dibaca, kembalikan ke loop `for` biasa.",
    ],
    code: `numbers = [1, 2, 3, 4, 5]\n# Ambil kuadrat dari angka genap saja:\neven_squares = [x * x for x in numbers if x % 2 == 0]\n# Hasil: [4, 16]`,
    analogy:
      "Seperti menulis 'ambil semua apel yang matang lalu potong dua' dalam 1 kalimat singkat, alih-alih menulis 5 langkah terpisah.",
  },
  10: {
    answer:
      "Exception handling (`try / except / else / finally`) mencegah program langsung crash saat terjadi error runtime (mis. file tidak ada, pembagian nol, jaringan putus). Kamu bisa menangkap error spesifik, mencatat log, dan memberi respons yang terkontrol.",
    bulletPoints: [
      "`try`: jalankan kode yang berisiko error.",
      "`except SpecificError`: tangkap error tertentu (hindari `except:` polos yang menyembunyikan bug!).",
      "`else`: jalan hanya jika `try` sukses tanpa error.",
      "`finally`: SELALU jalan (error maupun sukses) — cocok untuk menutup koneksi/file.",
    ],
    code: `try:\n    angka = int("abc")\nexcept ValueError as e:\n    print("Input harus angka:", e)\nelse:\n    print("Berhasil:", angka)\nfinally:\n    print("Selesai dibersihkan")`,
    analogy:
      "Seperti jaring pengaman di bawah pemain akrobat: kalau terpeleset (`try`), jaring menangkapnya dengan aman (`except`) dan lampu panggung tetap dimatikan rapi di akhir (`finally`).",
  },
  11: {
    answer:
      "`append(x)` memasukkan `x` secara utuh sebagai **satu elemen tunggal** di akhir list (walaupun `x` itu sendiri adalah list). Sedangkan `extend(iterable)` membongkar isi iterable lalu menambahkan **setiap elemennya satu per satu** ke akhir list.",
    bulletPoints: [
      "`[1, 2].append([3, 4])` → `[1, 2, [3, 4]]` (panjang jadi 3!).",
      "`[1, 2].extend([3, 4])` → `[1, 2, 3, 4]` (panjang jadi 4!).",
      "Keduanya mengubah list asli secara in-place dan mengembalikan `None`.",
    ],
    code: `a = [1, 2]\na.append([3, 4])\nprint(a)  # [1, 2, [3, 4]]\n\nb = [1, 2]\nb.extend([3, 4])\nprint(b)  # [1, 2, 3, 4]`,
    analogy:
      "`append` seperti menaruh 1 kardus tertutup berisi 2 buku ke rak; `extend` seperti mengeluarkan 2 buku dari kardus lalu menjejerkannya satu per satu di rak.",
  },
  12: {
    answer:
      "Scope menentukan di bagian kode mana sebuah variabel bisa dibaca atau diubah. Saat kamu menyebut nama variabel, Python mencarinya secara berurutan mengikuti aturan **LEGB**: **L**ocal (di dalam function saat ini) → **E**nclosing (di function pembungkusnya/closure) → **G**lobal (level file/modul) → **B**uilt-in (bawaan Python seperti `len`, `print`).",
    bulletPoints: [
      "Kalau di dalam function kamu menulis `x = 10`, Python membuat variabel lokal baru — tidak mengubah variabel global kecuali pakai keyword `global x`.",
      "Hindari menamai variabel dengan nama built-in seperti `list = [1, 2]` atau `str = 'hi'` karena akan menimpa fungsi bawaan Python!",
    ],
    code: `x = "global"\ndef outer():\n    x = "enclosing"\n    def inner():\n        x = "local"\n        print(x)  # 'local' (L dicek paling dulu!)\n    inner()\nouter()`,
    analogy:
      "Seperti mencari pulpen: cek dulu di meja sendiri (Local) → cek laci ruang kerja (Enclosing) → cek gudang kantor (Global) → baru beli di toko umum (Built-in).",
  },
  13: {
    answer:
      "Decorator adalah function yang membungkus function lain untuk menambahkan fitur ekstra (seperti logging, cek autentikasi, caching, atau mengukur waktu eksekusi) **tanpa mengubah isi kode function aslinya**. Di Python ditulis praktis memakai simbol `@nama_decorator` di atas `def`.",
    bulletPoints: [
      "Di balik layar, `@logger` di atas `def hello():` sama persis dengan `hello = logger(hello)`.",
      "Gunakan `@functools.wraps(func)` di dalam wrapper agar nama & docstring function asli tidak hilang.",
    ],
    code: `from functools import wraps\n\ndef logger(func):\n    @wraps(func)\n    def wrapper(*args, **kwargs):\n        print(f"Memanggil {func.__name__}...")\n        return func(*args, **kwargs)\n    return wrapper\n\n@logger\ndef sapa(nama):\n    return f"Halo, {nama}!"\n\nprint(sapa("Alex"))`,
  },
  14: {
    answer:
      "Generator adalah function khusus yang memakai `yield` untuk menghasilkan nilai **satu per satu saat diminta (lazy evaluation)**, bukan menghitung dan menumpuk semua hasil di dalam list sekaligus. Ini sangat krusial saat memproses data besar (mis. file CSV jutaan baris) agar RAM tetap irit!",
    bulletPoints: [
      "List `[x for x in range(10_000_000)]` langsung memakan ratusan MB RAM.",
      "Generator `(x for x in range(10_000_000))` hanya memakan ~100 byte RAM karena dihitung satu per satu saat di-loop.",
      "Generator hanya bisa diiterasi 1 kali — setelah habis, ia kosong.",
    ],
    code: `def baca_baris(path):\n    with open(path) as f:\n        for line in f:\n            yield line.strip()  # RAM konstan walau file 10GB!\n\n# Atau generator expression:\ngen = (x * x for x in range(5))\nprint(next(gen))  # 0\nprint(next(gen))  # 1`,
  },
  15: {
    answer:
      "`return` langsung mengakhiri function dan membuang seluruh variabel lokalnya. Sedangkan `yield` **menjeda (pause)** function, mengirimkan 1 nilai keluar, lalu menyimpan seluruh state lokalnya supaya bisa dilanjutkan tepat dari baris berikutnya saat dipanggil lagi lewat `next()` atau loop `for`.",
    bulletPoints: [
      "Function dengan `return` mengembalikan 1 hasil final sekaligus.",
      "Function dengan `yield` otomatis menjadi **generator** yang mengalirkan data bertahap.",
    ],
    code: `def hitung_tiga():\n    print("Mulai")\n    yield 1   # jeda di sini, kirim 1\n    yield 2   # lanjut dari sini, kirim 2\n    yield 3   # lanjut dari sini, kirim 3\n\nfor angka in hitung_tiga():\n    print("Dapat:", angka)`,
    analogy:
      "`return` seperti menutup buku setelah selesai membaca 1 bab penuh; `yield` seperti menaruh pembatas buku setelah 1 halaman lalu melanjutkannya besok tepat di halaman berikutnya.",
  },
  16: {
    answer:
      "`Shallow copy` (`list.copy()` atau `copy.copy()`) hanya membuat salinan wadah luarnya saja, sementara objek di dalamnya (nested list/dict) masih berbagi referensi yang sama dengan aslinya! `Deep copy` (`copy.deepcopy()`) menyalin semuanya secara rekursif sampai ke lapisan terdalam sehingga 100% terpisah.",
    bulletPoints: [
      "Kalau list hanya berisi angka/string datar (`[1, 2, 3]`), shallow copy sudah cukup aman.",
      "Kalau berisi nested list/dict (`[[1, 2], [3, 4]]`), mengubah isi dalam pada shallow copy akan ikut merusak data aslinya!",
    ],
    code: `import copy\n\nasli = [[1, 2], [3, 4]]\nshallow = copy.copy(asli)\ndeep = copy.deepcopy(asli)\n\nshallow[0][0] = 99\nprint(asli)     # [[99, 2], [3, 4]] 😱 ikut berubah!\nprint(deep)     # [[1, 2], [3, 4]]  ✅ tetap aman`,
  },
  17: {
    answer:
      "OOP (Object-Oriented Programming) mengelompokkan data (atribut/state) dan perilaku (method) ke dalam cetakan bernama `class` yang melahirkan `object`. Tujuannya agar kode besar lebih terstruktur, mudah dipakai ulang, dan gampang dirawat.",
    bulletPoints: [
      "Encapsulation: membungkus data & method dalam satu class, menyembunyikan detail internal.",
      "Inheritance: class anak mewarisi atribut/method dari class induk agar tidak duplikasi kode.",
      "Polymorphism: class berbeda bisa punya nama method sama (mis. `.pay()`) dengan implementasi masing-masing.",
      "Abstraction: cukup tampilkan antarmuka penting, sembunyikan kerumitan di balik layar.",
    ],
    code: `class BankAccount:\n    def __init__(self, owner, balance=0):\n        self.owner = owner\n        self._balance = balance  # encapsulation\n\n    def deposit(self, amount):\n        self._balance += amount`,
    analogy:
      "`Class` seperti cetak biru (blueprint) rumah, dan `Object` adalah rumah-rumah nyata yang dibangun dari cetak biru itu (masing-masing bisa punya warna cat dan penghuni berbeda).",
  },
  18: {
    answer:
      "`self` adalah referensi ke **object (instance) itu sendiri** yang sedang memanggil method. Di Python, `self` ditulis eksplisit sebagai parameter pertama pada setiap instance method agar method tahu data milik object mana yang harus dibaca atau diubah.",
    bulletPoints: [
      "Saat kamu menulis `akun_budi.deposit(50)`, Python di balik layar otomatis memanggil `BankAccount.deposit(akun_budi, 50)`.",
      "Nama `self` adalah konvensi wajib komunitas Python (mirip `this` di JavaScript/Java).",
    ],
    code: `class User:\n    def __init__(self, name):\n        self.name = name  # simpan di object ini\n\n    def greet(self):\n        return f"Halo, saya {self.name}"\n\nu = User("Alex")\nprint(u.greet())  # Halo, saya Alex`,
    analogy:
      "`self` seperti kata 'saya' — saat 100 karyawan punya SOP yang sama ('tunjukkan kartu namaku'), kata 'ku' (`self`) memastikan tiap orang menunjukkan kartu namanya sendiri.",
  },
  19: {
    answer:
      "**Class variable** didefinisikan langsung di dalam class dan **dipakai bersama** oleh semua object dari class tersebut. **Instance variable** didefinisikan lewat `self.xxx` di `__init__` dan **dimiliki terpisah** oleh masing-masing object.",
    bulletPoints: [
      "Pakai class variable untuk konstanta bersama (mis. `TAX_RATE = 0.11`).",
      "Jebakan umum: JANGAN menaruh list/dict mutable sebagai class variable kalau niatnya beda tiap object — semua object bakal berbagi list yang sama!",
    ],
    code: `class Employee:\n    company = "SWEST Corp"  # class variable (sama untuk semua)\n\n    def __init__(self, name):\n        self.name = name    # instance variable (unik per orang)\n\na = Employee("Ani")\nb = Employee("Budi")\nprint(a.company, b.company)  # SWEST Corp SWEST Corp`,
    analogy:
      "Class variable seperti alamat kantor yang sama untuk semua karyawan; instance variable seperti nomor rekening gaji yang berbeda untuk tiap karyawan.",
  },
  20: {
    answer:
      "Pada kode **Synchronous**, tugas dijalankan berurutan satu per satu — jika tugas A sedang menunggu respons HTTP/database selama 2 detik, seluruh program ikut diam menunggu. Pada **Asynchronous** (`async`/`await`), saat tugas A sedang menunggu I/O jaringan, program langsung beralih mengerjakan tugas B, C, D sehingga jauh lebih efisien untuk I/O.",
    bulletPoints: [
      "Sync → sederhana, cocok untuk script kecil atau komputasi CPU linear.",
      "Async → unggul untuk backend yang menangani ribuan request I/O bersamaan (FastAPI, crawler, bot).",
    ],
    code: `import asyncio\n\nasync def fetch_user(uid):\n    await asyncio.sleep(1)  # simulasi tunggu I/O jaringan\n    return f"user-{uid}"\n\n# 3 request jalan bareng -> selesai ~1 detik (bukan 3 detik!)\n# results = await asyncio.gather(fetch_user(1), fetch_user(2), fetch_user(3))`,
  },
  21: {
    answer:
      "GIL (Global Interpreter Lock) adalah kunci internal di CPython standar yang memastikan hanya **1 thread** yang bisa mengeksekusi Python bytecode pada satu waktu dalam 1 process. Akibatnya, multithreading di Python **tidak mempercepat tugas CPU-bound** (hitung matematika/enkripsi berat), tetapi tetap berguna untuk **I/O-bound** karena GIL dilepas saat menunggu jaringan/disk.",
    bulletPoints: [
      "Tugas CPU-bound (kompresi, ML, looping jutaan angka) → pakai `multiprocessing` (beda process, beda GIL) atau library C/Rust (NumPy/Polars).",
      "Tugas I/O-bound (HTTP API, query DB) → pakai `asyncio` atau `threading`.",
      "Catatan modern: Python 3.13+ memperkenalkan build eksperimental *free-threaded* (tanpa GIL).",
    ],
    code: `# CPU-bound -> Multiprocessing (manfaatkan banyak CPU core)\n# I/O-bound -> Asyncio atau Threading (GIL dilepas saat tunggu I/O)`,
  },
  22: {
    answer:
      "Ketiganya cara menjalankan banyak pekerjaan sekaligus di Python, namun berbeda cara kerja dan kegunaannya: **Asyncio** memakai 1 thread dengan event loop (paling hemat memori untuk ribuan koneksi I/O), **Threading** memakai banyak thread dalam 1 process (cocok untuk library I/O yang belum async), dan **Multiprocessing** membuat banyak process terpisah (sejati paralel di banyak CPU core untuk tugas berat).",
    bulletPoints: [
      "Asyncio: 1 thread, ribuan task I/O concurrent (FastAPI, aiohttp, websockets).",
      "Threading: beberapa thread, berbagi memori, bagus untuk I/O sync (requests, file).",
      "Multiprocessing: beberapa process, memori terpisah, lolos dari GIL — wajib untuk CPU-bound!",
    ],
    code: `# Panduan memilih dalam 3 detik:\n# Banyak tunggu jaringan/DB + library async? -> asyncio\n# Banyak tunggu jaringan/DB + library sync?  -> ThreadPoolExecutor\n# Hitungan CPU berat (image/video/math)?     -> ProcessPoolExecutor`,
    analogy:
      "Asyncio = 1 koki super cekatan mengurus 20 panci sekaligus; Threading = 4 koki di 1 dapur sempit berebut 1 kompor (GIL); Multiprocessing = 4 dapur terpisah lengkap dengan kompor masing-masing.",
  },
  23: {
    answer:
      "Gunakan `asyncio` ketika programmu menghabiskan sebagian besar waktunya untuk **menunggu I/O** (panggilan HTTP API, query database, baca Redis, WebSocket) dengan tingkat konkurensi tinggi. Jangan pakai `asyncio` untuk komputasi CPU berat karena 1 fungsi CPU-bound tanpa `await` akan membekukan seluruh event loop!",
    bulletPoints: [
      "Cocok: FastAPI backend, scraper ratusan URL, microservice aggregator, chat server.",
      "Jebakan fatal: memanggil `time.sleep(5)` atau `requests.get()` (blocking) di dalam `async def` akan membekukan semua request lain! Pakai `await asyncio.sleep(5)` atau `httpx.AsyncClient`.",
    ],
    code: `import asyncio\n\n# ❌ Blocking di dalam async def (membekukan event loop!)\n# time.sleep(2)\n\n# ✅ Non-blocking (serahkan kontrol ke event loop):\nawait asyncio.sleep(2)`,
    analogy:
      "Jika kamu memanggil fungsi blocking di dalam `asyncio`, itu seperti satu tamu di meja resepsionis yang tidak mau pergi selama 5 menit sehingga seluruh antrean di belakangnya macet total.",
  },
  24: {
    answer:
      "Event Loop adalah 'mesin pengatur jadwal' di inti `asyncio`. Ia terus memantau daftar task asynchronous: saat Task A menemui `await` (mis. menunggu respons DB), Event Loop langsung menjeda Task A, menjalankan Task B yang sudah siap, lalu membangunkan Task A kembali begitu respons DB tiba.",
    bulletPoints: [
      "Berjalan di 1 thread saja — tidak ada overhead context-switching OS seperti thread.",
      "Di Python modern, kamu cukup menjalankan `asyncio.run(main())` untuk membuat dan menutup event loop secara rapi.",
    ],
    code: `import asyncio\n\nasync def main():\n    print("Event loop sedang berjalan!")\n    await asyncio.sleep(0.1)\n\nasyncio.run(main())`,
  },
  25: {
    answer:
      "Coroutine adalah function asynchronous yang didefinisikan dengan `async def`. Berbeda dari function biasa, memanggil `my_coro()` tidak langsung menjalankan isinya — melainkan mengembalikan objek coroutine yang baru benar-benar berjalan saat di-`await` atau dijadwalkan dengan `asyncio.create_task()`.",
    bulletPoints: [
      "Jika kamu lupa menulis `await` saat memanggil coroutine, Python memunculkan warning: `RuntimeWarning: coroutine '...' was never awaited`.",
      "`await` hanya boleh ditulis di dalam function `async def`.",
    ],
    code: `async def ambil_data():\n    await asyncio.sleep(0.5)\n    return {"ok": True}\n\n# Harus di-await agar benar-benar jalan:\n# data = await ambil_data()`,
    analogy:
      "Memanggil coroutine tanpa `await` seperti mencetak resep makanan tanpa pernah menyalakan kompor — baru dimasak setelah kamu menekan `await`.",
  },
  26: {
    answer:
      "Race condition terjadi saat dua atau lebih thread/process/request membaca dan mengubah data yang sama secara bersamaan, sehingga hasil akhirnya jadi salah atau acak tergantung siapa yang lebih dulu selesai. Contoh paling klasik: dua request transfer bersamaan membaca saldo 100rb dan keduanya sukses menarik 100rb!",
    bulletPoints: [
      "Penyebab utamanya adalah operasi yang tidak atomik: `Read → Modify → Write` (`saldo = saldo - 100`).",
      "Sangat sulit di-debug karena sering baru muncul saat traffic tinggi di produksi, bukan di laptop lokal.",
    ],
    code: `# ❌ Rawan race condition di multithreading:\n# Thread A & B baca counter=0 bersamaan -> keduanya tulis 1 (padahal harusnya 2!)\ncounter += 1`,
  },
  27: {
    answer:
      "Race condition dicegah dengan memastikan hanya satu eksekusi yang boleh mengubah state kritis pada satu waktu — caranya berbeda tergantung levelnya: pakai `threading.Lock` / `asyncio.Lock` di dalam 1 proses, dan pakai **database transaction (`SELECT FOR UPDATE` / atomic `UPDATE`)** atau **unique constraint** untuk aplikasi multi-server.",
    bulletPoints: [
      "In-memory (1 server): `with lock:` untuk melindungi shared variable.",
      "Multi-server / Produksi: selalu lindungi di level database (atomic SQL update, unique index, atau optimistic locking `version`).",
    ],
    code: `import threading\n\nlock = threading.Lock()\ncounter = 0\n\ndef tambah_aman():\n    global counter\n    with lock:          # hanya 1 thread boleh masuk di sini\n        counter += 1`,
    analogy:
      "Seperti kunci pintu kamar mandi: selama ada orang di dalam (`with lock:`), orang berikutnya harus menunggu giliran di luar agar tidak bertabrakan.",
  },
  28: {
    answer:
      "Deadlock adalah kondisi macet permanen ketika Thread/Transaksi A memegang Lock 1 sambil menunggu Lock 2, sementara Thread/Transaksi B memegang Lock 2 sambil menunggu Lock 1 — keduanya saling tunggu selamanya.",
    bulletPoints: [
      "Cara paling ampuh mencegah deadlock: **Lock Ordering** — pastikan seluruh kode selalu mengunci resource dalam urutan yang sama (mis. selalu kunci `account_id` yang lebih kecil dulu saat transfer!).",
      "Tambahkan juga `timeout` pada lock agar sistem bisa mendeteksi dan pulih jika terjadi deadlock.",
    ],
    code: `# ✅ Cegah deadlock transfer antar rekening dengan urutan ID konsisten:\nfirst, second = sorted([from_id, to_id])\n# Kunci 'first' dulu, baru kunci 'second' -> mustahil saling silang!`,
  },
  29: {
    answer:
      "Memory leak di Python terjadi ketika objek yang sebenarnya sudah tidak dipakai **masih memiliki referensi** (mis. terus ditambahkan ke list/dict global, cache tanpa batas ukuran/TTL, atau event listener yang tidak pernah dilepas) sehingga Garbage Collector tidak bisa membersihkannya dan RAM terus membengkak sampai OOM.",
    bulletPoints: [
      "Penyebab tersering di backend Python: global dict cache tanpa batas (`CACHE[key] = val` selamanya) — gunakan `@lru_cache(maxsize=1000)` atau Redis dengan TTL!",
      "Deteksi di Python dengan module bawaan `tracemalloc` untuk melihat baris kode mana yang paling banyak mengalokasi memori.",
    ],
    code: `from functools import lru_cache\n\n# ✅ Aman: otomatis buang data terlama saat lewat 512 item\n@lru_cache(maxsize=512)\ndef hitung_berat(x):\n    return x * x`,
  },
  30: {
    answer:
      "Garbage Collection (GC) di CPython bekerja dengan 2 mekanisme: (1) **Reference Counting** (utama — begitu jumlah referensi ke sebuah objek jadi 0, memorinya langsung dibebaskan seketika), dan (2) **Cyclic GC** (berjalan berkala untuk membersihkan objek yang saling menunjuk melingkar `a -> b -> a` yang tidak bisa jadi 0 oleh reference counting).",
    bulletPoints: [
      "Reference counting membuat pembersihan memori di Python sangat cepat dan prediktif untuk sebagian besar objek.",
      "Cyclic GC berjalan dalam 3 generasi (Gen 0, 1, 2) berdasarkan prinsip bahwa objek baru lebih cepat tidak terpakai.",
    ],
    code: `import sys\na = [1, 2, 3]\nprint(sys.getrefcount(a))  # jumlah referensi aktif ke list 'a'\ndel a                      # refcount turun -> jika 0 langsung dibersihkan!`,
    analogy:
      "Reference counting seperti mematikan lampu ruang rapat otomatis begitu orang terakhir keluar; Cyclic GC seperti petugas malam yang mengecek ruangan terkunci yang lampunya lupa dimatikan.",
  },
  31: {
    answer:
      "**Shallow equality** hanya membandingkan referensi atau elemen level paling luar, sedangkan **deep equality** memeriksa isi seluruh struktur bersarang (nested list/dict) secara rekursif. Di Python, operator `==` pada `list` dan `dict` bawaan sudah melakukan **deep equality** secara otomatis!",
    bulletPoints: [
      "`{'a': [1, 2]} == {'a': [1, 2]}` di Python bernilai `True` (deep equality bawaan).",
      "Untuk custom `class`, secara default `==` membandingkan identitas objek (seperti `is`) kecuali kamu mengimplementasikan `__eq__` atau memakai `@dataclass`.",
    ],
    code: `from dataclasses import dataclass\n\n@dataclass\nclass Point:\n    x: int\n    y: int\n\nprint(Point(1, 2) == Point(1, 2))  # True ✅ (@dataclass otomatis buat __eq__)`,
    analogy:
      "Shallow equality seperti membandingkan dua koper hanya dari nomor resinya; deep equality seperti membuka kedua koper dan mengecek apakah seluruh baju di dalamnya sama persis.",
  },
  32: {
    answer:
      "Type hint adalah label tipe data pada parameter, variabel, dan return value di Python. Python sendiri **tidak memblokir** program saat runtime jika tipe salah, tetapi type hint membuat kode jauh lebih mudah dibaca, mengaktifkan autocomplete IDE, dan memungkinkan tool seperti `mypy`/`pyright` menangkap bug sebelum kode dijalankan!",
    bulletPoints: [
      "Sintaks modern Python 3.10+: gunakan `list[int]`, `dict[str, int]`, dan `str | None` (tidak perlu lagi import `List`, `Optional`).",
      "Sangat krusial di codebase tim besar dan wajib di FastAPI/Pydantic.",
    ],
    code: `def greet(name: str, age: int | None = None) -> str:\n    if age is not None:\n        return f"Halo {name}, umur {age}"\n    return f"Halo {name}"`,
    analogy:
      "Type hint seperti label isi di luar toples dapur ('Gula', 'Garam') — toplesnya tidak melarangmu mengisi apa pun, tapi kamu langsung tahu isinya tanpa harus mencicipi satu-satu.",
  },
  33: {
    answer:
      "Pydantic adalah library Python (inti versi v2 ditulis pakai Rust sehingga super cepat) untuk **validasi data dan parsing saat runtime** menggunakan type hints. Jika user mengirim JSON dengan `age: 'bukan_angka'` ke API FastAPI, Pydantic otomatis menolaknya dengan pesan error 422 yang jelas!",
    bulletPoints: [
      "Otomatis melakukan validasi, konversi tipe aman (mis. `'42'` → `42`), dan serialisasi ke JSON.",
      "Menjaga batas aplikasi (API request, env config, CSV row) agar data kotor tidak pernah masuk ke logika bisnis.",
    ],
    code: `from pydantic import BaseModel, EmailStr\n\nclass UserCreate(BaseModel):\n    name: str\n    email: EmailStr\n    age: int\n\n# Otomatis validasi saat dibuat; kalau email rusak -> ValidationError!`,
    analogy:
      "Jika Type Hint adalah papan petunjuk, Pydantic adalah satpam di pintu masuk yang benar-benar memeriksa setiap data masuk sesuai aturan sebelum boleh lewat.",
  },
  34: {
    answer:
      "Unit testing menguji **satu bagian terkecil kode** (mis. satu function perhitungan diskon atau validasi email) secara terisolasi tanpa menyentuh database, jaringan, atau API eksternal. Karena terisolasi, ratusan unit test bisa selesai dalam <1 detik dan langsung menangkap regresi saat kamu refactor kode.",
    bulletPoints: [
      "Framework standar di Python: `pytest` (jauh lebih ringkas daripada `unittest` bawaan).",
      "Pola AAA yang rapi: **Arrange** (siapkan input) → **Act** (panggil fungsi) → **Assert** (cek hasil).",
    ],
    code: `# test_discount.py (jalankan dengan: pytest)\ndef apply_discount(price: int, pct: int) -> int:\n    return price - (price * pct // 100)\n\ndef test_apply_discount():\n    assert apply_discount(100_000, 10) == 90_000`,
    analogy:
      "Seperti menguji rem sepeda di bengkel secara terpisah sebelum memasangnya ke sepeda dan mencobanya di jalan raya.",
  },
  35: {
    answer:
      "Ketiganya membentuk **Testing Pyramid** dengan trade-off kecepatan vs keyakinan: **Unit Test** menguji 1 fungsi terisolasi (tercepat, terbanyak), **Integration Test** menguji kerja sama antar komponen (mis. API + Database asli), dan **E2E Test** menguji alur penuh dari browser user sampai backend (paling realistis tapi paling lambat).",
    bulletPoints: [
      "Unit Test (70%): milidetik, deteksi bug logika paling cepat.",
      "Integration Test (20%): detik, memastikan SQL query, migrasi, & kontrak API benar-benar nyambung.",
      "E2E Test (10%): menit, fokus hanya ke jalur paling krusial (login, checkout, pembayaran).",
    ],
    code: `# Piramida Testing sehat:\n#   / E2E \\          <- sedikit, alur bisnis utama\n#  / Integr \\        <- sedang, API + DB + Queue\n# / Unit Tests \\     <- banyak, super cepat (<1 detik)`,
    analogy:
      "Unit = cek mesin mobil di meja kerja; Integration = pasang mesin + transmisi lalu nyalakan bersama; E2E = test drive mobil di jalan raya dari start sampai parkir.",
  },
  36: {
    answer:
      "Mocking mengganti dependency eksternal (seperti Payment Gateway, kirim email SMTP, atau API pihak ketiga) dengan objek tiruan yang bisa dikontrol saat testing. Dengan mock, test menjadi cepat, gratis, deterministik (tidak gagal karena internet putus), dan bisa mensimulasikan skenario error seperti timeout 504.",
    bulletPoints: [
      "Mock hal yang berada di **batas luar** (API eksternal, jam sistem, kirim email).",
      "Jangan over-mocking semua internal function — nanti test selalu hijau padahal kode aslinya rusak!",
    ],
    code: `from unittest.mock import Mock\n\npayment_api = Mock()\npayment_api.charge.return_value = {"status": "paid"}\n\n# Uji logika checkout tanpa benar-benar memotong kartu kredit!`,
  },
  37: {
    answer:
      "Dependency Injection (DI) berarti **memberikan dependency dari luar** (lewat parameter function atau `__init__`), bukannya membuat dependency tersebut secara keras (`hardcode`) di dalam class/function. Manfaat terbesarnya: kode jadi longgar (loose coupling) dan sangat mudah di-test karena dependency bisa diganti mock dalam 1 baris!",
    bulletPoints: [
      "Tanpa DI: `OrderService` bikin sendiri `StripeClient()` di dalamnya → susah diganti saat test atau saat pindah ke Midtrans.",
      "Dengan DI: `OrderService(payment_client)` → di produksi kirim `StripeClient()`, di test kirim `FakePaymentClient()`.",
    ],
    code: `# ✅ Dengan Dependency Injection:\nclass OrderService:\n    def __init__(self, payment_client):\n        self.payment = payment_client\n\n# Produksi: OrderService(MidtransClient())\n# Testing : OrderService(FakePaymentClient())`,
  },
  38: {
    answer:
      "SOLID adalah 5 prinsip desain agar kode OOP tidak menjadi kusut dan mudah berkembang tanpa merusak fitur lama. Kamu tidak perlu menghafal teori kaku — fokus pada intinya: tiap modul punya 1 tanggung jawab jelas dan bergantung pada abstraksi, bukan implementasi konkret.",
    bulletPoints: [
      "**S**ingle Responsibility: 1 class/modul cukup punya 1 alasan untuk berubah.",
      "**O**pen/Closed: mudah ditambah perilaku baru tanpa terus mengedit kode inti yang sudah stabil.",
      "**L**iskov Substitution: subclass harus bisa menggantikan parent class tanpa merusak ekspektasi.",
      "**I**nterface Segregation: pecah interface raksasa jadi interface kecil yang spesifik.",
      "**D**ependency Inversion: logika bisnis bergantung pada abstraksi/interface, bukan library konkret.",
    ],
    code: `# Contoh S (Single Responsibility):\n# ❌ 1 class UserManager urus validasi + simpan DB + kirim email + bikin PDF\n# ✅ Pisah jadi UserRepository (DB), EmailService (email), InvoiceGenerator (PDF)`,
  },
  39: {
    answer:
      "Clean Code adalah kode yang langsung dipahami rekan tim (dan dirimu sendiri 6 bulan kemudian) tanpa harus menebak-nebak. Kuncinya bukan kode paling pendek atau paling 'pintar', melainkan penamaan variabel yang jelas, function kecil dengan 1 tugas, minim nesting `if` berlapis (pakai early return), dan bebas duplikasi tak perlu.",
    bulletPoints: [
      "Nama jelas: `is_active_user` / `total_price_idr` jauh lebih baik daripada `flag` / `d`.",
      "Pakai **Early Return** (guard clause) untuk menghindari `if` bersarang 4 lapis.",
      "Komentar menjelaskan **KENAPA** keputusan itu diambil, bukan mengulang **APA** yang sudah jelas di kode.",
    ],
    code: `# ✅ Early Return (bersih & datar):\ndef get_discount(user):\n    if not user or not user.is_active:\n        return 0\n    if user.is_vip:\n        return 20\n    return 5`,
    analogy:
      "Clean code seperti buku resep yang rapi dengan takaran jelas — siapa pun yang masuk dapur bisa langsung memasak tanpa menebak arti singkatan rahasia koki sebelumnya.",
  },
  40: {
    answer:
      "Di Python, semua kondisi gagal saat runtime (seperti `ValueError`, `TypeError`, `KeyError`, `ZeroDivisionError`) direpresentasikan sebagai class turunan dari `Exception` (yang merupakan turunan `BaseException`). Istilah 'Error' pada nama class seperti `ValueError` hanyalah penamaan untuk jenis exception tertentu, bukan kategori terpisah di luar sistem exception.",
    bulletPoints: [
      "Hirarki: `BaseException` → `SystemExit` / `KeyboardInterrupt` (jangan ditangkap!) vs `Exception` (error aplikasi normal).",
      "Selalu tangkap `except Exception:` (atau lebih spesifik lagi seperti `ValueError`), JANGAN `except BaseException:` agar `Ctrl+C` tetap bisa menghentikan program!",
    ],
    code: `issubclass(ValueError, Exception)  # True\nissubclass(KeyError, Exception)    # True\n\n# ✅ Tangkap spesifik, bukan BaseException:\ntry:\n    data = payload["user_id"]\nexcept KeyError:\n    print("user_id wajib diisi")`,
    analogy:
      "`Exception` adalah payung besarnya, sedangkan `ValueError`, `KeyError`, dan `TimeoutError` adalah jenis-jenis masalah spesifik di bawah payung tersebut.",
  },
};
