"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  Award,
  Check,
  CheckSquare,
  HelpCircle,
  Layers,
  MessageSquareQuote,
  Mic,
  ShieldAlert,
  Square,
  Users,
  X,
} from "lucide-react";

type TabId =
  | "star"
  | "ai-interview"
  | "system-design"
  | "fde-client"
  | "anti-panic";

const TABS: {
  id: TabId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "star", label: "STAR & Behavioral", icon: Award },
  { id: "ai-interview", label: "AI Interview (micro1)", icon: Mic },
  { id: "system-design", label: "System Design", icon: Layers },
  { id: "fde-client", label: "FDE & Client", icon: Users },
  { id: "anti-panic", label: "Anti-Panik & Closing", icon: ShieldAlert },
];

const SD_STEPS = [
  {
    id: "req",
    time: "00–05m",
    title: "1. Requirements (Functional & Non-Functional)",
    points: [
      "Tanyakan 3–4 fitur inti (Functional) dan sepakati apa yang sengaja TIDAK dibangun (Non-Goals).",
      "Tentukan Non-Functional: Consistency vs Availability, target latency (P99), read-heavy vs write-heavy, skala DAU/QPS.",
      "Ucapkan asumsi dengan suara lantang — interviewer menilai kejelasan framing masalahmu.",
    ],
  },
  {
    id: "api",
    time: "05–10m",
    title: "2. Core Entities & API Contract",
    points: [
      "Sebutkan 3–5 entitas data utama (mis. User, Order, Event, Ledger) beserta relasi kuncinya.",
      "Definisikan endpoint utama (REST/gRPC/SSE) dengan method, path, dan payload inti.",
      "Sertakan autentikasi, pagination (cursor), dan idempotency key untuk endpoint write kritikal.",
    ],
  },
  {
    id: "hld",
    time: "10–20m",
    title: "3. High-Level Design (Happy Path Dulu!)",
    points: [
      "Bangun alur paling sederhana yang bekerja end-to-end: Client → Load Balancer → API → DB.",
      "Hindari menaruh Kafka, Redis, Sharding sebelum ada bottleneck nyata yang membenarkannya.",
      "Verifikasi bahwa setiap Functional Requirement sudah terjawab sebelum masuk optimasi.",
    ],
  },
  {
    id: "deep",
    time: "20–40m",
    title: "4. Deep Dives, Bottlenecks & Trade-offs",
    points: [
      "Fokus ke 2–3 area tersulit: read scaling (cache/replica), write scaling (queue/sharding), hot key, concurrency/locking, atau failure recovery.",
      "Selalu sebutkan trade-off eksplisit ('Cache mempercepat read tapi kita perlu strategi invalidasi...').",
      "Tutup dengan observability (logs/metrics/traces) dan strategi rollout/rollback aman.",
    ],
  },
];

const BUILDING_BLOCKS = [
  {
    need: "Read-heavy, data jarang berubah",
    tool: "CDN + Redis Cache-Aside (+ TTL Jitter)",
  },
  {
    need: "Write-heavy / side effects lambat (email, PDF, CSV)",
    tool: "Message Queue (RabbitMQ/SQS/Kafka) + Async Worker + DLQ",
  },
  {
    need: "File besar (gambar, video, CSV/JSON GB)",
    tool: "Object Storage (GCS/S3/R2) + Signed URL + Streaming",
  },
  {
    need: "Data transaksi finansial / konsistensi kuat",
    tool: "PostgreSQL (ACID, Row Lock / Atomic Update, Outbox)",
  },
  {
    need: "Real-time 1 arah (AI streaming, live status)",
    tool: "SSE (Server-Sent Events)",
  },
  {
    need: "Real-time 2 arah (chat, kolaborasi live)",
    tool: "WebSockets + Pub/Sub (Redis/Kafka)",
  },
  {
    need: "Analitik berat / laporan jutaan baris",
    tool: "Read Replica (jangka pendek) → CDC/ELT ke OLAP (BigQuery/ClickHouse)",
  },
  {
    need: "Melindungi downstream dari overload",
    tool: "Rate Limiter (Token Bucket) + Circuit Breaker + Backoff+Jitter",
  },
];

const RECOVERY_SCRIPTS = [
  {
    situation: "Tiba-tiba blank / butuh 5 detik menyusun pikiran",
    english:
      "\"That's a great edge case. Let me take five seconds to structure my thoughts so I can walk through it clearly.\"",
    indo:
      "\"Pertanyaan bagus. Sebentar ya, saya susun dulu alurnya 5 detik biar penjelasannya runtut.\"",
  },
  {
    situation: "Lupa nama method / syntax persis karena panik",
    english:
      "\"I might be slightly off on the exact library method name, but conceptually I'd use a streaming RFC 4180 CSV parser with backpressure so memory stays constant.\"",
    indo:
      "\"Saya lupa nama persis method library-nya, tapi secara konsep saya pakai streaming parser RFC 4180 + backpressure agar memori tetap konstan.\"",
  },
  {
    situation: "Belum pernah pakai teknologi spesifik yang ditanya",
    english:
      "\"I haven't used Tool X in production yet, but based on my experience with Tool Y which solves the same problem, here is how I would reason about it...\"",
    indo:
      "\"Saya belum pernah pakai Tool X langsung di produksi, tapi dari pengalaman saya di Tool Y yang konsepnya serupa, pendekatannya seperti ini...\"",
  },
  {
    situation: "Menyadari kesalahan sendiri di tengah penjelasan (Self-Correction!)",
    english:
      "\"Actually, let me pause and catch an edge case I just noticed—if we do it that way, a duplicate retry could double-charge. Here's how I'd fix that...\"",
    indo:
      "\"Sebentar, saya baru sadar ada edge case di solusi tadi—kalau begitu, retry bisa menyebabkan duplikat. Cara memperbaikinya seperti ini...\"",
  },
  {
    situation: "Pertanyaan terasa terlalu luas / ambigu (khas FDE)",
    english:
      "\"Before jumping into a technical design, I'd like to clarify two things: who is the daily end-user, and what does success look like in the first 30 days?\"",
    indo:
      "\"Sebelum masuk desain teknis, saya ingin klarifikasi dua hal dulu: siapa end-user hariannya dan target sukses 30 hari pertama seperti apa?\"",
  },
];

const SMART_QUESTIONS = [
  {
    target: "Untuk Hiring Manager / Engineering Lead",
    questions: [
      "Seperti apa gambaran sukses untuk orang di posisi ini dalam 30, 60, dan 90 hari pertama?",
      "Apa bottleneck teknis atau tantangan produk terbesar yang sedang dihadapi tim saat ini?",
      "Bagaimana tim menyeimbangkan kecepatan rilis fitur baru dengan pelunasan technical debt?",
    ],
  },
  {
    target: "Untuk FDE Lead / Solution Team",
    questions: [
      "Seberapa besar porsi waktu FDE di sini antara coding/integrasi di lapangan vs koordinasi dengan Core Product?",
      "Seperti apa bentuk integrasi klien yang paling menantang yang pernah tim selesaikan baru-baru ini?",
    ],
  },
  {
    target: "Untuk Peer / Senior Engineer",
    questions: [
      "Bagaimana proses deployment, code review, dan penanganan insiden (on-call/postmortem) di tim kalian?",
      "Kalau ada satu hal di codebase atau workflow tim yang ingin kamu perbaiki besok, apa itu?",
    ],
  },
];

export default function InterviewPlaybookPage() {
  const [activeTab, setActiveTab] = useState<TabId>("star");
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});

  const toggleStep = (id: string) => {
    setCheckedSteps((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-6">
      {/* Unified Interview Section Switcher (Playbook <-> Q&A) */}
      <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl border border-[var(--hairline)] bg-[var(--surface)] max-w-md">
        <Link
          href="/interview"
          className="min-h-[40px] px-3 rounded-lg bg-[var(--ink)] text-[var(--paper)] text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors"
        >
          <Mic className="w-3.5 h-3.5" />
          <span>Playbook &amp; Tips</span>
        </Link>
        <Link
          href="/interview/qa"
          className="min-h-[40px] px-3 rounded-lg text-[var(--ink-muted)] hover:text-[var(--ink)] text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors"
        >
          <MessageSquareQuote className="w-3.5 h-3.5 text-[var(--accent)]" />
          <span>Bank Q&amp;A (20)</span>
        </Link>
      </div>

      {/* Editorial Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[var(--hairline)]">
        <div className="space-y-2">
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--accent)] font-semibold">
            Interview Playbook • STAR • micro1 AI • Hello Interview • FDE
          </p>
          <h1 className="font-editorial text-3xl sm:text-4xl text-[var(--ink)]">
            Tips &amp; Framework Interview
          </h1>
          <p className="text-sm text-[var(--ink-muted)] max-w-2xl leading-relaxed">
            Panduan lengkap menjawab pertanyaan behavioral (STAR+L), menghadapi AI interviewer (micro1 Zara), menyusun System Design 40 menit ala Hello Interview, skenario FDE, hingga kalimat penyelamat saat blank.
          </p>
        </div>

        <Link
          href="/interview/qa"
          className="hidden md:inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[var(--accent)]/40 bg-[var(--accent)]/8 hover:bg-[var(--accent)]/14 text-xs font-medium text-[var(--ink)] transition-colors shrink-0"
        >
          <MessageSquareQuote className="w-4 h-4 text-[var(--accent)]" />
          <span>Bank Pertanyaan Q&amp;A (20)</span>
          <ArrowUpRight className="w-3.5 h-3.5 text-[var(--accent)]" />
        </Link>
      </div>

      {/* Scrollable Tab Strip */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
        {TABS.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-[42px] px-3.5 rounded-xl border text-xs sm:text-[13px] font-medium inline-flex items-center gap-2 transition-colors cursor-pointer shrink-0 active:scale-[0.98] ${
                active
                  ? "bg-[var(--ink)] text-[var(--paper)] border-[var(--ink)]"
                  : "bg-[var(--surface)] text-[var(--ink-muted)] border-[var(--hairline)] hover:text-[var(--ink)]"
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: STAR TECHNIQUE & BEHAVIORAL DEEP GUIDE */}
      {activeTab === "star" && (
        <div className="space-y-5">
          {/* STAR+L Breakdown */}
          <section className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-5 sm:p-6 space-y-4">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--accent)] font-semibold">
                Anatomi STAR + L (Ideal 90–120 Detik)
              </span>
              <h2 className="font-editorial text-xl sm:text-2xl text-[var(--ink)] mt-0.5">
                Cara Kerja STAR Technique yang Benar
              </h2>
              <p className="text-xs sm:text-sm text-[var(--ink-muted)] mt-1 leading-relaxed">
                Kesalahan paling umum kandidat adalah menghabiskan 70% waktu menceritakan latar belakang (*Situation*) lalu terburu-buru di *Action* dan lupa *Result*. Ikuti porsi waktu ini:
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {[
                {
                  letter: "S",
                  name: "Situation",
                  pct: "15% waktu",
                  desc: "Konteks singkat & taruhannya (1–2 kalimat): proyek apa, skala berapa, masalah apa yang terjadi.",
                },
                {
                  letter: "T",
                  name: "Task",
                  pct: "10% waktu",
                  desc: "Peran & tanggung jawab spesifik KAMU dalam situasi tersebut (bukan tanggung jawab umum tim).",
                },
                {
                  letter: "A",
                  name: "Action",
                  pct: "55% waktu",
                  desc: "Inti jawaban! Jelaskan 2–3 langkah konkret yang SAYA ambil, trade-off yang dipertimbangkan, dan kenapa pilih cara itu.",
                },
                {
                  letter: "R",
                  name: "Result",
                  pct: "15% waktu",
                  desc: "Hasil terukur dengan angka (latency, error rate, waktu hemat, revenue, atau adopsi user).",
                },
                {
                  letter: "L",
                  name: "Learning",
                  pct: "5% bonus",
                  desc: "Pembeda level Mid→Senior: guardrail/perbaikan proses apa yang kamu buat agar masalah tak terulang.",
                },
              ].map((item) => (
                <div
                  key={item.letter}
                  className="rounded-xl bg-[var(--paper)] border border-[var(--hairline)] p-4 space-y-1.5"
                >
                  <div className="flex items-baseline justify-between">
                    <span className="font-editorial text-2xl font-bold text-[var(--accent)]">
                      {item.letter}
                    </span>
                    <span className="font-mono text-[10px] text-[var(--ink-muted)]">
                      {item.pct}
                    </span>
                  </div>
                  <p className="font-semibold text-sm text-[var(--ink)]">
                    {item.name}
                  </p>
                  <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Bad vs Strong STAR Comparison */}
          <section className="grid md:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-[#f4c7c7] dark:border-[#4a2020] bg-[#fef2f2]/50 dark:bg-[#2c1515]/40 p-5 space-y-2.5">
              <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider font-bold text-[#991b1b] dark:text-[#fca5a5]">
                <X className="w-3.5 h-3.5" />
                <span>Contoh Jawaban Lemah (Vague &amp; &ldquo;Kami&rdquo;)</span>
              </div>
              <p className="text-xs sm:text-sm text-[var(--ink)]/90 leading-relaxed italic">
                &ldquo;Waktu itu di proyek kami, import CSV klien sering error karena filenya gede. Akhirnya kami bareng-bareng refactor kodenya pakai streaming dan batching. Setelah itu jadi lebih cepat dan klien senang.&rdquo;
              </p>
              <p className="text-xs text-[#991b1b] dark:text-[#fca5a5]">
                Kenapa lemah: tidak jelas peran spesifikmu, tidak ada detail teknis/trade-off, dan tidak ada angka dampak.
              </p>
            </div>

            <div className="rounded-2xl border border-[#cde2d4] dark:border-[#244234] bg-[#eef5f0]/60 dark:bg-[#172820]/50 p-5 space-y-2.5">
              <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider font-bold text-[#1f5e42] dark:text-[#6cc49a]">
                <Check className="w-3.5 h-3.5" />
                <span>Contoh Jawaban Kuat (STAR + L)</span>
              </div>
              <p className="text-xs sm:text-sm text-[var(--ink)]/90 leading-relaxed">
                <strong>(S)</strong> Pipeline import CSV 4GB klien sering OOM di container 512MB.{" "}
                <strong>(T)</strong> Saya ditugaskan menstabilkannya sebelum go-live minggu depan.{" "}
                <strong>(A)</strong> Saya mengganti `readFileSync` ke stream RFC 4180 dengan `for await` backpressure, mem-batch insert per 1.000 baris ke Postgres, dan memisahkan baris rusak ke error report CSV.{" "}
                <strong>(R)</strong> RAM turun dari &gt;2GB ke konstan ~40MB dan waktu import turun dari 18 menit ke 2,5 menit.{" "}
                <strong>(L)</strong> Saya juga menambahkan test file besar di CI agar regresi memori langsung tertangkap.
              </p>
            </div>
          </section>

          {/* Google XYZ Quantification Formula */}
          <section className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-5 sm:p-6 space-y-3">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--accent)] font-semibold">
              Rumus Kuantifikasi Result (Google XYZ Formula)
            </span>
            <p className="font-editorial text-lg sm:text-xl text-[var(--ink)]">
              &ldquo;Accomplished [X], as measured by [Y], by doing [Z].&rdquo;
            </p>
            <div className="grid sm:grid-cols-2 gap-2.5 text-xs sm:text-[13px] text-[var(--ink-muted)]">
              <div className="rounded-lg bg-[var(--paper)] border border-[var(--hairline)] p-3">
                <strong className="text-[var(--ink)]">Performa:</strong> &ldquo;Memangkas P95 latency API dari 1,8s → 210ms dengan menambahkan composite index &amp; menghilangkan N+1 query.&rdquo;
              </div>
              <div className="rounded-lg bg-[var(--paper)] border border-[var(--hairline)] p-3">
                <strong className="text-[var(--ink)]">Reliability:</strong> &ldquo;Menurunkan kegagalan webhook dari 4% → &lt;0,1% lewat exponential backoff + jitter dan idempotency key.&rdquo;
              </div>
              <div className="rounded-lg bg-[var(--paper)] border border-[var(--hairline)] p-3">
                <strong className="text-[var(--ink)]">Biaya / Memori:</strong> &ldquo;Menghemat 60% biaya storage &amp; RAM worker dengan konversi batch CSV ke Parquet streaming.&rdquo;
              </div>
              <div className="rounded-lg bg-[var(--paper)] border border-[var(--hairline)] p-3">
                <strong className="text-[var(--ink)]">Dampak User:</strong> &ldquo;Menaikkan adopsi harian tim operasional dari 15% → 78% dengan menyederhanakan alur approval dari 6 klik jadi 2 klik.&rdquo;
              </div>
            </div>
          </section>

          {/* 5-Story Matrix */}
          <section className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-5 sm:p-6 space-y-4">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--accent)] font-semibold">
                Behavioral Storybank
              </span>
              <h2 className="font-editorial text-xl text-[var(--ink)] mt-0.5">
                Siapkan 5 Cerita Ini — Menjawab 90% Pertanyaan Behavioral
              </h2>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {[
                {
                  tag: "Story 01",
                  title: "Production Outage / Debugging",
                  tip: "Insiden nyata di produksi, cara isolasi akar masalah lewat log/trace, mitigasi cepat, dan postmortem.",
                },
                {
                  tag: "Story 02",
                  title: "Conflict / Pushback Stakeholder",
                  tip: "Saat berbeda pendapat soal scope/arsitektur dengan PM, VP, atau klien, lalu mencapai kompromi berbasis data.",
                },
                {
                  tag: "Story 03",
                  title: "Ambiguity / Zero Documentation",
                  tip: "Diterjunkan ke codebase asing atau masalah samar, melakukan discovery, dan merilis MVP terukur.",
                },
                {
                  tag: "Story 04",
                  title: "Hardest Technical Trade-off",
                  tip: "Keputusan teknis paling sulit (DB schema, caching, streaming CSV, monolith vs micro) & alasan memilihnya.",
                },
                {
                  tag: "Story 05",
                  title: "Mistake & Ownership",
                  tip: "Kesalahan yang pernah kamu buat, mengaku jujur tanpa menyalahkan orang lain, dan guardrail permanen yang kamu bangun.",
                },
              ].map((s) => (
                <div
                  key={s.tag}
                  className="rounded-xl bg-[var(--paper)] border border-[var(--hairline)] p-4 space-y-1"
                >
                  <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--accent)] font-semibold">
                    {s.tag}
                  </span>
                  <h3 className="font-semibold text-sm text-[var(--ink)]">
                    {s.title}
                  </h3>
                  <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                    {s.tip}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* TAB 2: AI INTERVIEW (MICRO1 / ZARA) */}
      {activeTab === "ai-interview" && (
        <div className="space-y-5">
          <section className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-5 sm:p-6 space-y-4">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--accent)] font-semibold">
                Rumus Jawaban AI Interview
              </span>
              <h2 className="font-editorial text-xl sm:text-2xl text-[var(--ink)] mt-0.5">
                Direct → Reasoning → Concrete &ldquo;I&rdquo; Example
              </h2>
            </div>

            <div className="grid sm:grid-cols-3 gap-3">
              <div className="rounded-xl bg-[var(--paper)] border border-[var(--hairline)] p-4 space-y-1.5">
                <span className="font-mono text-[11px] font-bold text-[var(--accent)]">
                  01 • DIRECT (10 detik)
                </span>
                <p className="text-sm font-semibold text-[var(--ink)]">
                  Jawab intinya di kalimat pertama
                </p>
                <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                  Jangan berputar-putar definisi buku teks. Buka langsung dengan: &ldquo;Untuk case ini saya akan pakai 3 langkah...&rdquo;
                </p>
              </div>

              <div className="rounded-xl bg-[var(--paper)] border border-[var(--hairline)] p-4 space-y-1.5">
                <span className="font-mono text-[11px] font-bold text-[var(--accent)]">
                  02 • THINK OUT LOUD (30 detik)
                </span>
                <p className="text-sm font-semibold text-[var(--ink)]">
                  Ucapkan asumsi &amp; trade-off
                </p>
                <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                  AI menilai alur berpikirmu dari transkrip suara. Sebutkan kenapa memilih A dibanding B dan edge case apa yang diantisipasi.
                </p>
              </div>

              <div className="rounded-xl bg-[var(--paper)] border border-[var(--hairline)] p-4 space-y-1.5">
                <span className="font-mono text-[11px] font-bold text-[var(--accent)]">
                  03 • PROOF (30 detik)
                </span>
                <p className="text-sm font-semibold text-[var(--ink)]">
                  Contoh nyata pakai kata &ldquo;Saya&rdquo;
                </p>
                <p className="text-xs text-[var(--ink-muted)] leading-relaxed">
                  Ceritakan kontribusi spesifik kamu (bukan cuma &ldquo;tim kami&rdquo;), tool nyata, dan hasil terukur.
                </p>
              </div>
            </div>
          </section>

          {/* Keyword Trap Warning */}
          <section className="rounded-xl border border-[var(--accent)]/40 bg-[var(--surface)] p-5 space-y-2.5">
            <div className="flex items-center gap-2 text-[var(--accent)] font-mono text-xs font-bold uppercase tracking-wider">
              <AlertTriangle className="w-4 h-4" />
              <span>Jebakan Terbesar micro1 (Zara): Adaptive Keyword Probing</span>
            </div>
            <p className="text-sm text-[var(--ink)] leading-relaxed">
              Zara memindai transkrip jawabanmu secara real-time. Begitu kamu menyebut satu istilah (mis. <strong>Kubernetes</strong>, <strong>Kafka</strong>, <strong>GraphQL</strong>, atau <strong>Redis</strong>), AI akan <strong>langsung melempar follow-up teknis mendalam</strong> ke keyword tersebut.
            </p>
            <p className="text-xs text-[var(--ink-muted)]">
              Aturan main: <strong>Jangan pernah menjatuhkan buzzword yang tidak siap kamu jelaskan 2 lapis lebih dalam.</strong> Lebih baik pakai stack sederhana yang kamu kuasai tuntas.
            </p>
          </section>

          {/* Do vs Don't */}
          <section className="grid md:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-[#cde2d4] dark:border-[#244234] bg-[var(--surface)] p-5 space-y-2.5">
              <span className="font-mono text-[10px] uppercase tracking-wider font-bold text-[#1f5e42] dark:text-[#6cc49a]">
                Lakukan (Do)
              </span>
              <ul className="space-y-1.5 text-xs sm:text-[13px] text-[var(--ink)]/90">
                <li>• Jawab terstruktur 60–120 detik per pertanyaan dengan poin bernomor (&ldquo;Pertama..., Kedua..., Ketiga...&rdquo;).</li>
                <li>• Coba Mock Interview bawaan micro1 dulu untuk membiasakan diri dengan ritme suara AI.</li>
                <li>• Sebutkan edge case secara proaktif (memori OOM, koma di CSV, rollback, security) walau belum ditanya.</li>
                <li>• Gunakan mikrofon jernih di ruangan tenang; siapkan Firefox jika Chrome lag di antarmuka AI.</li>
              </ul>
            </div>

            <div className="rounded-2xl border border-[#f4c7c7] dark:border-[#4a2020] bg-[var(--surface)] p-5 space-y-2.5">
              <span className="font-mono text-[10px] uppercase tracking-wider font-bold text-[#991b1b] dark:text-[#fca5a5]">
                Hindari (Don&apos;t)
              </span>
              <ul className="space-y-1.5 text-xs sm:text-[13px] text-[var(--ink)]/90">
                <li>• Diam terlalu lama (&gt;8 detik) tanpa bicara — AI bisa mengira kamu selesai menjawab dan memotongmu.</li>
                <li>• Membaca skrip secara monoton (deteksi prosodi/mata sangat terasa dan menurunkan skor komunikasi).</li>
                <li>• Menyebut 5 teknologi canggih sekaligus yang sebenarnya belum pernah kamu debug di produksi.</li>
                <li>• Menjawab terlalu pendek 1 kalimat tanpa menjelaskan *mengapa* dan *trade-off*-nya.</li>
              </ul>
            </div>
          </section>
        </div>
      )}

      {/* TAB 3: SYSTEM DESIGN (HELLO INTERVIEW DELIVERY FRAMEWORK) */}
      {activeTab === "system-design" && (
        <div className="space-y-5">
          <section className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--accent)] font-semibold">
                  Hello Interview Delivery Framework
                </span>
                <h2 className="font-editorial text-xl sm:text-2xl text-[var(--ink)] mt-0.5">
                  4 Fase Menjawab System Design (40 Menit)
                </h2>
              </div>
              <span className="font-mono text-[11px] text-[var(--ink-muted)]">
                Klik fase untuk checklist latihan
              </span>
            </div>

            <div className="space-y-3">
              {SD_STEPS.map((step) => {
                const done = !!checkedSteps[step.id];
                return (
                  <div
                    key={step.id}
                    onClick={() => toggleStep(step.id)}
                    className={`rounded-xl border p-4 transition-colors cursor-pointer ${
                      done
                        ? "border-[#cde2d4] bg-[#eef5f0]/50 dark:border-[#244234] dark:bg-[#172820]/50"
                        : "border-[var(--hairline)] bg-[var(--paper)] hover:border-[var(--ink-muted)]"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="pt-0.5 text-[var(--accent)] shrink-0">
                        {done ? (
                          <CheckSquare className="w-4 h-4 text-[#1f6e4a] dark:text-[#34a874]" />
                        ) : (
                          <Square className="w-4 h-4 text-[var(--ink-muted)]" />
                        )}
                      </div>
                      <div className="space-y-1.5 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-[10px] uppercase tracking-wider px-2 py-0.5 rounded bg-[var(--surface)] border border-[var(--hairline)] text-[var(--ink-muted)]">
                            {step.time}
                          </span>
                          <h3 className="font-semibold text-sm text-[var(--ink)]">
                            {step.title}
                          </h3>
                        </div>
                        <ul className="space-y-1 pt-1">
                          {step.points.map((pt, i) => (
                            <li
                              key={i}
                              className="text-xs sm:text-[13px] text-[var(--ink-muted)] flex items-start gap-2 leading-relaxed"
                            >
                              <span className="text-[var(--accent)] shrink-0">—</span>
                              <span>{pt}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Building Blocks Quick Decision Map */}
          <section className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-5 sm:p-6 space-y-3">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--accent)] font-semibold">
              Building Blocks Cheat Sheet
            </span>
            <h3 className="font-editorial text-xl text-[var(--ink)]">
              Kebutuhan → Komponen Standar Industri
            </h3>
            <div className="divide-y divide-[var(--hairline)] border border-[var(--hairline)] rounded-xl overflow-hidden bg-[var(--paper)]">
              {BUILDING_BLOCKS.map((b, idx) => (
                <div
                  key={idx}
                  className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-1 sm:gap-4 text-xs sm:text-[13px]"
                >
                  <span className="text-[var(--ink-muted)]">{b.need}</span>
                  <span className="font-mono font-semibold text-[var(--ink)] sm:text-right">
                    {b.tool}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* Back-of-the-Envelope Cheat Sheet */}
          <section className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-5 sm:p-6 space-y-3">
            <h3 className="font-semibold text-sm text-[var(--ink)]">
              Angka Cepat Back-of-the-Envelope (Wajib Hafal)
            </h3>
            <div className="grid sm:grid-cols-2 gap-2.5 font-mono text-xs">
              <div className="rounded-lg bg-[var(--paper)] border border-[var(--hairline)] p-3">
                <span className="text-[var(--ink-muted)] block text-[10px]">
                  TIME / QPS
                </span>
                <span className="text-[var(--ink)]">
                  1 hari ≈ 86.400s ≈ 10^5 detik
                </span>
                <span className="text-[var(--ink-muted)] block mt-0.5">
                  1 juta req/hari ≈ 12 QPS (Peak 3–5×)
                </span>
              </div>
              <div className="rounded-lg bg-[var(--paper)] border border-[var(--hairline)] p-3">
                <span className="text-[var(--ink-muted)] block text-[10px]">
                  STORAGE
                </span>
                <span className="text-[var(--ink)]">1 KB × 1 juta = 1 GB</span>
                <span className="text-[var(--ink-muted)] block mt-0.5">
                  1 MB × 1 juta = 1 TB
                </span>
              </div>
              <div className="rounded-lg bg-[var(--paper)] border border-[var(--hairline)] p-3">
                <span className="text-[var(--ink-muted)] block text-[10px]">
                  LATENCY REFERENCE
                </span>
                <span className="text-[var(--ink)]">
                  RAM: ~100ns • Redis: ~1ms
                </span>
                <span className="text-[var(--ink-muted)] block mt-0.5">
                  DB Indexed: ~5–20ms • Cross-region: ~100ms
                </span>
              </div>
              <div className="rounded-lg bg-[var(--paper)] border border-[var(--hairline)] p-3">
                <span className="text-[var(--ink-muted)] block text-[10px]">
                  DATABASE CAPACITY
                </span>
                <span className="text-[var(--ink)]">
                  1 Postgres Primary: ~5k–20k simple QPS
                </span>
                <span className="text-[var(--ink-muted)] block mt-0.5">
                  1 Redis Node: ~100k+ ops/sec
                </span>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* TAB 4: FDE & CLIENT SCENARIOS */}
      {activeTab === "fde-client" && (
        <div className="space-y-5">
          <section className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-5 sm:p-6 space-y-4">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--accent)] font-semibold">
                FDE Decomposition Framework
              </span>
              <h2 className="font-editorial text-xl sm:text-2xl text-[var(--ink)] mt-0.5">
                Cara Mengurai Masalah Klien yang Kabur
              </h2>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              {[
                {
                  num: "01",
                  title: "Mission Layer (Bisnis)",
                  desc: "Tanyakan target bisnis yang terukur: pangkas waktu proses 30%? Kurangi error manual? Naikkan adopsi?",
                },
                {
                  num: "02",
                  title: "User Layer (Manusia)",
                  desc: "Bedakan sponsor eksekutif vs operator lapangan yang benar-benar klik aplikasi tiap hari dan pahami SOP mereka.",
                },
                {
                  num: "03",
                  title: "Data & Integration Layer",
                  desc: "Audit sumber asli (legacy SQL, SFTP CSV, API rapuh), kualitas data, serta aturan privasi/RBAC.",
                },
                {
                  num: "04",
                  title: "Iterative SDLC Plan (MVP)",
                  desc: "Usulkan thin-slice Minggu 1–2 untuk prove value cepat, baru otomasi pipeline, testing, CI/CD, dan rollout penuh.",
                },
              ].map((item) => (
                <div
                  key={item.num}
                  className="rounded-xl bg-[var(--paper)] border border-[var(--hairline)] p-4 space-y-1"
                >
                  <span className="font-mono text-[11px] font-bold text-[var(--accent)]">
                    {item.num} • {item.title}
                  </span>
                  <p className="text-xs sm:text-[13px] text-[var(--ink-muted)] leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-5 sm:p-6 space-y-4">
            <h3 className="font-editorial text-xl text-[var(--ink)]">
              Formula Pushback &amp; De-escalation Klien
            </h3>
            <div className="space-y-3 text-sm">
              <div className="rounded-lg bg-[var(--surface-muted)] border-l-2 border-[var(--accent)] px-4 py-3 space-y-1">
                <span className="font-mono text-[10px] uppercase tracking-wider font-semibold text-[var(--accent)]">
                  1. Validate (Empati Dulu)
                </span>
                <p className="text-xs sm:text-sm text-[var(--ink)]">
                  &ldquo;Saya paham keterlambatan laporan ini berdampak ke rapat operasional kalian pagi ini...&rdquo;
                </p>
              </div>
              <div className="rounded-lg bg-[var(--surface-muted)] border-l-2 border-[var(--ink)] px-4 py-3 space-y-1">
                <span className="font-mono text-[10px] uppercase tracking-wider font-semibold text-[var(--ink)]">
                  2. Diagnose / Trade-off Transparan (Fakta Netral)
                </span>
                <p className="text-xs sm:text-sm text-[var(--ink)]">
                  &ldquo;Dari log jam 06:00 terlihat header CSV berubah dari `cust_id` ke `customer_code` — tanpa menyalahkan siapa pun, ini penyebab parser berhenti.&rdquo;
                </p>
              </div>
              <div className="rounded-lg bg-[var(--surface-muted)] border-l-2 border-[#1f6e4a] px-4 py-3 space-y-1">
                <span className="font-mono text-[10px] uppercase tracking-wider font-semibold text-[#1f5e42] dark:text-[#6cc49a]">
                  3. Pivot ke 2 Opsi Solusi
                </span>
                <p className="text-xs sm:text-sm text-[var(--ink)]">
                  &ldquo;Opsi A: saya pasang mapping sementara hari ini agar laporan jalan jam 10. Opsi B: kita kunci Data Contract &amp; alert skema untuk rilis minggu ini.&rdquo;
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              <Link
                href="/cards?cluster=fde-sdlc"
                className="font-mono text-xs font-semibold text-[var(--accent)] hover:underline"
              >
                Pelajari Kartu FDE &amp; SDLC →
              </Link>
              <span className="text-[var(--hairline)]">•</span>
              <Link
                href="/cases"
                className="font-mono text-xs font-semibold text-[var(--ink)] hover:underline"
              >
                Latihan Study Cases FDE →
              </Link>
            </div>
          </section>
        </div>
      )}

      {/* TAB 5: ANTI-PANIC, RED FLAGS & SMART QUESTIONS */}
      {activeTab === "anti-panic" && (
        <div className="space-y-5">
          {/* Anti-Panic Recovery Scripts */}
          <section className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-5 sm:p-6 space-y-4">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--accent)] font-semibold">
                Anti-Blank Playbook
              </span>
              <h2 className="font-editorial text-xl sm:text-2xl text-[var(--ink)] mt-0.5">
                Kalimat Penyelamat Saat Panik / Blank di Tengah Interview
              </h2>
            </div>

            <div className="space-y-3">
              {RECOVERY_SCRIPTS.map((item, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-[var(--hairline)] bg-[var(--paper)] p-4 space-y-2"
                >
                  <p className="font-mono text-[11px] font-semibold text-[var(--accent)]">
                    Situasi: {item.situation}
                  </p>
                  <p className="text-sm text-[var(--ink)] leading-relaxed">
                    <span className="font-mono text-[10px] text-[var(--ink-muted)] mr-2">
                      EN
                    </span>
                    {item.english}
                  </p>
                  <p className="text-xs sm:text-sm text-[var(--ink-muted)] leading-relaxed">
                    <span className="font-mono text-[10px] mr-2">ID</span>
                    {item.indo}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Silent Red Flags */}
          <section className="rounded-2xl border border-[#f4c7c7] dark:border-[#4a2020] bg-[var(--surface)] p-5 sm:p-6 space-y-3">
            <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-wider font-bold text-[#991b1b] dark:text-[#fca5a5]">
              <AlertTriangle className="w-4 h-4" />
              <span>5 Red Flags yang Diam-diam Menggugurkan Kandidat</span>
            </div>
            <ul className="space-y-2 text-xs sm:text-sm text-[var(--ink)]/90">
              <li>
                <strong>1. Menjelek-jelekkan kantor/bos lama:</strong> Selalu bingkai perpindahan kerja secara positif (mencari tantangan skala lebih besar / dampak lebih nyata).
              </li>
              <li>
                <strong>2. Defensif saat solusi ditantang:</strong> Interviewer sengaja menguji apakah kamu bisa diajak diskusi. Jawab dengan terbuka: &ldquo;Poin bagus, kalau begitu trade-off-nya...&rdquo;
              </li>
              <li>
                <strong>3. Menjawab &ldquo;Saya tidak tahu&rdquo; lalu berhenti total:</strong> Jujur boleh, tapi langsung lanjutkan dengan cara kamu menalar atau mencari tahu jawabannya.
              </li>
              <li>
                <strong>4. Selalu memakai &ldquo;kami&rdquo; tanpa pernah menyebut &ldquo;saya&rdquo;:</strong> Interviewer butuh tahu kontribusi individualmu secara konkret.
              </li>
              <li>
                <strong>5. Tidak menyiapkan pertanyaan balik di akhir sesi:</strong> Terkesan tidak antusias atau belum meriset peran/perusahaan.
              </li>
            </ul>
          </section>

          {/* Smart Questions to Ask Interviewer */}
          <section className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2">
              <HelpCircle className="w-4 h-4 text-[var(--accent)]" />
              <h2 className="font-editorial text-xl text-[var(--ink)]">
                Pertanyaan Cerdas untuk Ditanyakan Balik ke Interviewer
              </h2>
            </div>

            <div className="grid md:grid-cols-3 gap-3">
              {SMART_QUESTIONS.map((group) => (
                <div
                  key={group.target}
                  className="rounded-xl bg-[var(--paper)] border border-[var(--hairline)] p-4 space-y-2"
                >
                  <p className="font-mono text-[10px] uppercase tracking-wider font-semibold text-[var(--accent)]">
                    {group.target}
                  </p>
                  <ul className="space-y-1.5 text-xs text-[var(--ink)]/90 leading-relaxed">
                    {group.questions.map((q, idx) => (
                      <li key={idx}>• {q}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
