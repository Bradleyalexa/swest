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

  // =========================================================================
  // TAMBAHAN SECTION 1: SQL UMUM & GENERAL (#17 - #23 → TOTAL 15 SOAL)
  // =========================================================================
  {
    id: 17,
    section: "general",
    difficulty: "Easy",
    title: "Pencarian Produk dengan LIKE & BETWEEN",
    topics: ["LIKE", "BETWEEN", "WHERE"],
    prompt:
      "Tampilkan `name` dan `price` semua produk dari tabel `products` yang namanya mengandung kata `'pro'` (case-insensitive), harganya antara `50` sampai `200` (inklusif), dan `stock > 0`. Urutkan berdasarkan `price` naik, lalu `name` A–Z.",
    expectedColumns: ["name", "price"],
    orderSensitive: true,
    schemaPreview: [
      {
        tableName: "products",
        columns: [
          { name: "id", type: "INT" },
          { name: "name", type: "TEXT" },
          { name: "price", type: "INT", note: "bisa NULL" },
          { name: "stock", type: "INT" },
        ],
      },
    ],
    schemaSql: `
      CREATE TABLE products (
        id INT PRIMARY KEY,
        name TEXT NOT NULL,
        price INT,
        stock INT NOT NULL
      );
    `,
    starterSql: `SELECT name, price
FROM products
WHERE LOWER(name) LIKE '%pro%'
  AND price BETWEEN 50 AND 200
  AND stock > 0
ORDER BY price ASC, name ASC;`,
    solutionSql: `SELECT name, price
FROM products
WHERE LOWER(name) LIKE '%pro%'
  AND price BETWEEN 50 AND 200
  AND stock > 0
ORDER BY price ASC, name ASC;`,
    hints: [
      "Gunakan `LOWER(name) LIKE '%pro%'` agar portable case-insensitive di berbagai engine SQL.",
      "`BETWEEN 50 AND 200` bersifat inklusif (`>= 50 AND <= 200`).",
    ],
    edgeCases: [
      "Harga pas `50` dan pas `200` wajib masuk.",
      "Produk dengan `stock = 0` atau `price IS NULL` tidak boleh masuk.",
    ],
    approaches: [
      {
        title: "LOWER() + LIKE + BETWEEN",
        sql: `SELECT name, price
FROM products
WHERE LOWER(name) LIKE '%pro%'
  AND price BETWEEN 50 AND 200
  AND stock > 0
ORDER BY price ASC, name ASC;`,
        explanation:
          "Catatan performa: `LIKE '%pro%'` (wildcard di depan) tidak memakai B-Tree index biasa; di PostgreSQL produksi biasanya memakai trigram index (`pg_trgm`).",
      },
    ],
    testCases: [
      {
        id: "main",
        name: "Dataset Utama + Batas Inklusif",
        description: "Cek batas 50 & 200, variasi huruf besar/kecil, stok 0, dan NULL.",
        isEdgeCase: false,
        seedSql: `
          INSERT INTO products VALUES
            (1, 'Mouse Pro', 50, 10),
            (2, 'PRO Keyboard', 200, 5),
            (3, 'Webcam Pro', 120, 0),
            (4, 'Headset Basic', 100, 8),
            (5, 'Mic Pro Mini', NULL, 4),
            (6, 'Monitor Pro', 250, 3);
        `,
      },
    ],
  },
  {
    id: 18,
    section: "general",
    difficulty: "Easy",
    title: "Pelanggan Unik & Total Order per Bulan (COUNT DISTINCT)",
    topics: ["COUNT DISTINCT", "GROUP BY", "SUBSTR"],
    prompt:
      "Dari tabel `orders`, tampilkan `month` (`YYYY-MM`, 7 karakter pertama dari `order_date`), jumlah total order (`total_orders`), dan jumlah pelanggan unik (`unique_customers`) yang bertransaksi di bulan tersebut. Urutkan berdasarkan `month` naik.",
    expectedColumns: ["month", "total_orders", "unique_customers"],
    orderSensitive: true,
    schemaPreview: [
      {
        tableName: "orders",
        columns: [
          { name: "id", type: "INT" },
          { name: "customer_id", type: "INT" },
          { name: "order_date", type: "TEXT", note: "YYYY-MM-DD" },
        ],
      },
    ],
    schemaSql: `
      CREATE TABLE orders (
        id INT PRIMARY KEY,
        customer_id INT NOT NULL,
        order_date TEXT NOT NULL
      );
    `,
    starterSql: `SELECT
  SUBSTR(order_date, 1, 7) AS month,
  COUNT(*) AS total_orders,
  ...
FROM orders
GROUP BY ...
ORDER BY month ASC;`,
    solutionSql: `SELECT
  SUBSTR(order_date, 1, 7) AS month,
  COUNT(*) AS total_orders,
  COUNT(DISTINCT customer_id) AS unique_customers
FROM orders
GROUP BY SUBSTR(order_date, 1, 7)
ORDER BY month ASC;`,
    hints: [
      "Ambil format `YYYY-MM` dengan `SUBSTR(order_date, 1, 7)` (di PostgreSQL bisa juga `TO_CHAR(order_date, 'YYYY-MM')` atau `DATE_TRUNC`).",
      "Gunakan `COUNT(DISTINCT customer_id)` untuk menghitung pelanggan unik.",
    ],
    edgeCases: [
      "Jika 1 pelanggan melakukan 3 order di bulan yang sama, `total_orders` = 3 sedangkan `unique_customers` = 1.",
    ],
    approaches: [
      {
        title: "SUBSTR + COUNT(*) + COUNT(DISTINCT)",
        sql: `SELECT
  SUBSTR(order_date, 1, 7) AS month,
  COUNT(*) AS total_orders,
  COUNT(DISTINCT customer_id) AS unique_customers
FROM orders
GROUP BY SUBSTR(order_date, 1, 7)
ORDER BY month ASC;`,
        explanation:
          "Sangat sering dipakai untuk metrik MAU (Monthly Active Users) dan frekuensi belanja per bulan.",
      },
    ],
    testCases: [
      {
        id: "main",
        name: "Dataset Utama (Repeat Buyer)",
        description: "Customer 1 beli 3x di 2026-01 → total_orders 4, unique_customers 2.",
        isEdgeCase: false,
        seedSql: `
          INSERT INTO orders VALUES
            (1, 1, '2026-01-02'),
            (2, 1, '2026-01-10'),
            (3, 1, '2026-01-25'),
            (4, 2, '2026-01-15'),
            (5, 2, '2026-02-01');
        `,
      },
    ],
  },
  {
    id: 19,
    section: "general",
    difficulty: "Easy",
    title: "Self-Join: Karyawan Bergaji Lebih Tinggi dari Manajernya",
    topics: ["SELF JOIN", "INNER JOIN", "NULL"],
    prompt:
      "Tampilkan `employee_name` dari semua karyawan di tabel `employees` yang memiliki gaji **lebih besar secara ketat (`>`)** daripada gaji manajernya (`manager_id` merujuk ke `id` di tabel yang sama). Urutkan berdasarkan `employee_name` A–Z.",
    expectedColumns: ["employee_name"],
    orderSensitive: true,
    schemaPreview: [
      {
        tableName: "employees",
        columns: [
          { name: "id", type: "INT" },
          { name: "name", type: "TEXT" },
          { name: "salary", type: "INT", note: "bisa NULL" },
          { name: "manager_id", type: "INT", note: "NULL untuk CEO" },
        ],
      },
    ],
    schemaSql: `
      CREATE TABLE employees (
        id INT PRIMARY KEY,
        name TEXT NOT NULL,
        salary INT,
        manager_id INT
      );
    `,
    starterSql: `SELECT e.name AS employee_name
FROM employees e
JOIN employees m ON ...
WHERE ...
ORDER BY e.name ASC;`,
    solutionSql: `SELECT e.name AS employee_name
FROM employees e
JOIN employees m ON e.manager_id = m.id
WHERE e.salary > m.salary
ORDER BY e.name ASC;`,
    hints: [
      "Join tabel `employees` ke dirinya sendiri dengan 2 alias berbeda: `e` (karyawan) dan `m` (manajer).",
      "Hubungkan `e.manager_id = m.id`, lalu bandingkan `e.salary > m.salary`.",
    ],
    edgeCases: [
      "CEO (`manager_id IS NULL`) otomatis tidak masuk pada `INNER JOIN`.",
      "Jika gaji karyawan dan manajer sama persis, tidak masuk (`>` bukan `>=`).",
      "Jika gaji manajer `NULL`, perbandingan `e.salary > NULL` bernilai UNKNOWN sehingga aman tereliminasi.",
    ],
    approaches: [
      {
        title: "Self-Join (e.manager_id = m.id)",
        sql: `SELECT e.name AS employee_name
FROM employees e
JOIN employees m ON e.manager_id = m.id
WHERE e.salary > m.salary
ORDER BY e.name ASC;`,
        explanation:
          "Soal interview SQL klasik (LeetCode #181) untuk menguji pemahaman Self-Join.",
      },
    ],
    testCases: [
      {
        id: "main",
        name: "Dataset Utama + CEO & Gaji Seri",
        description: "Budi > manajernya Ani; Citra = Ani (tidak masuk); Eka manajernya bergaji NULL.",
        isEdgeCase: false,
        seedSql: `
          INSERT INTO employees VALUES
            (1, 'Ani', 100, NULL),
            (2, 'Budi', 120, 1),
            (3, 'Citra', 100, 1),
            (4, 'Deni', NULL, NULL),
            (5, 'Eka', 90, 4);
        `,
      },
    ],
  },
  {
    id: 20,
    section: "general",
    difficulty: "Medium",
    title: "Gabungkan Email Unik dari 2 Tabel (UNION)",
    topics: ["UNION", "IS NOT NULL", "Deduplication"],
    prompt:
      "Gabungkan seluruh `email` yang **unik** dari tabel `customers` dan `leads`. Abaikan baris dengan `email IS NULL`. Urutkan hasil berdasarkan `email` A–Z.",
    expectedColumns: ["email"],
    orderSensitive: true,
    schemaPreview: [
      {
        tableName: "customers",
        columns: [
          { name: "id", type: "INT" },
          { name: "email", type: "TEXT", note: "bisa NULL" },
        ],
      },
      {
        tableName: "leads",
        columns: [
          { name: "id", type: "INT" },
          { name: "email", type: "TEXT", note: "bisa NULL" },
        ],
      },
    ],
    schemaSql: `
      CREATE TABLE customers (id INT PRIMARY KEY, email TEXT);
      CREATE TABLE leads (id INT PRIMARY KEY, email TEXT);
    `,
    starterSql: `SELECT email FROM customers WHERE ...
UNION
SELECT email FROM leads WHERE ...
ORDER BY email ASC;`,
    solutionSql: `SELECT email FROM customers WHERE email IS NOT NULL
UNION
SELECT email FROM leads WHERE email IS NOT NULL
ORDER BY email ASC;`,
    hints: [
      "`UNION` (tanpa `ALL`) otomatis menghilangkan duplikat antar kedua tabel.",
      "Tetap tambahkan `WHERE email IS NOT NULL` di kedua cabang `SELECT`.",
    ],
    edgeCases: [
      "Tanpa `WHERE email IS NOT NULL`, `UNION` akan memasukkan 1 baris `NULL` ke hasil akhir.",
      "`ORDER BY` pada query `UNION` diletakkan paling akhir untuk mengurutkan hasil gabungan.",
    ],
    approaches: [
      {
        title: "UNION dengan Filter IS NOT NULL",
        sql: `SELECT email FROM customers WHERE email IS NOT NULL
UNION
SELECT email FROM leads WHERE email IS NOT NULL
ORDER BY email ASC;`,
        explanation:
          "Menyaring `NULL` di tiap cabang mencegah `NULL` ikut masuk hasil gabungan.",
      },
    ],
    testCases: [
      {
        id: "main",
        name: "Dataset Utama + Duplikat & NULL",
        description: "Ada email yang sama di kedua tabel dan ada nilai NULL di keduanya.",
        isEdgeCase: false,
        seedSql: `
          INSERT INTO customers VALUES (1, 'a@x.com'), (2, 'b@x.com'), (3, NULL);
          INSERT INTO leads VALUES (1, 'b@x.com'), (2, 'c@x.com'), (3, NULL);
        `,
      },
    ],
  },
  {
    id: 21,
    section: "general",
    difficulty: "Medium",
    title: "Produk Terlaris yang Belum Pernah Diretur",
    topics: ["JOIN", "NOT EXISTS", "SUM", "GROUP BY"],
    prompt:
      "Hitung total kuantitas terjual (`total_qty`) per `product_name` dari `products` dan `order_items`, HANYA untuk produk yang **tidak pernah muncul** di tabel `returns` (hati-hati: `returns.product_id` bisa `NULL`). Urutkan dari `total_qty` terbesar, lalu `product_name` A–Z.",
    expectedColumns: ["product_name", "total_qty"],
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
        tableName: "order_items",
        columns: [
          { name: "id", type: "INT" },
          { name: "product_id", type: "INT" },
          { name: "qty", type: "INT" },
        ],
      },
      {
        tableName: "returns",
        columns: [
          { name: "id", type: "INT" },
          { name: "product_id", type: "INT", note: "bisa NULL" },
        ],
      },
    ],
    schemaSql: `
      CREATE TABLE products (id INT PRIMARY KEY, name TEXT NOT NULL);
      CREATE TABLE order_items (id INT PRIMARY KEY, product_id INT NOT NULL, qty INT NOT NULL);
      CREATE TABLE returns (id INT PRIMARY KEY, product_id INT);
    `,
    starterSql: `SELECT p.name AS product_name, SUM(oi.qty) AS total_qty
FROM products p
JOIN order_items oi ON ...
WHERE NOT EXISTS (...)
GROUP BY p.id, p.name
ORDER BY total_qty DESC, product_name ASC;`,
    solutionSql: `SELECT p.name AS product_name, SUM(oi.qty) AS total_qty
FROM products p
JOIN order_items oi ON oi.product_id = p.id
WHERE NOT EXISTS (
  SELECT 1 FROM returns r WHERE r.product_id = p.id
)
GROUP BY p.id, p.name
ORDER BY total_qty DESC, product_name ASC;`,
    hints: [
      "Gunakan `NOT EXISTS` (bukan `NOT IN`) karena `returns.product_id` bisa mengandung `NULL`.",
    ],
    edgeCases: [
      "Baris `NULL` di tabel `returns` akan merusak `NOT IN`, tetapi aman di `NOT EXISTS`.",
    ],
    approaches: [
      {
        title: "JOIN + NOT EXISTS + GROUP BY",
        sql: `SELECT p.name AS product_name, SUM(oi.qty) AS total_qty
FROM products p
JOIN order_items oi ON oi.product_id = p.id
WHERE NOT EXISTS (
  SELECT 1 FROM returns r WHERE r.product_id = p.id
)
GROUP BY p.id, p.name
ORDER BY total_qty DESC, product_name ASC;`,
        explanation:
          "Menggabungkan agregasi penjualan dengan anti-join yang kebal terhadap NULL.",
      },
    ],
    testCases: [
      {
        id: "main",
        name: "Dataset Utama + NULL di returns",
        description: "Produk 2 diretur, ada baris NULL di returns → produk 1 & 3 harus tetap muncul.",
        isEdgeCase: false,
        seedSql: `
          INSERT INTO products VALUES (1, 'Laptop'), (2, 'Charger'), (3, 'Mouse');
          INSERT INTO order_items VALUES (1, 1, 2), (2, 1, 3), (3, 2, 10), (4, 3, 4);
          INSERT INTO returns VALUES (1, 2), (2, NULL);
        `,
      },
    ],
  },
  {
    id: 22,
    section: "general",
    difficulty: "Medium",
    title: "Conversion Rate Aman dari Division-by-Zero (NULLIF)",
    topics: ["NULLIF", "ROUND", "Arithmetic"],
    prompt:
      "Dari tabel `campaigns`, tampilkan `name` dan `conversion_pct` = persentase `(conversions * 100.0 / clicks)` dibulatkan 2 desimal (`ROUND(..., 2)`). Jika `clicks = 0`, hasilnya harus `NULL` (tidak boleh error / crash!). Urutkan berdasarkan `name` A–Z.",
    expectedColumns: ["name", "conversion_pct"],
    orderSensitive: true,
    schemaPreview: [
      {
        tableName: "campaigns",
        columns: [
          { name: "id", type: "INT" },
          { name: "name", type: "TEXT" },
          { name: "clicks", type: "INT", note: "bisa 0!" },
          { name: "conversions", type: "INT" },
        ],
      },
    ],
    schemaSql: `
      CREATE TABLE campaigns (
        id INT PRIMARY KEY,
        name TEXT NOT NULL,
        clicks INT NOT NULL,
        conversions INT NOT NULL
      );
    `,
    starterSql: `SELECT
  name,
  ROUND(conversions * 100.0 / NULLIF(clicks, 0), 2) AS conversion_pct
FROM campaigns
ORDER BY name ASC;`,
    solutionSql: `SELECT
  name,
  ROUND(conversions * 100.0 / NULLIF(clicks, 0), 2) AS conversion_pct
FROM campaigns
ORDER BY name ASC;`,
    hints: [
      "Bungkus penyebut dengan `NULLIF(clicks, 0)` agar angka `0` berubah jadi `NULL`.",
      "Kalikan dengan `100.0` (bukan integer `100`) agar tidak terjadi integer division truncation (mis. `1 / 4 = 0`).",
    ],
    edgeCases: [
      "Integer division trap: di SQLite dan PostgreSQL, `1 * 100 / 3` menghasilkan `33`, bukan `33.33`! Wajib pakai `100.0` atau `CAST(... AS REAL)`.",
      "Campaign dengan `clicks = 0` menghasilkan `NULL` tanpa error di semua engine SQL.",
    ],
    approaches: [
      {
        title: "Floating-Point Multiply + NULLIF(clicks, 0)",
        sql: `SELECT
  name,
  ROUND(conversions * 100.0 / NULLIF(clicks, 0), 2) AS conversion_pct
FROM campaigns
ORDER BY name ASC;`,
        explanation:
          "Pola standar industri untuk rasio/persentase yang aman dari integer division dan division-by-zero.",
      },
    ],
    testCases: [
      {
        id: "main",
        name: "Dataset Utama + clicks = 0 & Pecahan",
        description: "Menguji pembagian pecahan (1/3 = 33.33) dan clicks = 0 (NULL).",
        isEdgeCase: false,
        seedSql: `
          INSERT INTO campaigns VALUES
            (1, 'Ads A', 3, 1),
            (2, 'Ads B', 0, 0),
            (3, 'Ads C', 200, 50);
        `,
      },
    ],
  },
  {
    id: 23,
    section: "general",
    difficulty: "Medium",
    title: "3-Way JOIN: Detail Nilai Baris Order",
    topics: ["Multi-JOIN", "Arithmetic", "ORDER BY"],
    prompt:
      "Gabungkan tabel `orders`, `customers`, dan `products` untuk menampilkan `order_id`, `customer_name`, `product_name`, dan `line_total` (`qty * unit_price`) hanya untuk order berstatus `'completed'`. Urutkan berdasarkan `order_id` naik.",
    expectedColumns: ["order_id", "customer_name", "product_name", "line_total"],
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
        tableName: "products",
        columns: [
          { name: "id", type: "INT" },
          { name: "name", type: "TEXT" },
          { name: "unit_price", type: "INT" },
        ],
      },
      {
        tableName: "orders",
        columns: [
          { name: "id", type: "INT" },
          { name: "customer_id", type: "INT" },
          { name: "product_id", type: "INT" },
          { name: "qty", type: "INT" },
          { name: "status", type: "TEXT" },
        ],
      },
    ],
    schemaSql: `
      CREATE TABLE customers (id INT PRIMARY KEY, name TEXT NOT NULL);
      CREATE TABLE products (id INT PRIMARY KEY, name TEXT NOT NULL, unit_price INT NOT NULL);
      CREATE TABLE orders (id INT PRIMARY KEY, customer_id INT NOT NULL, product_id INT NOT NULL, qty INT NOT NULL, status TEXT NOT NULL);
    `,
    starterSql: `SELECT
  o.id AS order_id,
  c.name AS customer_name,
  p.name AS product_name,
  ... AS line_total
FROM orders o
JOIN customers c ON ...
JOIN products p ON ...
WHERE ...
ORDER BY o.id ASC;`,
    solutionSql: `SELECT
  o.id AS order_id,
  c.name AS customer_name,
  p.name AS product_name,
  o.qty * p.unit_price AS line_total
FROM orders o
JOIN customers c ON c.id = o.customer_id
JOIN products p ON p.id = o.product_id
WHERE o.status = 'completed'
ORDER BY o.id ASC;`,
    hints: [
      "Gunakan alias jelas (`o`, `c`, `p`) dan beri nama alias kolom output persis seperti yang diminta.",
    ],
    edgeCases: [
      "Kedua tabel `customers` dan `products` punya kolom bernama `name`, jadi wajib diberi prefix alias (`c.name`, `p.name`) agar tidak ambiguous.",
    ],
    approaches: [
      {
        title: "3-Way INNER JOIN",
        sql: `SELECT
  o.id AS order_id,
  c.name AS customer_name,
  p.name AS product_name,
  o.qty * p.unit_price AS line_total
FROM orders o
JOIN customers c ON c.id = o.customer_id
JOIN products p ON p.id = o.product_id
WHERE o.status = 'completed'
ORDER BY o.id ASC;`,
        explanation: "Pola fundamental relasional saat menggabungkan tabel transaksi dengan tabel master.",
      },
    ],
    testCases: [
      {
        id: "main",
        name: "Dataset Utama",
        description: "Filter hanya status completed dan hitung qty * unit_price.",
        isEdgeCase: false,
        seedSql: `
          INSERT INTO customers VALUES (1, 'Dina'), (2, 'Fajar');
          INSERT INTO products VALUES (10, 'Buku', 50), (20, 'Pena', 10);
          INSERT INTO orders VALUES
            (100, 1, 10, 2, 'completed'),
            (101, 2, 20, 5, 'cancelled'),
            (102, 2, 10, 3, 'completed');
        `,
      },
    ],
  },

  // =========================================================================
  // TAMBAHAN SECTION 2: SQL ADVANCED & EDGE CASES (#24 - #30 → TOTAL 15 SOAL)
  // =========================================================================
  {
    id: 24,
    section: "advanced",
    difficulty: "Medium",
    title: "Gaji Di Atas Rata-Rata Departemennya (AVG OVER PARTITION)",
    topics: ["Window AVG", "PARTITION BY", "Correlated Subquery"],
    prompt:
      "Tampilkan `department`, `name`, dan `salary` karyawan yang gajinya **lebih besar secara ketat (`>`)** daripada rata-rata gaji di departemennya sendiri (abaikan gaji `NULL`). Urutkan berdasarkan `department` A–Z, lalu `salary` DESC.",
    expectedColumns: ["department", "name", "salary"],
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
        department TEXT NOT NULL,
        salary INT
      );
    `,
    starterSql: `WITH with_avg AS (
  SELECT
    department,
    name,
    salary,
    AVG(salary) OVER (PARTITION BY department) AS dept_avg
  FROM employees
  WHERE salary IS NOT NULL
)
SELECT department, name, salary
FROM with_avg
WHERE ...
ORDER BY department ASC, salary DESC;`,
    solutionSql: `WITH with_avg AS (
  SELECT
    department,
    name,
    salary,
    AVG(salary) OVER (PARTITION BY department) AS dept_avg
  FROM employees
  WHERE salary IS NOT NULL
)
SELECT department, name, salary
FROM with_avg
WHERE salary > dept_avg
ORDER BY department ASC, salary DESC;`,
    hints: [
      "Pakai `AVG(salary) OVER (PARTITION BY department)` di CTE, lalu filter `salary > dept_avg` di luar CTE.",
    ],
    edgeCases: [
      "Departemen yang hanya berisi 1 orang punya `salary = dept_avg` → tidak masuk karena harus strictly `>`.",
      "Karyawan dengan `salary IS NULL` tidak boleh menurunkan rata-rata departemen.",
    ],
    approaches: [
      {
        title: "Window Function AVG() OVER (PARTITION BY)",
        sql: `WITH with_avg AS (
  SELECT
    department,
    name,
    salary,
    AVG(salary) OVER (PARTITION BY department) AS dept_avg
  FROM employees
  WHERE salary IS NOT NULL
)
SELECT department, name, salary
FROM with_avg
WHERE salary > dept_avg
ORDER BY department ASC, salary DESC;`,
        explanation:
          "Lebih bersih dan sering lebih cepat dibanding correlated subquery karena hanya memindai tabel satu kali.",
      },
    ],
    testCases: [
      {
        id: "main",
        name: "Dataset Utama + Dept 1 Orang & NULL",
        description: "Eng avg = 150 (Budi 200 masuk); HR cuma 1 orang (tidak masuk).",
        isEdgeCase: false,
        seedSql: `
          INSERT INTO employees VALUES
            (1, 'Ani', 'Eng', 100),
            (2, 'Budi', 'Eng', 200),
            (3, 'Citra', 'Eng', NULL),
            (4, 'Deni', 'HR', 150),
            (5, 'Eka', 'Sales', 80),
            (6, 'Fajar', 'Sales', 120);
        `,
      },
    ],
  },
  {
    id: 25,
    section: "advanced",
    difficulty: "Medium",
    title: "Moving Average 3 Hari Pendapatan (ROWS BETWEEN)",
    topics: ["Window Frame", "ROWS BETWEEN", "AVG", "CTE"],
    prompt:
      "Hitung pendapatan harian (`daily_rev`) dan rata-rata bergerak 3 hari terakhir (`ma_3d`, dibulatkan 2 desimal dengan `ROUND(..., 2)`) dari tabel `orders`. Jika ada beberapa order di tanggal yang sama, gabungkan dulu per tanggal! Untuk 2 hari pertama, hitung rata-rata dari baris yang tersedia. Urutkan berdasarkan `order_date` naik.",
    expectedColumns: ["order_date", "daily_rev", "ma_3d"],
    orderSensitive: true,
    schemaPreview: [
      {
        tableName: "orders",
        columns: [
          { name: "id", type: "INT" },
          { name: "order_date", type: "TEXT" },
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
  SELECT order_date, SUM(amount) AS daily_rev
  FROM orders
  GROUP BY order_date
)
SELECT
  order_date,
  daily_rev,
  ROUND(
    AVG(daily_rev) OVER (
      ORDER BY order_date ASC
      ROWS BETWEEN 2 PRECEDING AND CURRENT ROW
    ),
    2
  ) AS ma_3d
FROM daily
ORDER BY order_date ASC;`,
    solutionSql: `WITH daily AS (
  SELECT order_date, SUM(amount) AS daily_rev
  FROM orders
  GROUP BY order_date
)
SELECT
  order_date,
  daily_rev,
  ROUND(
    AVG(daily_rev) OVER (
      ORDER BY order_date ASC
      ROWS BETWEEN 2 PRECEDING AND CURRENT ROW
    ),
    2
  ) AS ma_3d
FROM daily
ORDER BY order_date ASC;`,
    hints: [
      "Agregasikan per tanggal di CTE terlebih dahulu.",
      "Gunakan frame eksplisit `ROWS BETWEEN 2 PRECEDING AND CURRENT ROW` (2 baris sebelum + baris sekarang = 3 baris).",
    ],
    edgeCases: [
      "Multiple orders di tanggal yang sama wajib di-`GROUP BY order_date` dulu sebelum window function.",
      "Batas `2 PRECEDING` (bukan `3 PRECEDING`!) karena `CURRENT ROW` ikut dihitung jadi total 3 baris.",
    ],
    approaches: [
      {
        title: "CTE + ROWS BETWEEN 2 PRECEDING AND CURRENT ROW",
        sql: `WITH daily AS (
  SELECT order_date, SUM(amount) AS daily_rev
  FROM orders
  GROUP BY order_date
)
SELECT
  order_date,
  daily_rev,
  ROUND(
    AVG(daily_rev) OVER (
      ORDER BY order_date ASC
      ROWS BETWEEN 2 PRECEDING AND CURRENT ROW
    ),
    2
  ) AS ma_3d
FROM daily
ORDER BY order_date ASC;`,
        explanation:
          "Klasik di soal Data Analytics & Product Engineering untuk menghaluskan grafik harian.",
      },
    ],
    testCases: [
      {
        id: "main",
        name: "Dataset Utama (4 Hari + Duplicate Date)",
        description: "Hari 1 punya 2 order (total 100); hari 2 (200) → 150; hari 3 (300) → 200; hari 4 (100) → 200.",
        isEdgeCase: false,
        seedSql: `
          INSERT INTO orders VALUES
            (1, '2026-01-01', 40),
            (2, '2026-01-01', 60),
            (3, '2026-01-02', 200),
            (4, '2026-01-03', 300),
            (5, '2026-01-04', 100);
        `,
      },
    ],
  },
  {
    id: 26,
    section: "advanced",
    difficulty: "Hard",
    title: "Median Gaji Perusahaan (Jumlah Ganjil & Genap!)",
    topics: ["ROW_NUMBER", "COUNT OVER", "Median", "Edge Cases"],
    prompt:
      "Hitung nilai **median** gaji (`median_salary`, dibulatkan 2 desimal dengan `ROUND(..., 2)`) dari tabel `employees`, mengabaikan gaji `NULL`. Query harus bekerja benar baik ketika jumlah karyawan **ganjil** maupun **genap** (rata-rata 2 nilai tengah)!",
    expectedColumns: ["median_salary"],
    orderSensitive: false,
    schemaPreview: [
      {
        tableName: "employees",
        columns: [
          { name: "id", type: "INT" },
          { name: "salary", type: "INT", note: "bisa NULL" },
        ],
      },
    ],
    schemaSql: `
      CREATE TABLE employees (
        id INT PRIMARY KEY,
        salary INT
      );
    `,
    starterSql: `WITH ordered AS (
  SELECT
    salary,
    ROW_NUMBER() OVER (ORDER BY salary ASC) AS rn,
    COUNT(*) OVER () AS cnt
  FROM employees
  WHERE salary IS NOT NULL
)
SELECT ROUND(AVG(salary * 1.0), 2) AS median_salary
FROM ordered
WHERE ...;`,
    solutionSql: `WITH ordered AS (
  SELECT
    salary,
    ROW_NUMBER() OVER (ORDER BY salary ASC) AS rn,
    COUNT(*) OVER () AS cnt
  FROM employees
  WHERE salary IS NOT NULL
)
SELECT ROUND(AVG(salary * 1.0), 2) AS median_salary
FROM ordered
WHERE rn IN ((cnt + 1) / 2, (cnt + 2) / 2);`,
    hints: [
      "Trik sakti integer division: untuk `cnt = 5` (ganjil), `(5+1)/2 = 3` dan `(5+2)/2 = 3` (ambil tepat baris ke-3). Untuk `cnt = 4` (genap), `(4+1)/2 = 2` dan `(4+2)/2 = 3` (ambil baris ke-2 & ke-3 lalu `AVG`)!",
      "Pastikan filter `WHERE salary IS NOT NULL` agar `cnt` dan `rn` tidak tercemar `NULL`.",
    ],
    edgeCases: [
      "Jumlah baris ganjil vs genap harus sama-sama lulus.",
      "Di PostgreSQL kamu bisa pakai `PERCENTILE_CONT(0.5) WITHIN GROUP (ORDER BY salary)`, tapi trik `ROW_NUMBER()` + `COUNT() OVER ()` ini portable di SQLite, MySQL, dan Postgres!",
    ],
    approaches: [
      {
        title: "Portable Median via ROW_NUMBER() + COUNT() OVER ()",
        sql: `WITH ordered AS (
  SELECT
    salary,
    ROW_NUMBER() OVER (ORDER BY salary ASC) AS rn,
    COUNT(*) OVER () AS cnt
  FROM employees
  WHERE salary IS NOT NULL
)
SELECT ROUND(AVG(salary * 1.0), 2) AS median_salary
FROM ordered
WHERE rn IN ((cnt + 1) / 2, (cnt + 2) / 2);`,
        explanation:
          "Salah satu trik SQL paling elegan untuk interview karena bekerja di semua engine SQL modern tanpa fungsi khusus.",
      },
    ],
    testCases: [
      {
        id: "main-odd",
        name: "Ganjil (100, 200, 500)",
        description: "3 karyawan → median 200.",
        isEdgeCase: false,
        seedSql: `
          INSERT INTO employees VALUES (1, 500), (2, 100), (3, 200);
        `,
      },
      {
        id: "edge-even-with-null",
        name: "Edge Case: Genap + NULL (100, 200, 300, 600, NULL)",
        description: "4 baris non-NULL → rata-rata (200 + 300)/2 = 250.",
        isEdgeCase: true,
        seedSql: `
          INSERT INTO employees VALUES (1, 100), (2, 600), (3, 200), (4, 300), (5, NULL);
        `,
      },
    ],
  },
  {
    id: 27,
    section: "advanced",
    difficulty: "Hard",
    title: "Day-1 User Retention (Cohort Analysis)",
    topics: ["LEFT JOIN", "DATE", "COUNT DISTINCT", "Cohort"],
    prompt:
      "Dari tabel `users` (`user_id`, `signup_date`) dan `events` (`user_id`, `event_date`), hitung untuk setiap `signup_date`: jumlah pendaftar (`signups`) dan jumlah user unik yang aktif tepat **1 hari setelah mendaftar** (`retained_d1`, yaitu `event_date = date(signup_date, '+1 day')`). Urutkan berdasarkan `signup_date` naik.",
    expectedColumns: ["signup_date", "signups", "retained_d1"],
    orderSensitive: true,
    schemaPreview: [
      {
        tableName: "users",
        columns: [
          { name: "user_id", type: "INT" },
          { name: "signup_date", type: "TEXT", note: "YYYY-MM-DD" },
        ],
      },
      {
        tableName: "events",
        columns: [
          { name: "id", type: "INT" },
          { name: "user_id", type: "INT" },
          { name: "event_date", type: "TEXT", note: "YYYY-MM-DD" },
        ],
      },
    ],
    schemaSql: `
      CREATE TABLE users (user_id INT PRIMARY KEY, signup_date TEXT NOT NULL);
      CREATE TABLE events (id INT PRIMARY KEY, user_id INT NOT NULL, event_date TEXT NOT NULL);
    `,
    starterSql: `SELECT
  u.signup_date,
  COUNT(DISTINCT u.user_id) AS signups,
  COUNT(DISTINCT e.user_id) AS retained_d1
FROM users u
LEFT JOIN events e
  ON e.user_id = u.user_id
  AND e.event_date = date(u.signup_date, '+1 day')
GROUP BY u.signup_date
ORDER BY u.signup_date ASC;`,
    solutionSql: `SELECT
  u.signup_date,
  COUNT(DISTINCT u.user_id) AS signups,
  COUNT(DISTINCT e.user_id) AS retained_d1
FROM users u
LEFT JOIN events e
  ON e.user_id = u.user_id
  AND e.event_date = date(u.signup_date, '+1 day')
GROUP BY u.signup_date
ORDER BY u.signup_date ASC;`,
    hints: [
      "Gunakan `LEFT JOIN` dengan kondisi tanggal H+1 (`e.event_date = date(u.signup_date, '+1 day')`) di klausa `ON`.",
      "Pakai `COUNT(DISTINCT ...)` pada KEDUA kolom agar user yang melakukan banyak event di H+1 tidak terhitung ganda!",
    ],
    edgeCases: [
      "User yang melakukan 5 event di H+1 hanya boleh dihitung `1` pada `retained_d1` DAN `1` pada `signups` (fan-out join trap!).",
      "Tanggal daftar yang 0 user kembali di H+1 tetap harus tampil dengan `retained_d1 = 0`.",
    ],
    approaches: [
      {
        title: "LEFT JOIN H+1 + COUNT(DISTINCT)",
        sql: `SELECT
  u.signup_date,
  COUNT(DISTINCT u.user_id) AS signups,
  COUNT(DISTINCT e.user_id) AS retained_d1
FROM users u
LEFT JOIN events e
  ON e.user_id = u.user_id
  AND e.event_date = date(u.signup_date, '+1 day')
GROUP BY u.signup_date
ORDER BY u.signup_date ASC;`,
        explanation:
          "Pertanyaan klasik Product Analytics / Data Engineer interview. `COUNT(DISTINCT)` melindungi dari fan-out join.",
      },
    ],
    testCases: [
      {
        id: "main",
        name: "Dataset Utama + Multi-Event H+1 & 0 Retention",
        description: "User 1 bikin 2 event di H+1 (hitung 1); cohort 2026-01-02 punya 0 retention.",
        isEdgeCase: false,
        seedSql: `
          INSERT INTO users VALUES
            (1, '2026-01-01'),
            (2, '2026-01-01'),
            (3, '2026-01-02');
          INSERT INTO events VALUES
            (1, 1, '2026-01-02'),
            (2, 1, '2026-01-02'),
            (3, 2, '2026-01-05'),
            (4, 3, '2026-01-02');
        `,
      },
    ],
  },
  {
    id: 28,
    section: "advanced",
    difficulty: "Hard",
    title: "Pelanggan yang Membeli SEMUA Produk (Relational Division)",
    topics: ["GROUP BY", "HAVING", "COUNT DISTINCT", "Subquery"],
    prompt:
      "Cari `customer_id` yang telah membeli **semua** produk yang ada di tabel `products`. Hati-hati: seorang pelanggan bisa membeli produk yang sama berkali-kali! Urutkan berdasarkan `customer_id` naik.",
    expectedColumns: ["customer_id"],
    orderSensitive: true,
    schemaPreview: [
      {
        tableName: "products",
        columns: [{ name: "product_id", type: "INT" }],
      },
      {
        tableName: "purchases",
        columns: [
          { name: "id", type: "INT" },
          { name: "customer_id", type: "INT" },
          { name: "product_id", type: "INT" },
        ],
      },
    ],
    schemaSql: `
      CREATE TABLE products (product_id INT PRIMARY KEY);
      CREATE TABLE purchases (id INT PRIMARY KEY, customer_id INT NOT NULL, product_id INT NOT NULL);
    `,
    starterSql: `SELECT customer_id
FROM purchases
WHERE product_id IN (SELECT product_id FROM products)
GROUP BY customer_id
HAVING COUNT(DISTINCT product_id) = (SELECT COUNT(*) FROM products)
ORDER BY customer_id ASC;`,
    solutionSql: `SELECT customer_id
FROM purchases
WHERE product_id IN (SELECT product_id FROM products)
GROUP BY customer_id
HAVING COUNT(DISTINCT product_id) = (SELECT COUNT(*) FROM products)
ORDER BY customer_id ASC;`,
    hints: [
      "Gunakan `HAVING COUNT(DISTINCT product_id) = (SELECT COUNT(*) FROM products)`.",
      "Tambahkan `WHERE product_id IN (SELECT product_id FROM products)` agar produk yang sudah dihapus/tidak ada di katalog tidak ikut menambah hitungan.",
    ],
    edgeCases: [
      "Pelanggan yang membeli produk #1 sebanyak 3x punya `COUNT(*) = 3`, tetapi `COUNT(DISTINCT product_id) = 1` — wajib `DISTINCT`!",
    ],
    approaches: [
      {
        title: "GROUP BY + HAVING COUNT(DISTINCT) = Total Products",
        sql: `SELECT customer_id
FROM purchases
WHERE product_id IN (SELECT product_id FROM products)
GROUP BY customer_id
HAVING COUNT(DISTINCT product_id) = (SELECT COUNT(*) FROM products)
ORDER BY customer_id ASC;`,
        explanation:
          "Versi terkenal dari LeetCode #1045 (Customers Who Bought All Products).",
      },
    ],
    testCases: [
      {
        id: "main",
        name: "Dataset Utama + Pembelian Produk Sama Berulang",
        description: "Customer 1 beli produk 1 & 2 (semua); Customer 2 beli produk 1 dua kali (bukan semua!).",
        isEdgeCase: false,
        seedSql: `
          INSERT INTO products VALUES (1), (2);
          INSERT INTO purchases VALUES
            (1, 1, 1),
            (2, 1, 2),
            (3, 2, 1),
            (4, 2, 1),
            (5, 3, 2);
        `,
      },
    ],
  },
  {
    id: 29,
    section: "advanced",
    difficulty: "Hard",
    title: "Status Order Pertama & Terakhir per User",
    topics: ["ROW_NUMBER", "CASE WHEN", "Window Functions"],
    prompt:
      "Untuk setiap `user_id` di tabel `orders`, tampilkan status order paling awal (`first_status`) dan status order paling akhir (`last_status`) berdasarkan `created_at` (tie-breaker `id ASC` untuk pertama, `id DESC` untuk terakhir). Urutkan berdasarkan `user_id` naik.",
    expectedColumns: ["user_id", "first_status", "last_status"],
    orderSensitive: true,
    schemaPreview: [
      {
        tableName: "orders",
        columns: [
          { name: "id", type: "INT" },
          { name: "user_id", type: "INT" },
          { name: "status", type: "TEXT" },
          { name: "created_at", type: "TEXT" },
        ],
      },
    ],
    schemaSql: `
      CREATE TABLE orders (
        id INT PRIMARY KEY,
        user_id INT NOT NULL,
        status TEXT NOT NULL,
        created_at TEXT NOT NULL
      );
    `,
    starterSql: `WITH ranked AS (
  SELECT
    user_id,
    status,
    ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY created_at ASC, id ASC) AS rn_first,
    ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY created_at DESC, id DESC) AS rn_last
  FROM orders
)
SELECT
  user_id,
  MAX(CASE WHEN rn_first = 1 THEN status END) AS first_status,
  MAX(CASE WHEN rn_last = 1 THEN status END) AS last_status
FROM ranked
GROUP BY user_id
ORDER BY user_id ASC;`,
    solutionSql: `WITH ranked AS (
  SELECT
    user_id,
    status,
    ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY created_at ASC, id ASC) AS rn_first,
    ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY created_at DESC, id DESC) AS rn_last
  FROM orders
)
SELECT
  user_id,
  MAX(CASE WHEN rn_first = 1 THEN status END) AS first_status,
  MAX(CASE WHEN rn_last = 1 THEN status END) AS last_status
FROM ranked
GROUP BY user_id
ORDER BY user_id ASC;`,
    hints: [
      "Hitung dua `ROW_NUMBER()`: satu urut `ASC` (`rn_first`) dan satu urut `DESC` (`rn_last`), lalu gabungkan menjadi 1 baris per user dengan `MAX(CASE WHEN ...)`.",
    ],
    edgeCases: [
      "User yang hanya punya 1 order memiliki `rn_first = 1` dan `rn_last = 1` sekaligus → `first_status` dan `last_status` bernilai sama.",
      "Lebih aman daripada `LAST_VALUE()` yang sering menjebak karena default frame `RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`!",
    ],
    approaches: [
      {
        title: "Dual ROW_NUMBER() + Conditional MAX()",
        sql: `WITH ranked AS (
  SELECT
    user_id,
    status,
    ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY created_at ASC, id ASC) AS rn_first,
    ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY created_at DESC, id DESC) AS rn_last
  FROM orders
)
SELECT
  user_id,
  MAX(CASE WHEN rn_first = 1 THEN status END) AS first_status,
  MAX(CASE WHEN rn_last = 1 THEN status END) AS last_status
FROM ranked
GROUP BY user_id
ORDER BY user_id ASC;`,
        explanation:
          "Menghindari jebakan frame default `LAST_VALUE()` dan selalu deterministik berkat tie-breaker `id`.",
      },
    ],
    testCases: [
      {
        id: "main",
        name: "Dataset Utama + User 1 Order",
        description: "User 1 punya 3 order; User 2 hanya punya 1 order.",
        isEdgeCase: false,
        seedSql: `
          INSERT INTO orders VALUES
            (1, 1, 'failed', '2026-01-01 08:00:00'),
            (2, 1, 'paid',   '2026-01-02 09:00:00'),
            (3, 1, 'refunded','2026-01-03 10:00:00'),
            (4, 2, 'paid',   '2026-01-01 12:00:00');
        `,
      },
    ],
  },
  {
    id: 30,
    section: "advanced",
    difficulty: "Hard",
    title: "Deteksi Anomali Transaksi (> 2x Rata-Rata User Sendiri)",
    topics: ["Window AVG", "PARTITION BY", "Fraud Detection"],
    prompt:
      "Dalam sistem deteksi fraud, temukan semua transaksi (`tx_id`, `user_id`, `amount`) yang nilainya **lebih dari 2 kali** rata-rata seluruh transaksi milik user tersebut (`amount > 2 * avg_user_amount`). Urutkan berdasarkan `tx_id` naik.",
    expectedColumns: ["tx_id", "user_id", "amount"],
    orderSensitive: true,
    schemaPreview: [
      {
        tableName: "transactions",
        columns: [
          { name: "tx_id", type: "INT" },
          { name: "user_id", type: "INT" },
          { name: "amount", type: "INT" },
        ],
      },
    ],
    schemaSql: `
      CREATE TABLE transactions (
        tx_id INT PRIMARY KEY,
        user_id INT NOT NULL,
        amount INT NOT NULL
      );
    `,
    starterSql: `WITH stats AS (
  SELECT
    tx_id,
    user_id,
    amount,
    AVG(amount) OVER (PARTITION BY user_id) AS avg_amount
  FROM transactions
)
SELECT tx_id, user_id, amount
FROM stats
WHERE ...
ORDER BY tx_id ASC;`,
    solutionSql: `WITH stats AS (
  SELECT
    tx_id,
    user_id,
    amount,
    AVG(amount) OVER (PARTITION BY user_id) AS avg_amount
  FROM transactions
)
SELECT tx_id, user_id, amount
FROM stats
WHERE amount > 2 * avg_amount
ORDER BY tx_id ASC;`,
    hints: [
      "Hitung `AVG(amount) OVER (PARTITION BY user_id)` di CTE, lalu filter `amount > 2 * avg_amount`.",
    ],
    edgeCases: [
      "User yang hanya punya 1 transaksi tidak mungkin memiliki `amount > 2 * amount` (aman tidak terdeteksi false positive).",
      "Batas strictly lebih dari 2x (`>` bukan `>=`).",
    ],
    approaches: [
      {
        title: "Window AVG() OVER (PARTITION BY user_id)",
        sql: `WITH stats AS (
  SELECT
    tx_id,
    user_id,
    amount,
    AVG(amount) OVER (PARTITION BY user_id) AS avg_amount
  FROM transactions
)
SELECT tx_id, user_id, amount
FROM stats
WHERE amount > 2 * avg_amount
ORDER BY tx_id ASC;`,
        explanation:
          "Pola analitik risiko/fraud nyata (mirip Risk Intelligence System!) untuk mendeteksi outlier per entitas dalam satu pass.",
      },
    ],
    testCases: [
      {
        id: "main",
        name: "Dataset Utama + Single-Tx User",
        description: "User 1 avg = (100+100+100+900)/4 = 300 → tx 900 (>600) anomali; User 2 hanya 1 tx (aman).",
        isEdgeCase: false,
        seedSql: `
          INSERT INTO transactions VALUES
            (1, 1, 100),
            (2, 1, 100),
            (3, 1, 100),
            (4, 1, 900),
            (5, 2, 5000);
        `,
      },
    ],
  },
];
