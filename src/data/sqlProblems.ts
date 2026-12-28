export type SqlSection = "general" | "advanced";
export type SqlDifficulty = "Easy" | "Medium" | "Hard";

export interface SqlTableSchema {
  tableName: string;
  columns: { name: string; type: string; note?: string }[];
}

export interface SqlTestCase {
  id: string;
  name: string;
  description: string;
  isEdgeCase: boolean;
  seedSql: string;
}

export interface SqlApproach {
  title: string;
  sql: string;
  explanation: string;
}

export interface SqlProblem {
  id: number;
  section: SqlSection;
  difficulty: SqlDifficulty;
  title: string;
  topics: string[];
  prompt: string;
  expectedColumns: string[];
  orderSensitive: boolean;
  schemaPreview: SqlTableSchema[];
  schemaSql: string;
  starterSql: string;
  solutionSql: string;
  hints: string[];
  edgeCases: string[];
  approaches: SqlApproach[];
  testCases: SqlTestCase[];
}

export const SQL_PROBLEMS: SqlProblem[] = [
  // =========================================================================
  // SECTION 1: SQL UMUM & GENERAL (8 SOAL)
  // =========================================================================
  {
    id: 1,
    section: "general",
    difficulty: "Easy",
    title: "Filter Karyawan Engineering Bergaji Tinggi",
    topics: ["WHERE", "ORDER BY", "IS NOT NULL"],
    prompt:
      "Tampilkan `name` dan `salary` semua karyawan di departemen `'Engineering'` yang memiliki gaji minimal `10000` (inklusif). Urutkan dari gaji tertinggi ke terendah, lalu berdasarkan `name` naik (A–Z).",
    expectedColumns: ["name", "salary"],
    orderSensitive: true,
    schemaPreview: [
      {
        tableName: "employees",
        columns: [
          { name: "id", type: "INT" },
          { name: "name", type: "TEXT" },
          { name: "department", type: "TEXT" },
          { name: "salary", type: "INT", note: "bisa NULL" },
        ],
      },
    ],
    schemaSql: `
      CREATE TABLE employees (
        id INT PRIMARY KEY,
        name TEXT NOT NULL,
        department TEXT,
        salary INT
      );
    `,
    starterSql: `SELECT name, salary
FROM employees
WHERE ...
ORDER BY ...;`,
    solutionSql: `SELECT name, salary
FROM employees
WHERE department = 'Engineering'
  AND salary >= 10000
ORDER BY salary DESC, name ASC;`,
    hints: [
      "Gunakan operator `>=` untuk batas inklusif minimal 10000.",
      "Tambahkan tie-breaker `name ASC` di klausa `ORDER BY`.",
    ],
    edgeCases: [
      "Gaji tepat 10000 harus ikut masuk (`>=`, bukan `>`).",
      "Nilai `salary` atau `department` yang `NULL` otomatis tereliminasi oleh perbandingan `=` dan `>=`.",
      "Jika dua karyawan punya gaji sama, urutan harus konsisten berdasarkan `name ASC`.",
    ],
    approaches: [
      {
        title: "Filter WHERE + Multi-Column ORDER BY",
        sql: `SELECT name, salary
FROM employees
WHERE department = 'Engineering'
  AND salary >= 10000
ORDER BY salary DESC, name ASC;`,
        explanation:
          "Perbandingan `salary >= 10000` otomatis mengabaikan baris dengan `salary IS NULL` karena `NULL >= 10000` bernilai UNKNOWN.",
      },
    ],
    testCases: [
      {
        id: "main",
        name: "Dataset Utama",
        description: "Campuran departemen & gaji normal.",
        isEdgeCase: false,
        seedSql: `
          INSERT INTO employees VALUES
            (1, 'Budi', 'Engineering', 12000),
            (2, 'Ani', 'Engineering', 15000),
            (3, 'Citra', 'Product', 18000),
            (4, 'Deni', 'Engineering', 9500),
            (5, 'Eka', 'Engineering', 12000);
        `,
      },
      {
        id: "edge-boundary-null",
        name: "Edge Case: Batas Tepat 10000 & NULL",
        description: "Menguji batas inklusif 10000 dan kolom salary/department bernilai NULL.",
        isEdgeCase: true,
        seedSql: `
          INSERT INTO employees VALUES
            (1, 'Zara', 'Engineering', 10000),
            (2, 'Alya', 'Engineering', NULL),
            (3, 'Riko', NULL, 20000),
            (4, 'Bima', 'Engineering', 10000);
        `,
      },
    ],
  },
  {
    id: 2,
    section: "general",
    difficulty: "Easy",
    title: "Total Penjualan per Kategori (GROUP BY & HAVING)",
    topics: ["GROUP BY", "HAVING", "SUM"],
    prompt:
      "Hitung total penjualan (`total_sales`) per `category` dari tabel `sales` untuk transaksi berstatus `'completed'`. Hanya tampilkan kategori yang `total_sales`-nya minimal `500`. Urutkan dari `total_sales` terbesar.",
    expectedColumns: ["category", "total_sales"],
    orderSensitive: true,
    schemaPreview: [
      {
        tableName: "sales",
        columns: [
          { name: "id", type: "INT" },
          { name: "category", type: "TEXT" },
          { name: "amount", type: "INT" },
          { name: "status", type: "TEXT", note: "'completed' | 'cancelled'" },
        ],
      },
    ],
    schemaSql: `
      CREATE TABLE sales (
        id INT PRIMARY KEY,
        category TEXT NOT NULL,
        amount INT NOT NULL,
        status TEXT NOT NULL
      );
    `,
    starterSql: `SELECT category, SUM(amount) AS total_sales
FROM sales
WHERE ...
GROUP BY ...
HAVING ...
ORDER BY total_sales DESC;`,
    solutionSql: `SELECT category, SUM(amount) AS total_sales
FROM sales
WHERE status = 'completed'
GROUP BY category
HAVING SUM(amount) >= 500
ORDER BY total_sales DESC;`,
    hints: [
      "Filter baris (`status = 'completed'`) dilakukan di `WHERE` SEBELUM `GROUP BY`.",
      "Filter hasil agregasi (`SUM(amount) >= 500`) dilakukan di `HAVING` SETELAH `GROUP BY`.",
    ],
    edgeCases: [
      "Jangan menaruh `SUM(amount) >= 500` di `WHERE` — itu akan menyebabkan syntax error.",
      "Transaksi `'cancelled'` tidak boleh ikut dihitung ke total kategori.",
      "Jika tidak ada kategori yang mencapai 500, hasil harus 0 baris.",
    ],
    approaches: [
      {
        title: "WHERE sebelum GROUP BY, HAVING sesudah GROUP BY",
        sql: `SELECT category, SUM(amount) AS total_sales
FROM sales
WHERE status = 'completed'
GROUP BY category
HAVING SUM(amount) >= 500
ORDER BY total_sales DESC;`,
        explanation:
          "Urutan eksekusi SQL: `FROM` → `WHERE` → `GROUP BY` → `HAVING` → `SELECT` → `ORDER BY`.",
      },
    ],
    testCases: [
      {
        id: "main",
        name: "Dataset Utama",
        description: "Beberapa kategori dengan campuran completed & cancelled.",
        isEdgeCase: false,
        seedSql: `
          INSERT INTO sales VALUES
            (1, 'Books', 300, 'completed'),
            (2, 'Books', 250, 'completed'),
            (3, 'Electronics', 900, 'completed'),
            (4, 'Toys', 400, 'completed'),
            (5, 'Toys', 600, 'cancelled');
        `,
      },
      {
        id: "edge-exact-500",
        name: "Edge Case: Tepat 500 & Semua Cancelled",
        description: "Kategori pas 500 masuk; kategori yang hanya punya transaksi cancelled tidak boleh masuk.",
        isEdgeCase: true,
        seedSql: `
          INSERT INTO sales VALUES
            (1, 'Audio', 500, 'completed'),
            (2, 'Fashion', 1200, 'cancelled'),
            (3, 'Home', 499, 'completed');
        `,
      },
    ],
  },
  {
    id: 3,
    section: "general",
    difficulty: "Easy",
    title: "Pelanggan yang Belum Pernah Order (LEFT JOIN Anti-Join)",
    topics: ["LEFT JOIN", "IS NULL", "Anti-Join"],
    prompt:
      "Tampilkan `id` dan `name` dari semua pelanggan di tabel `customers` yang **tidak pernah** membuat order sama sekali di tabel `orders`. Urutkan berdasarkan `id` naik.",
    expectedColumns: ["id", "name"],
    orderSensitive: true,
    schemaPreview: [
      {
        tableName: "customers",
        columns: [
          { name: "id", type: "INT" },
          { name: "name", type: "TEXT" },
        ],
      },
      {
        tableName: "orders",
        columns: [
          { name: "id", type: "INT" },
          { name: "customer_id", type: "INT" },
          { name: "total", type: "INT" },
        ],
      },
    ],
    schemaSql: `
      CREATE TABLE customers (
        id INT PRIMARY KEY,
        name TEXT NOT NULL
      );
      CREATE TABLE orders (
        id INT PRIMARY KEY,
        customer_id INT,
        total INT
      );
    `,
    starterSql: `SELECT c.id, c.name
FROM customers c
LEFT JOIN orders o ON ...
WHERE ...
ORDER BY c.id ASC;`,
    solutionSql: `SELECT c.id, c.name
FROM customers c
LEFT JOIN orders o ON c.id = o.customer_id
WHERE o.id IS NULL
ORDER BY c.id ASC;`,
    hints: [
      "Lakukan `LEFT JOIN` dari `customers` ke `orders`, lalu cek baris yang tidak punya pasangan (`o.id IS NULL`).",
      "Alternatif yang sama amannya: `WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.customer_id = c.id)`.",
    ],
    edgeCases: [
      "Jangan pakai `NOT IN (SELECT customer_id FROM orders)` tanpa filter `IS NOT NULL` — jika ada 1 baris `customer_id IS NULL` di `orders`, `NOT IN` mengembalikan 0 baris!",
      "Pelanggan dengan banyak order tetap tidak boleh muncul.",
    ],
    approaches: [
      {
        title: "Pendekatan 1 — LEFT JOIN + IS NULL (Anti-Join)",
        sql: `SELECT c.id, c.name
FROM customers c
LEFT JOIN orders o ON c.id = o.customer_id
WHERE o.id IS NULL
ORDER BY c.id ASC;`,
        explanation:
          "Klasik, mudah dibaca, dan aman terhadap nilai NULL pada kolom `orders.customer_id`.",
      },
      {
        title: "Pendekatan 2 — NOT EXISTS (Sering Lebih Cepat di Optimizer)",
        sql: `SELECT c.id, c.name
FROM customers c
WHERE NOT EXISTS (
  SELECT 1 FROM orders o WHERE o.customer_id = c.id
)
ORDER BY c.id ASC;`,
        explanation:
          "Langsung berhenti (short-circuit) begitu menemukan 1 order cocok, dan kebal jebakan NULL.",
      },
    ],
    testCases: [
      {
        id: "main",
        name: "Dataset Utama",
        description: "Sebagian pelanggan punya order, sebagian belum.",
        isEdgeCase: false,
        seedSql: `
          INSERT INTO customers VALUES (1, 'Andi'), (2, 'Bella'), (3, 'Candra'), (4, 'Dina');
          INSERT INTO orders VALUES (10, 1, 100), (11, 1, 200), (12, 3, 50);
        `,
      },
      {
        id: "edge-null-customer",
        name: "Edge Case: Ada NULL di orders.customer_id",
        description: "Menjebak query yang memakai NOT IN tanpa filter NULL.",
        isEdgeCase: true,
        seedSql: `
          INSERT INTO customers VALUES (1, 'Nadia'), (2, 'Rama');
          INSERT INTO orders VALUES (10, 1, 90), (11, NULL, 40);
        `,
      },
    ],
  },
  {
    id: 4,
    section: "general",
    difficulty: "Easy",
    title: "Deteksi Email Duplikat",
    topics: ["GROUP BY", "HAVING", "COUNT"],
    prompt:
      "Temukan semua `email` di tabel `users` yang muncul lebih dari satu kali, beserta jumlah kemunculannya (`occurrences`). Abaikan `email` yang `NULL`. Urutkan berdasarkan `email` naik.",
    expectedColumns: ["email", "occurrences"],
    orderSensitive: true,
    schemaPreview: [
      {
        tableName: "users",
        columns: [
          { name: "id", type: "INT" },
          { name: "email", type: "TEXT", note: "bisa NULL" },
        ],
      },
    ],
    schemaSql: `
      CREATE TABLE users (
        id INT PRIMARY KEY,
        email TEXT
      );
    `,
    starterSql: `SELECT email, COUNT(*) AS occurrences
FROM users
WHERE ...
GROUP BY email
HAVING ...
ORDER BY email ASC;`,
    solutionSql: `SELECT email, COUNT(*) AS occurrences
FROM users
WHERE email IS NOT NULL
GROUP BY email
HAVING COUNT(*) > 1
ORDER BY email ASC;`,
    hints: [
      "Tambahkan `WHERE email IS NOT NULL` agar 2 baris `NULL` tidak ikut dikelompokkan sebagai email duplikat.",
      "Gunakan `HAVING COUNT(*) > 1`.",
    ],
    edgeCases: [
      "Di SQL, `GROUP BY` mengelompokkan semua nilai `NULL` ke dalam 1 grup! Tanpa `WHERE email IS NOT NULL`, 2 baris `NULL` akan dilaporkan sebagai duplikat.",
    ],
    approaches: [
      {
        title: "WHERE IS NOT NULL + GROUP BY + HAVING",
        sql: `SELECT email, COUNT(*) AS occurrences
FROM users
WHERE email IS NOT NULL
GROUP BY email
HAVING COUNT(*) > 1
ORDER BY email ASC;`,
        explanation: "Paling bersih dan langsung menyingkirkan grup NULL sejak awal.",
      },
    ],
    testCases: [
      {
        id: "main",
        name: "Dataset Utama",
        description: "Ada email duplikat 2x dan 3x.",
        isEdgeCase: false,
        seedSql: `
          INSERT INTO users VALUES
            (1, 'a@mail.com'),
            (2, 'b@mail.com'),
            (3, 'a@mail.com'),
            (4, 'c@mail.com'),
            (5, 'c@mail.com'),
            (6, 'c@mail.com');
        `,
      },
      {
        id: "edge-multiple-nulls",
        name: "Edge Case: Banyak Baris NULL",
        description: "Dua baris NULL tidak boleh dianggap email duplikat.",
        isEdgeCase: true,
        seedSql: `
          INSERT INTO users VALUES
            (1, NULL),
            (2, NULL),
            (3, 'solo@mail.com'),
            (4, 'dup@mail.com'),
            (5, 'dup@mail.com');
        `,
      },
    ],
  },
  {
    id: 5,
    section: "general",
    difficulty: "Easy",
    title: "Kategorisasi Nilai Order dengan CASE WHEN",
    topics: ["CASE WHEN", "IS NULL"],
    prompt:
      "Dari tabel `orders`, tampilkan `id` dan kolom kategori `tier` dengan aturan: `amount IS NULL` → `'Unknown'`, `amount < 100` → `'Small'`, `100 <= amount < 500` → `'Medium'`, dan `amount >= 500` → `'Large'`. Urutkan berdasarkan `id` naik.",
    expectedColumns: ["id", "tier"],
    orderSensitive: true,
    schemaPreview: [
      {
        tableName: "orders",
        columns: [
          { name: "id", type: "INT" },
          { name: "amount", type: "INT", note: "bisa NULL" },
        ],
      },
    ],
    schemaSql: `
      CREATE TABLE orders (
        id INT PRIMARY KEY,
        amount INT
      );
    `,
    starterSql: `SELECT
  id,
  CASE
    WHEN amount IS NULL THEN 'Unknown'
    ...
  END AS tier
FROM orders
ORDER BY id ASC;`,
    solutionSql: `SELECT
  id,
  CASE
    WHEN amount IS NULL THEN 'Unknown'
    WHEN amount < 100 THEN 'Small'
    WHEN amount < 500 THEN 'Medium'
    ELSE 'Large'
  END AS tier
FROM orders
ORDER BY id ASC;`,
    hints: [
      "Tangani `WHEN amount IS NULL` paling pertama sebelum masuk ke cabang `ELSE`.",
      "`CASE WHEN` dievaluasi berurutan dari atas ke bawah, jadi cabang pertama yang benar akan langsung diambil.",
    ],
    edgeCases: [
      "Jika `amount IS NULL` tidak ditangani di awal, baris `NULL` akan jatuh ke cabang `ELSE 'Large'` — bug klasik di produksi!",
      "Periksa nilai batas tepat `100` (Medium) dan `500` (Large).",
    ],
    approaches: [
      {
        title: "Ordered CASE WHEN dengan Guard NULL di Awal",
        sql: `SELECT
  id,
  CASE
    WHEN amount IS NULL THEN 'Unknown'
    WHEN amount < 100 THEN 'Small'
    WHEN amount < 500 THEN 'Medium'
    ELSE 'Large'
  END AS tier
FROM orders
ORDER BY id ASC;`,
        explanation:
          "Menaruh `IS NULL` di posisi pertama memastikan `ELSE` hanya menerima nilai non-null `>= 500`.",
      },
    ],
    testCases: [
      {
        id: "main",
        name: "Dataset Utama + Boundary & NULL",
        description: "Mencakup Small, batas 100, Medium, batas 500, Large, dan NULL.",
        isEdgeCase: false,
        seedSql: `
          INSERT INTO orders VALUES
            (1, 50),
            (2, 100),
            (3, 499),
            (4, 500),
            (5, NULL),
            (6, 0);
        `,
      },
    ],
  },
  {
    id: 6,
    section: "general",
    difficulty: "Medium",
    title: "Total Belanja Semua Pelanggan (LEFT JOIN + COALESCE)",
    topics: ["LEFT JOIN", "COALESCE", "GROUP BY"],
    prompt:
      "Tampilkan `name` dan `total_spent` untuk **semua** pelanggan di tabel `customers`. Jika pelanggan belum pernah punya order `'paid'`, tampilkan `0` (bukan `NULL`, dan pelanggan tetap harus muncul!). Urutkan dari `total_spent` terbesar, lalu `name` A–Z.",
    expectedColumns: ["name", "total_spent"],
    orderSensitive: true,
    schemaPreview: [
      {
        tableName: "customers",
        columns: [
          { name: "id", type: "INT" },
          { name: "name", type: "TEXT" },
        ],
      },
      {
        tableName: "orders",
        columns: [
          { name: "id", type: "INT" },
          { name: "customer_id", type: "INT" },
          { name: "amount", type: "INT" },
          { name: "status", type: "TEXT" },
        ],
      },
    ],
    schemaSql: `
      CREATE TABLE customers (
        id INT PRIMARY KEY,
        name TEXT NOT NULL
      );
      CREATE TABLE orders (
        id INT PRIMARY KEY,
        customer_id INT NOT NULL,
        amount INT NOT NULL,
        status TEXT NOT NULL
      );
    `,
    starterSql: `SELECT
  c.name,
  ... AS total_spent
FROM customers c
LEFT JOIN orders o ON ...
GROUP BY c.id, c.name
ORDER BY total_spent DESC, c.name ASC;`,
    solutionSql: `SELECT
  c.name,
  COALESCE(SUM(o.amount), 0) AS total_spent
FROM customers c
LEFT JOIN orders o
  ON c.id = o.customer_id AND o.status = 'paid'
GROUP BY c.id, c.name
ORDER BY total_spent DESC, c.name ASC;`,
    hints: [
      "Taruh syarat `o.status = 'paid'` di klausa `ON`, BUKAN di `WHERE`!",
      "Jika syarat `o.status = 'paid'` ditaruh di `WHERE`, `LEFT JOIN` akan diam-diam berubah jadi `INNER JOIN` dan pelanggan tanpa order akan hilang.",
    ],
    edgeCases: [
      "Jebakan klasik: `LEFT JOIN ... WHERE o.status = 'paid'` menghilangkan pelanggan yang tidak punya order atau hanya punya order `'cancelled'`.",
      "Pelanggan dengan nama sama tapi `id` berbeda tetap aman karena `GROUP BY c.id, c.name`.",
    ],
    approaches: [
      {
        title: "Filter di klausa ON + COALESCE",
        sql: `SELECT
  c.name,
  COALESCE(SUM(o.amount), 0) AS total_spent
FROM customers c
LEFT JOIN orders o
  ON c.id = o.customer_id AND o.status = 'paid'
GROUP BY c.id, c.name
ORDER BY total_spent DESC, c.name ASC;`,
        explanation:
          "Menaruh filter tabel kanan di `ON` menjaga semua baris dari tabel kiri (`customers`) tetap bertahan.",
      },
    ],
    testCases: [
      {
        id: "main",
        name: "Dataset Utama",
        description: "Ada pelanggan paid, hanya cancelled, dan belum pernah order.",
        isEdgeCase: false,
        seedSql: `
          INSERT INTO customers VALUES (1, 'Budi'), (2, 'Siti'), (3, 'Rian');
          INSERT INTO orders VALUES
            (1, 1, 200, 'paid'),
            (2, 1, 150, 'paid'),
            (3, 2, 500, 'cancelled');
        `,
      },
    ],
  },
  {
    id: 7,
    section: "general",
    difficulty: "Medium",
    title: "Karyawan Bergaji Di Atas Rata-Rata Perusahaan",
    topics: ["Subquery", "AVG"],
    prompt:
      "Tampilkan `name` dan `salary` karyawan yang gajinya **lebih besar** dari rata-rata gaji seluruh perusahaan (hanya menghitung karyawan yang gajinya tidak `NULL`). Urutkan dari gaji tertinggi, lalu `name` A–Z.",
    expectedColumns: ["name", "salary"],
    orderSensitive: true,
    schemaPreview: [
      {
        tableName: "employees",
        columns: [
          { name: "id", type: "INT" },
          { name: "name", type: "TEXT" },
          { name: "salary", type: "INT", note: "bisa NULL" },
        ],
      },
    ],
    schemaSql: `
      CREATE TABLE employees (
        id INT PRIMARY KEY,
        name TEXT NOT NULL,
        salary INT
      );
    `,
    starterSql: `SELECT name, salary
FROM employees
WHERE salary > (SELECT ... FROM employees)
ORDER BY salary DESC, name ASC;`,
    solutionSql: `SELECT name, salary
FROM employees
WHERE salary > (SELECT AVG(salary) FROM employees)
ORDER BY salary DESC, name ASC;`,
    hints: [
      "Fungsi agregat `AVG(salary)` di SQL secara default sudah mengabaikan `NULL` (tidak menganggap `NULL` sebagai 0).",
      "Gunakan scalar subquery `(SELECT AVG(salary) FROM employees)` di dalam `WHERE`.",
    ],
    edgeCases: [
      "Jangan pakai `AVG(COALESCE(salary, 0))` — itu salah menurunkan rata-rata jika ada baris `NULL`.",
      "Jika semua karyawan bergaji sama, tidak ada yang lebih besar dari rata-rata (hasil 0 baris).",
    ],
    approaches: [
      {
        title: "Scalar Subquery dengan AVG()",
        sql: `SELECT name, salary
FROM employees
WHERE salary > (SELECT AVG(salary) FROM employees)
ORDER BY salary DESC, name ASC;`,
        explanation:
          "`AVG(salary)` otomatis mengabaikan `NULL`, dan `salary > (...)` juga mengabaikan baris `NULL`.",
      },
    ],
    testCases: [
      {
        id: "main",
        name: "Dataset Utama + NULL",
        description: "Rata-rata (100+200+300)/3 = 200 (NULL tidak dihitung).",
        isEdgeCase: false,
        seedSql: `
          INSERT INTO employees VALUES
            (1, 'Ani', 100),
            (2, 'Budi', 200),
            (3, 'Citra', 300),
            (4, 'Deni', NULL);
        `,
      },
      {
        id: "edge-all-equal",
        name: "Edge Case: Semua Gaji Sama",
        description: "Tidak ada yang strictly di atas rata-rata → 0 baris.",
        isEdgeCase: true,
        seedSql: `
          INSERT INTO employees VALUES (1, 'A', 100), (2, 'B', 100);
        `,
      },
    ],
  },
  {
    id: 8,
    section: "general",
    difficulty: "Medium",
    title: "Conditional Aggregation: Order Sukses vs Gagal per Hari",
    topics: ["CASE WHEN", "GROUP BY", "Pivot"],
    prompt:
      "Dari tabel `payments`, hitung per `pay_date`: jumlah transaksi sukses (`paid_count`), jumlah transaksi gagal (`failed_count`), dan total nominal sukses (`paid_amount`, `0` jika tidak ada). Urutkan berdasarkan `pay_date` naik.",
    expectedColumns: ["pay_date", "paid_count", "failed_count", "paid_amount"],
    orderSensitive: true,
    schemaPreview: [
      {
        tableName: "payments",
        columns: [
          { name: "id", type: "INT" },
          { name: "pay_date", type: "TEXT", note: "YYYY-MM-DD" },
          { name: "amount", type: "INT" },
          { name: "status", type: "TEXT", note: "'paid' | 'failed'" },
        ],
      },
    ],
    schemaSql: `
      CREATE TABLE payments (
        id INT PRIMARY KEY,
        pay_date TEXT NOT NULL,
        amount INT NOT NULL,
        status TEXT NOT NULL
      );
    `,
    starterSql: `SELECT
  pay_date,
  SUM(CASE WHEN status = 'paid' THEN 1 ELSE 0 END) AS paid_count,
  ...
FROM payments
GROUP BY pay_date
ORDER BY pay_date ASC;`,
    solutionSql: `SELECT
  pay_date,
  SUM(CASE WHEN status = 'paid' THEN 1 ELSE 0 END) AS paid_count,
  SUM(CASE WHEN status = 'failed' THEN 1 ELSE 0 END) AS failed_count,
  SUM(CASE WHEN status = 'paid' THEN amount ELSE 0 END) AS paid_amount
FROM payments
GROUP BY pay_date
ORDER BY pay_date ASC;`,
    hints: [
      "Gunakan `SUM(CASE WHEN status = ... THEN 1 ELSE 0 END)` agar selalu menghasilkan `0` (bukan `NULL`) saat tidak ada baris cocok.",
    ],
    edgeCases: [
      "Pada tanggal yang semua transaksinya `'failed'`, `paid_amount` harus `0`, bukan `NULL`.",
    ],
    approaches: [
      {
        title: "Single-Pass Conditional Aggregation",
        sql: `SELECT
  pay_date,
  SUM(CASE WHEN status = 'paid' THEN 1 ELSE 0 END) AS paid_count,
  SUM(CASE WHEN status = 'failed' THEN 1 ELSE 0 END) AS failed_count,
  SUM(CASE WHEN status = 'paid' THEN amount ELSE 0 END) AS paid_amount
FROM payments
GROUP BY pay_date
ORDER BY pay_date ASC;`,
        explanation:
          "Jauh lebih efisien daripada melakukan 2 subquery atau 2 self-join karena tabel hanya di-scan satu kali.",
      },
    ],
    testCases: [
      {
        id: "main",
        name: "Dataset Utama + Hari Tanpa Paid",
        description: "Hari ke-2 hanya berisi transaksi failed sehingga paid_amount wajib 0.",
        isEdgeCase: false,
        seedSql: `
          INSERT INTO payments VALUES
            (1, '2026-01-01', 100, 'paid'),
            (2, '2026-01-01', 250, 'paid'),
            (3, '2026-01-01', 50, 'failed'),
            (4, '2026-01-02', 300, 'failed');
        `,
      },
    ],
  },

  // =========================================================================
  // SECTION 2: SQL ADVANCED & EDGE CASES (8 SOAL)
  // =========================================================================
  {
    id: 9,
    section: "advanced",
    difficulty: "Medium",
    title: "Second Highest Salary (Skalar + Semua Edge Cases)",
    topics: ["Subquery", "MAX", "DENSE_RANK", "NULL Edge Cases"],
    prompt:
      "Cari **1 angka gaji tertinggi ke-2 yang unik** dari tabel `employees` dengan nama kolom `second_highest_salary`. Jika tidak ada gaji tertinggi ke-2 (tabel kosong, hanya 1 karyawan, atau semua gaji sama), query **wajib mengembalikan 1 baris berisi `NULL`** (bukan 0 baris!). Abaikan nilai `salary` yang `NULL`.",
    expectedColumns: ["second_highest_salary"],
    orderSensitive: false,
    schemaPreview: [
      {
        tableName: "employees",
        columns: [
          { name: "id", type: "INT" },
          { name: "name", type: "TEXT" },
          { name: "salary", type: "INT", note: "bisa duplikat, 0, atau NULL" },
        ],
      },
    ],
    schemaSql: `
      CREATE TABLE employees (
        id INT PRIMARY KEY,
        name TEXT NOT NULL,
        salary INT
      );
    `,
    starterSql: `-- Coba tulis query yang lolos SEMUA 5 test case (termasuk duplikat puncak, NULL, dan 1 baris!)
SELECT MAX(salary) AS second_highest_salary
FROM employees
WHERE ...;`,
    solutionSql: `SELECT MAX(salary) AS second_highest_salary
FROM employees
WHERE salary < (SELECT MAX(salary) FROM employees);`,
    hints: [
      "Pendekatan paling ringkas & portable: `SELECT MAX(salary) AS second_highest_salary FROM employees WHERE salary < (SELECT MAX(salary) FROM employees);`.",
      "Kalau pakai `LIMIT 1 OFFSET 1`, wajib pakai `DISTINCT`, `WHERE salary IS NOT NULL`, dan dibungkus subquery skalar `SELECT (...) AS second_highest_salary` agar tetap mengembalikan 1 baris `NULL` saat tidak ada hasil.",
    ],
    edgeCases: [
      "Gaji duplikat / seri di puncak `(100, 100, 80)`: `LIMIT 1 OFFSET 1` tanpa `DISTINCT` dan `ROW_NUMBER()` salah mengembalikan `100`; `RANK()` memberi 1, 1, 3 (tidak ada rank 2 → salah); `DENSE_RANK()` memberi 1, 1, 2 → benar `80`.",
      "Kurang dari 2 gaji unik (tabel kosong, 1 baris, atau semua gaji sama `100, 100`): `LIMIT 1 OFFSET 1` atau `WHERE rnk = 2` polos mengembalikan **0 baris**, bukan `NULL`. Bungkus dengan `MAX(...)` atau subquery skalar `SELECT (...)`.",
      "Ada `NULL` di kolom `salary` `(100, NULL, 80)`: di PostgreSQL, default `ORDER BY salary DESC` adalah `NULLS FIRST`! Tanpa `WHERE salary IS NOT NULL`, `NULL` bisa menempati urutan ke-1 dan mendorong `100` jadi urutan ke-2.",
      "Gaji `0` atau negatif: hindari `COALESCE(..., 0)` kecuali disyaratkan, karena rancu antara 'tidak ada gaji ke-2' vs 'gaji ke-2 memang 0'.",
      "Portabilitas dialek: `LIMIT 1 OFFSET 1` tidak berlaku di SQL Server (`OFFSET 1 ROW FETCH NEXT 1 ROW ONLY`). `MAX() + Subquery` dan `DENSE_RANK()` jauh lebih portable.",
    ],
    approaches: [
      {
        title: "Pendekatan 1 — MAX() + Subquery (Paling Ringkas & Portable)",
        sql: `SELECT MAX(salary) AS second_highest_salary
FROM employees
WHERE salary < (SELECT MAX(salary) FROM employees);`,
        explanation:
          "Aman lintas database (PostgreSQL, MySQL, SQL Server, Oracle, SQLite), kebal duplikat puncak, kebal NULL, dan otomatis mengembalikan 1 baris NULL bila tidak ada gaji ke-2.",
      },
      {
        title: "Pendekatan 2 — DENSE_RANK() + MAX() (Mudah Diubah ke Peringkat ke-N)",
        sql: `WITH ranked AS (
  SELECT
    salary,
    DENSE_RANK() OVER (ORDER BY salary DESC) AS rnk
  FROM employees
  WHERE salary IS NOT NULL
)
SELECT MAX(salary) AS second_highest_salary
FROM ranked
WHERE rnk = 2;`,
        explanation:
          "Sangat fleksibel untuk interview: gampang diubah ke `rnk = N` atau ditambah `PARTITION BY department_id`.",
      },
      {
        title: "Pendekatan 3 — DISTINCT + LIMIT/OFFSET (Dibungkus Subquery Skalar)",
        sql: `SELECT (
  SELECT DISTINCT salary
  FROM employees
  WHERE salary IS NOT NULL
  ORDER BY salary DESC
  LIMIT 1 OFFSET 1
) AS second_highest_salary;`,
        explanation:
          "Subquery skalar luar memastikan hasil tetap 1 baris `NULL` ketika subquery dalam menghasilkan 0 baris.",
      },
    ],
    testCases: [
      {
        id: "main",
        name: "Normal (100, 200, 300)",
        description: "Dataset standar → harus mengembalikan 200.",
        isEdgeCase: false,
        seedSql: `
          INSERT INTO employees VALUES (1, 'A', 100), (2, 'B', 200), (3, 'C', 300);
        `,
      },
      {
        id: "edge-dup-top",
        name: "Edge Case: Duplikat Puncak (100, 100, 80)",
        description: "Menjebak LIMIT OFFSET tanpa DISTINCT, ROW_NUMBER(), dan RANK(). Harus 80.",
        isEdgeCase: true,
        seedSql: `
          INSERT INTO employees VALUES (1, 'A', 100), (2, 'B', 100), (3, 'C', 80);
        `,
      },
      {
        id: "edge-single-unique",
        name: "Edge Case: Semua Gaji Sama (100, 100)",
        description: "Tidak ada gaji ke-2 → wajib 1 baris NULL (bukan 0 baris!).",
        isEdgeCase: true,
        seedSql: `
          INSERT INTO employees VALUES (1, 'A', 100), (2, 'B', 100);
        `,
      },
      {
        id: "edge-null-salary",
        name: "Edge Case: Ada NULL di salary (100, NULL, 80)",
        description: "NULL tidak boleh menempati peringkat 1 atau mengganggu hasil → harus 80.",
        isEdgeCase: true,
        seedSql: `
          INSERT INTO employees VALUES (1, 'A', 100), (2, 'B', NULL), (3, 'C', 80);
        `,
      },
      {
        id: "edge-empty",
        name: "Edge Case: Tabel Kosong",
        description: "Tabel kosong tetap wajib mengembalikan 1 baris berisi NULL.",
        isEdgeCase: true,
        seedSql: ``,
      },
    ],
  },
  {
    id: 10,
    section: "advanced",
    difficulty: "Medium",
    title: "Semua Karyawan dengan Gaji Tertinggi ke-2 (Handle Ties)",
    topics: ["DENSE_RANK", "CTE", "Window Functions"],
    prompt:
      "Berbeda dari soal sebelumnya: sekarang tampilkan `id`, `name`, dan `salary` dari **semua karyawan** yang memiliki gaji tertinggi ke-2 (termasuk jika ada beberapa karyawan yang seri di posisi ke-2!). Abaikan gaji `NULL`. Urutkan berdasarkan `id` naik.",
    expectedColumns: ["id", "name", "salary"],
    orderSensitive: true,
    schemaPreview: [
      {
        tableName: "employees",
        columns: [
          { name: "id", type: "INT" },
          { name: "name", type: "TEXT" },
          { name: "salary", type: "INT", note: "bisa seri atau NULL" },
        ],
      },
    ],
    schemaSql: `
      CREATE TABLE employees (
        id INT PRIMARY KEY,
        name TEXT NOT NULL,
        salary INT
      );
    `,
    starterSql: `WITH ranked AS (
  SELECT
    id,
    name,
    salary,
    DENSE_RANK() OVER (ORDER BY salary DESC) AS rnk
  FROM employees
  WHERE salary IS NOT NULL
)
SELECT id, name, salary
FROM ranked
WHERE ...
ORDER BY id ASC;`,
    solutionSql: `WITH ranked AS (
  SELECT
    id,
    name,
    salary,
    DENSE_RANK() OVER (ORDER BY salary DESC) AS rnk
  FROM employees
  WHERE salary IS NOT NULL
)
SELECT id, name, salary
FROM ranked
WHERE rnk = 2
ORDER BY id ASC;`,
    hints: [
      "Jangan pakai `LIMIT 1` karena akan memotong karyawan lain yang sama-sama bergaji tertinggi ke-2.",
      "Filter `WHERE salary IS NOT NULL` di CTE agar `NULL` tidak menghabiskan jatah peringkat `DENSE_RANK()`.",
    ],
    edgeCases: [
      "Seri di posisi ke-2 `(100, 80, 80)`: `LIMIT 1` memotong salah satu karyawan bergaji 80; `DENSE_RANK() ... WHERE rnk = 2` menampilkan keduanya.",
      "Seri di posisi ke-1 `(100, 100, 80, 80)`: `RANK()` melompat dari 1 ke 3 sehingga 0 baris; `DENSE_RANK()` tetap memberi rank 2.",
    ],
    approaches: [
      {
        title: "CTE + DENSE_RANK()",
        sql: `WITH ranked AS (
  SELECT
    id,
    name,
    salary,
    DENSE_RANK() OVER (ORDER BY salary DESC) AS rnk
  FROM employees
  WHERE salary IS NOT NULL
)
SELECT id, name, salary
FROM ranked
WHERE rnk = 2
ORDER BY id ASC;`,
        explanation:
          "Standar emas di interview untuk mengambil seluruh baris pada peringkat unik ke-N.",
      },
    ],
    testCases: [
      {
        id: "main",
        name: "Seri di Posisi ke-2 (100, 80, 80)",
        description: "Kedua karyawan bergaji 80 harus ikut tampil.",
        isEdgeCase: false,
        seedSql: `
          INSERT INTO employees VALUES
            (1, 'Ani', 100),
            (2, 'Budi', 80),
            (3, 'Citra', 80),
            (4, 'Deni', 60);
        `,
      },
      {
        id: "edge-both-tied-and-null",
        name: "Edge Case: Seri di Puncak + Seri di ke-2 + NULL",
        description: "100, 100, NULL, 80, 80 → tetap hanya menampilkan kedua karyawan 80.",
        isEdgeCase: true,
        seedSql: `
          INSERT INTO employees VALUES
            (1, 'A', 100),
            (2, 'B', 100),
            (3, 'C', NULL),
            (4, 'D', 80),
            (5, 'E', 80);
        `,
      },
    ],
  },
  {
    id: 11,
    section: "advanced",
    difficulty: "Hard",
    title: "Top-2 Gaji Tertinggi per Departemen (PARTITION BY)",
    topics: ["DENSE_RANK", "PARTITION BY", "JOIN"],
    prompt:
      "Tampilkan `department_name`, `employee_name`, dan `salary` untuk semua karyawan yang masuk dalam **2 besar gaji unik tertinggi** di masing-masing departemennya (abaikan `salary IS NULL`). Urutkan berdasarkan `department_name` A–Z, `salary` DESC, lalu `employee_name` A–Z.",
    expectedColumns: ["department_name", "employee_name", "salary"],
    orderSensitive: true,
    schemaPreview: [
      {
        tableName: "departments",
        columns: [
          { name: "id", type: "INT" },
          { name: "name", type: "TEXT" },
        ],
      },
      {
        tableName: "employees",
        columns: [
          { name: "id", type: "INT" },
          { name: "name", type: "TEXT" },
          { name: "department_id", type: "INT" },
          { name: "salary", type: "INT", note: "bisa NULL" },
        ],
      },
    ],
    schemaSql: `
      CREATE TABLE departments (
        id INT PRIMARY KEY,
        name TEXT NOT NULL
      );
      CREATE TABLE employees (
        id INT PRIMARY KEY,
        name TEXT NOT NULL,
        department_id INT NOT NULL,
        salary INT
      );
    `,
    starterSql: `WITH ranked AS (
  SELECT
    d.name AS department_name,
    e.name AS employee_name,
    e.salary,
    -- tambahkan window function di sini
  FROM employees e
  JOIN departments d ON d.id = e.department_id
  WHERE ...
)
SELECT department_name, employee_name, salary
FROM ranked
WHERE ...
ORDER BY department_name ASC, salary DESC, employee_name ASC;`,
    solutionSql: `WITH ranked AS (
  SELECT
    d.name AS department_name,
    e.name AS employee_name,
    e.salary,
    DENSE_RANK() OVER (
      PARTITION BY e.department_id
      ORDER BY e.salary DESC
    ) AS rnk
  FROM employees e
  JOIN departments d ON d.id = e.department_id
  WHERE e.salary IS NOT NULL
)
SELECT department_name, employee_name, salary
FROM ranked
WHERE rnk <= 2
ORDER BY department_name ASC, salary DESC, employee_name ASC;`,
    hints: [
      "Gunakan `DENSE_RANK() OVER (PARTITION BY e.department_id ORDER BY e.salary DESC)`.",
      "Filter `WHERE rnk <= 2` di outer query (window function tidak bisa langsung dipakai di `WHERE`).",
    ],
    edgeCases: [
      "Departemen yang hanya punya 1 karyawan tetap harus menampilkan karyawan itu (`rnk = 1 <= 2`).",
      "Jika ada 2 karyawan seri di posisi #1 dan 1 karyawan di posisi #2, ketiganya masuk karena `DENSE_RANK` memberi 1, 1, 2.",
    ],
    approaches: [
      {
        title: "DENSE_RANK() OVER (PARTITION BY department_id)",
        sql: `WITH ranked AS (
  SELECT
    d.name AS department_name,
    e.name AS employee_name,
    e.salary,
    DENSE_RANK() OVER (
      PARTITION BY e.department_id
      ORDER BY e.salary DESC
    ) AS rnk
  FROM employees e
  JOIN departments d ON d.id = e.department_id
  WHERE e.salary IS NOT NULL
)
SELECT department_name, employee_name, salary
FROM ranked
WHERE rnk <= 2
ORDER BY department_name ASC, salary DESC, employee_name ASC;`,
        explanation:
          "Versi terkenal dari soal LeetCode 'Department Top Three Salaries' — wajib hafal polanya.",
      },
    ],
    testCases: [
      {
        id: "main",
        name: "Dataset Utama (Ties + Single-Member Dept)",
        description: "Eng punya seri di posisi 1 & 2; Design cuma 1 orang; ada NULL.",
        isEdgeCase: false,
        seedSql: `
          INSERT INTO departments VALUES (1, 'Engineering'), (2, 'Design');
          INSERT INTO employees VALUES
            (1, 'Ani', 1, 100),
            (2, 'Budi', 1, 100),
            (3, 'Citra', 1, 90),
            (4, 'Deni', 1, 70),
            (5, 'Eka', 1, NULL),
            (6, 'Fajar', 2, 85);
        `,
      },
    ],
  },
  {
    id: 12,
    section: "advanced",
    difficulty: "Medium",
    title: "Status Transaksi Terbaru per User (ROW_NUMBER Tie-Breaker)",
    topics: ["ROW_NUMBER", "PARTITION BY", "Deduplication"],
    prompt:
      "Setiap user bisa punya banyak log transaksi di tabel `transactions`. Ambil **tepat 1 transaksi paling baru** untuk setiap `user_id` (`user_id`, `tx_id`, `status`). Jika ada dua transaksi pada `created_at` yang sama persis, pilih yang `tx_id`-nya lebih besar. Urutkan berdasarkan `user_id` naik.",
    expectedColumns: ["user_id", "tx_id", "status"],
    orderSensitive: true,
    schemaPreview: [
      {
        tableName: "transactions",
        columns: [
          { name: "tx_id", type: "INT" },
          { name: "user_id", type: "INT" },
          { name: "status", type: "TEXT" },
          { name: "created_at", type: "TEXT", note: "ISO timestamp" },
        ],
      },
    ],
    schemaSql: `
      CREATE TABLE transactions (
        tx_id INT PRIMARY KEY,
        user_id INT NOT NULL,
        status TEXT NOT NULL,
        created_at TEXT NOT NULL
      );
    `,
    starterSql: `WITH ranked AS (
  SELECT
    user_id,
    tx_id,
    status,
    ROW_NUMBER() OVER (
      PARTITION BY user_id
      ORDER BY ...
    ) AS rn
  FROM transactions
)
SELECT user_id, tx_id, status
FROM ranked
WHERE rn = 1
ORDER BY user_id ASC;`,
    solutionSql: `WITH ranked AS (
  SELECT
    user_id,
    tx_id,
    status,
    ROW_NUMBER() OVER (
      PARTITION BY user_id
      ORDER BY created_at DESC, tx_id DESC
    ) AS rn
  FROM transactions
)
SELECT user_id, tx_id, status
FROM ranked
WHERE rn = 1
ORDER BY user_id ASC;`,
    hints: [
      "Pakai `ROW_NUMBER()` (bukan `RANK`/`DENSE_RANK`) karena kita hanya mau TEPAT 1 baris per user.",
      "Tambahkan `tx_id DESC` sebagai tie-breaker deterministik di `ORDER BY`.",
    ],
    edgeCases: [
      "Jika pakai `GROUP BY user_id` + `MAX(created_at)` lalu JOIN balik ke `transactions`, dua transaksi di timestamp yang sama akan menghasilkan **2 baris duplikat**! `ROW_NUMBER() ... ORDER BY created_at DESC, tx_id DESC` menjamin tepat 1 baris.",
    ],
    approaches: [
      {
        title: "ROW_NUMBER() dengan Tie-Breaker Deterministik",
        sql: `WITH ranked AS (
  SELECT
    user_id,
    tx_id,
    status,
    ROW_NUMBER() OVER (
      PARTITION BY user_id
      ORDER BY created_at DESC, tx_id DESC
    ) AS rn
  FROM transactions
)
SELECT user_id, tx_id, status
FROM ranked
WHERE rn = 1
ORDER BY user_id ASC;`,
        explanation:
          "Pola deduplikasi paling andal di backend & data engineering saat mengambil snapshot terbaru per entitas.",
      },
    ],
    testCases: [
      {
        id: "main",
        name: "Dataset Utama + Timestamp Seri",
        description: "User 1 punya 2 transaksi di timestamp identik — harus ambil tx_id terbesar.",
        isEdgeCase: false,
        seedSql: `
          INSERT INTO transactions VALUES
            (101, 1, 'pending', '2026-01-01 10:00:00'),
            (105, 1, 'paid',    '2026-01-01 10:00:00'),
            (102, 2, 'paid',    '2026-01-01 09:00:00'),
            (103, 2, 'refunded','2026-01-02 08:00:00');
        `,
      },
    ],
  },
  {
    id: 13,
    section: "advanced",
    difficulty: "Medium",
    title: "Running Total Pendapatan Harian (Window Frame)",
    topics: ["SUM OVER", "CTE", "Running Total"],
    prompt:
      "Hitung pendapatan harian (`daily_revenue`) dan total akumulasi pendapatan kumulatif (`running_total`) per `order_date` dari tabel `orders`. Perhatikan bahwa dalam 1 hari bisa ada **beberapa order**! Urutkan berdasarkan `order_date` naik.",
    expectedColumns: ["order_date", "daily_revenue", "running_total"],
    orderSensitive: true,
    schemaPreview: [
      {
        tableName: "orders",
        columns: [
          { name: "id", type: "INT" },
          { name: "order_date", type: "TEXT", note: "YYYY-MM-DD" },
          { name: "amount", type: "INT" },
        ],
      },
    ],
    schemaSql: `
      CREATE TABLE orders (
        id INT PRIMARY KEY,
        order_date TEXT NOT NULL,
        amount INT NOT NULL
      );
    `,
    starterSql: `WITH daily AS (
  SELECT order_date, SUM(amount) AS daily_revenue
  FROM orders
  GROUP BY order_date
)
SELECT
  order_date,
  daily_revenue,
  -- hitung running_total di sini
FROM daily
ORDER BY order_date ASC;`,
    solutionSql: `WITH daily AS (
  SELECT order_date, SUM(amount) AS daily_revenue
  FROM orders
  GROUP BY order_date
)
SELECT
  order_date,
  daily_revenue,
  SUM(daily_revenue) OVER (
    ORDER BY order_date ASC
    ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
  ) AS running_total
FROM daily
ORDER BY order_date ASC;`,
    hints: [
      "Agregasikan dulu per tanggal (`GROUP BY order_date`) di CTE sebelum menjalankan `SUM(...) OVER (ORDER BY order_date)`.",
    ],
    edgeCases: [
      "Kalau langsung `SUM(amount) OVER (ORDER BY order_date)` tanpa `GROUP BY` terlebih dahulu, tanggal yang punya 2 order akan tampil jadi 2 baris duplikat!",
    ],
    approaches: [
      {
        title: "CTE Daily Aggregation + Window Running Sum",
        sql: `WITH daily AS (
  SELECT order_date, SUM(amount) AS daily_revenue
  FROM orders
  GROUP BY order_date
)
SELECT
  order_date,
  daily_revenue,
  SUM(daily_revenue) OVER (
    ORDER BY order_date ASC
    ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
  ) AS running_total
FROM daily
ORDER BY order_date ASC;`,
        explanation:
          "Memisahkan agregasi harian dan kalkulasi kumulatif membuat query bersih dan bebas duplikasi tanggal.",
      },
    ],
    testCases: [
      {
        id: "main",
        name: "Dataset Utama (Multiple Orders per Day)",
        description: "Tanggal 2026-01-01 punya 2 order → harus digabung jadi 1 baris (300).",
        isEdgeCase: false,
        seedSql: `
          INSERT INTO orders VALUES
            (1, '2026-01-01', 100),
            (2, '2026-01-01', 200),
            (3, '2026-01-02', 150),
            (4, '2026-01-04', 50);
        `,
      },
    ],
  },
  {
    id: 14,
    section: "advanced",
    difficulty: "Medium",
    title: "Selisih Pertumbuhan Revenue Bulanan (LAG)",
    topics: ["LAG", "Window Functions", "MoM"],
    prompt:
      "Dari tabel `monthly_revenue`, tampilkan `month`, `revenue`, pendapatan bulan sebelumnya (`prev_revenue`), dan selisihnya (`diff` = `revenue - prev_revenue`). Untuk bulan pertama, `prev_revenue` dan `diff` bernilai `NULL`. Urutkan berdasarkan `month` naik.",
    expectedColumns: ["month", "revenue", "prev_revenue", "diff"],
    orderSensitive: true,
    schemaPreview: [
      {
        tableName: "monthly_revenue",
        columns: [
          { name: "month", type: "TEXT", note: "YYYY-MM" },
          { name: "revenue", type: "INT" },
        ],
      },
    ],
    schemaSql: `
      CREATE TABLE monthly_revenue (
        month TEXT PRIMARY KEY,
        revenue INT NOT NULL
      );
    `,
    starterSql: `SELECT
  month,
  revenue,
  -- hitung prev_revenue dan diff menggunakan LAG()
FROM monthly_revenue
ORDER BY month ASC;`,
    solutionSql: `SELECT
  month,
  revenue,
  LAG(revenue) OVER (ORDER BY month ASC) AS prev_revenue,
  revenue - LAG(revenue) OVER (ORDER BY month ASC) AS diff
FROM monthly_revenue
ORDER BY month ASC;`,
    hints: [
      "`LAG(revenue) OVER (ORDER BY month ASC)` mengambil nilai baris sebelumnya dan otomatis `NULL` pada baris pertama.",
      "Aritmetika `revenue - NULL` otomatis menghasilkan `NULL`.",
    ],
    edgeCases: [
      "Jangan memberi default `0` pada `LAG(revenue, 1, 0)` karena soal meminta `NULL` di bulan pertama (membedakan 'belum ada data bulan lalu' vs 'revenue bulan lalu 0').",
    ],
    approaches: [
      {
        title: "LAG() Window Function",
        sql: `SELECT
  month,
  revenue,
  LAG(revenue) OVER (ORDER BY month ASC) AS prev_revenue,
  revenue - LAG(revenue) OVER (ORDER BY month ASC) AS diff
FROM monthly_revenue
ORDER BY month ASC;`,
        explanation:
          "Tanpa self-join, `LAG()` menghitung perbandingan antar-periode dalam sekali pass.",
      },
    ],
    testCases: [
      {
        id: "main",
        name: "Dataset Utama (Naik & Turun)",
        description: "Bulan pertama NULL, bulan berikutnya mencakup selisih positif dan negatif.",
        isEdgeCase: false,
        seedSql: `
          INSERT INTO monthly_revenue VALUES
            ('2026-01', 1000),
            ('2026-02', 1350),
            ('2026-03', 1200);
        `,
      },
    ],
  },
  {
    id: 15,
    section: "advanced",
    difficulty: "Hard",
    title: "Jebakan NOT IN dengan NULL (Pakai NOT EXISTS!)",
    topics: ["NOT EXISTS", "NULL Trap", "Anti-Join"],
    prompt:
      "Tampilkan `id` dan `name` semua produk dari tabel `products` yang **tidak pernah** muncul di tabel `blacklisted_products`. Hati-hati: tabel `blacklisted_products` bisa berisi baris dengan `product_id IS NULL`! Urutkan berdasarkan `id` naik.",
    expectedColumns: ["id", "name"],
    orderSensitive: true,
    schemaPreview: [
      {
        tableName: "products",
        columns: [
          { name: "id", type: "INT" },
          { name: "name", type: "TEXT" },
        ],
      },
      {
        tableName: "blacklisted_products",
        columns: [
          { name: "entry_id", type: "INT" },
          { name: "product_id", type: "INT", note: "BISA NULL!" },
        ],
      },
    ],
    schemaSql: `
      CREATE TABLE products (
        id INT PRIMARY KEY,
        name TEXT NOT NULL
      );
      CREATE TABLE blacklisted_products (
        entry_id INT PRIMARY KEY,
        product_id INT
      );
    `,
    starterSql: `-- Coba lihat apa yang terjadi kalau pakai NOT IN vs NOT EXISTS!
SELECT p.id, p.name
FROM products p
WHERE ...
ORDER BY p.id ASC;`,
    solutionSql: `SELECT p.id, p.name
FROM products p
WHERE NOT EXISTS (
  SELECT 1
  FROM blacklisted_products b
  WHERE b.product_id = p.id
)
ORDER BY p.id ASC;`,
    hints: [
      "`x NOT IN (2, NULL)` secara logika dievaluasi sebagai `x != 2 AND x != NULL` → `UNKNOWN` untuk SEMUA baris → hasil kosong 0 baris!",
      "Gunakan `NOT EXISTS` (atau `LEFT JOIN ... IS NULL`).",
    ],
    edgeCases: [
      "Salah satu bug SQL paling terkenal di produksi: `NOT IN (subquery)` diam-diam mengembalikan 0 baris jika subquery menghasilkan walau hanya 1 nilai `NULL`.",
    ],
    approaches: [
      {
        title: "NOT EXISTS (Kebal NULL & Paling Aman)",
        sql: `SELECT p.id, p.name
FROM products p
WHERE NOT EXISTS (
  SELECT 1
  FROM blacklisted_products b
  WHERE b.product_id = p.id
)
ORDER BY p.id ASC;`,
        explanation:
          "Dengan `NOT EXISTS`, baris `b.product_id IS NULL` tidak pernah cocok dengan `b.product_id = p.id`, sehingga tidak meracuni hasil.",
      },
    ],
    testCases: [
      {
        id: "main",
        name: "Dataset Normal (Tanpa NULL)",
        description: "Produk 2 masuk blacklist → harus mengembalikan produk 1 & 3.",
        isEdgeCase: false,
        seedSql: `
          INSERT INTO products VALUES (1, 'Keyboard'), (2, 'Broken Mouse'), (3, 'Monitor');
          INSERT INTO blacklisted_products VALUES (1, 2);
        `,
      },
      {
        id: "edge-null-poison",
        name: "Edge Case: Ada NULL di blacklisted_products",
        description: "Query NOT IN polos akan gagal (mengembalikan 0 baris). NOT EXISTS harus tetap mengembalikan produk 1 & 3.",
        isEdgeCase: true,
        seedSql: `
          INSERT INTO products VALUES (1, 'Keyboard'), (2, 'Broken Mouse'), (3, 'Monitor');
          INSERT INTO blacklisted_products VALUES (1, 2), (2, NULL);
        `,
      },
    ],
  },
  {
    id: 16,
    section: "advanced",
    difficulty: "Hard",
    title: "User dengan Login 3 Hari Berturut-Turut (Consecutive Streak)",
    topics: ["CTE", "LEAD / LAG", "Gaps & Islands", "DISTINCT"],
    prompt:
      "Cari semua `user_id` unik yang pernah login selama **minimal 3 hari kalender berturut-turut** di tabel `logins` (`login_date` format `YYYY-MM-DD`). Hati-hati: seorang user bisa login berkali-kali di hari yang sama! Urutkan berdasarkan `user_id` naik.",
    expectedColumns: ["user_id"],
    orderSensitive: true,
    schemaPreview: [
      {
        tableName: "logins",
        columns: [
          { name: "id", type: "INT" },
          { name: "user_id", type: "INT" },
          { name: "login_date", type: "TEXT", note: "YYYY-MM-DD (bisa duplikat per hari)" },
        ],
      },
    ],
    schemaSql: `
      CREATE TABLE logins (
        id INT PRIMARY KEY,
        user_id INT NOT NULL,
        login_date TEXT NOT NULL
      );
    `,
    starterSql: `-- Langkah 1: dedup (user_id, login_date) per hari
-- Langkah 2: gunakan Gaps & Islands (julianday(login_date) - ROW_NUMBER) atau LEAD(..., 2)
WITH distinct_days AS (
  SELECT DISTINCT user_id, login_date
  FROM logins
)
SELECT ...;`,
    solutionSql: `WITH distinct_days AS (
  SELECT DISTINCT user_id, login_date
  FROM logins
),
numbered AS (
  SELECT
    user_id,
    login_date,
    CAST(julianday(login_date) AS INT) - ROW_NUMBER() OVER (
      PARTITION BY user_id
      ORDER BY login_date ASC
    ) AS grp
  FROM distinct_days
)
SELECT DISTINCT user_id
FROM numbered
GROUP BY user_id, grp
HAVING COUNT(*) >= 3
ORDER BY user_id ASC;`,
    hints: [
      "Langkah 1 wajib: dedup dulu `(user_id, login_date)` dengan `SELECT DISTINCT` agar 3x login di hari yang sama tidak dikira 3 hari berturut-turut!",
      "Trik Gaps & Islands: kurangi nomor hari (`julianday(login_date)` di SQLite atau `login_date - ROW_NUMBER() * INTERVAL '1 day'` di PostgreSQL) dengan `ROW_NUMBER()`. Tanggal yang berurutan menghasilkan angka `grp` yang identik!",
    ],
    edgeCases: [
      "User login 3 kali di tanggal yang sama (`2026-01-01` × 3) BUKAN streak 3 hari — wajib `DISTINCT` per hari dulu.",
      "User yang punya 2 kali streak berbeda (misal minggu 1 dan minggu 3) tidak boleh muncul 2 kali — pakai `SELECT DISTINCT user_id`.",
    ],
    approaches: [
      {
        title: "Gaps & Islands (Date - ROW_NUMBER)",
        sql: `WITH distinct_days AS (
  SELECT DISTINCT user_id, login_date
  FROM logins
),
numbered AS (
  SELECT
    user_id,
    login_date,
    CAST(julianday(login_date) AS INT) - ROW_NUMBER() OVER (
      PARTITION BY user_id
      ORDER BY login_date ASC
    ) AS grp
  FROM distinct_days
)
SELECT DISTINCT user_id
FROM numbered
GROUP BY user_id, grp
HAVING COUNT(*) >= 3
ORDER BY user_id ASC;`,
        explanation:
          "Skala mudah untuk streak N hari berapa pun (tinggal ganti `>= 3` jadi `>= 7` atau `>= 30`). Di PostgreSQL ganti `julianday` dengan `login_date - (ROW_NUMBER() OVER (...) * INTERVAL '1 day')`.",
      },
      {
        title: "Alternatif Ringkas Khusus 3 Hari — LEAD(..., 2)",
        sql: `WITH distinct_days AS (
  SELECT DISTINCT user_id, login_date
  FROM logins
),
with_next AS (
  SELECT
    user_id,
    login_date,
    LEAD(login_date, 2) OVER (PARTITION BY user_id ORDER BY login_date) AS plus2_date
  FROM distinct_days
)
SELECT DISTINCT user_id
FROM with_next
WHERE julianday(plus2_date) - julianday(login_date) = 2
ORDER BY user_id ASC;`,
        explanation:
          "Karena tanggal sudah unik & terurut, jika baris ke-i+2 berjarak tepat 2 hari dari baris ke-i, pasti ada 3 hari berturut-turut!",
      },
    ],
    testCases: [
      {
        id: "main",
        name: "Dataset Utama",
        description: "User 1 streak 3 hari (1,2,3 Jan); User 2 bolong (1,2,4 Jan).",
        isEdgeCase: false,
        seedSql: `
          INSERT INTO logins VALUES
            (1, 1, '2026-01-01'),
            (2, 1, '2026-01-02'),
            (3, 1, '2026-01-03'),
            (4, 2, '2026-01-01'),
            (5, 2, '2026-01-02'),
            (6, 2, '2026-01-04');
        `,
      },
      {
        id: "edge-same-day-spam",
        name: "Edge Case: Login 3x di Hari yang Sama",
        description: "User 3 login 3x pada tanggal sama → BUKAN streak 3 hari!",
        isEdgeCase: true,
        seedSql: `
          INSERT INTO logins VALUES
            (1, 3, '2026-01-05'),
            (2, 3, '2026-01-05'),
            (3, 3, '2026-01-05'),
            (4, 4, '2026-01-10'),
            (5, 4, '2026-01-11'),
            (6, 4, '2026-01-11'),
            (7, 4, '2026-01-12');
        `,
      },
    ],
  },
];
