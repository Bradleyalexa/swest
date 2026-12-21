"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  Check,
  CheckSquare,
  Layers,
  Mic,
  ShieldAlert,
  Square,
  Users,
} from "lucide-react";

type TabId = "ai-interview" | "system-design" | "fde-client" | "behavioral";

const TABS: { id: TabId; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "ai-interview", label: "AI Interview (micro1)", icon: Mic },
  { id: "system-design", label: "System Design", icon: Layers },
  { id: "fde-client", label: "FDE & Client", icon: Users },
  { id: "behavioral", label: "STAR & Anti-Panik", icon: ShieldAlert },
];

const SD_STEPS = [
  {
    id: "req",
    time: "00–05m",
    title: "1. Requirements (Functional & Non-Functional)",
    points: [
      "Tanyakan 3–4 fitur inti (Functional) dan batasi scope agar tidak melebar.",
      "Tentukan Non-Functional: Consistency vs Availability, target latency (P99), read-heavy vs write-heavy, skala DAU/QPS.",
      "Tulis asumsi dengan suara lantang — jangan diam menebak sendiri.",
    ],
  },
  {
    id: "api",
    time: "05–10m",
    title: "2. Core Entities & API Contract",
    points: [
      "Sebutkan 3–5 entitas data utama (mis. User, Order, Event, Ledger).",
      "Definisikan endpoint utama (REST/gRPC/SSE) beserta input/output pentingnya.",
      "Jangan lupa autentikasi & idempotency key untuk endpoint write kritikal.",
    ],
  },
  {
    id: "hld",
    time: "10–20m",
    title: "3. High-Level Design (Happy Path Dulu!)",
    points: [
      "Gambar/jelaskan alur paling sederhana yang bekerja end-to-end dari Client → API → DB.",
      "Hindari langsung menaruh Kafka, Redis, Sharding sebelum ada alasan/bottleneck nyata.",
      "Pastikan setiap Functional Requirement terjawab sebelum masuk optimasi.",
    ],
  },
  {
    id: "deep",
    time: "20–40m",
    title: "4. Deep Dives, Bottlenecks & Trade-offs",
    points: [
      "Identifikasi bottleneck: read scaling (cache/replica), write scaling (queue/sharding), hot key, race condition, atau failure mode.",
      "Selalu jelaskan trade-off ('Pakai Redis mempercepat read tapi kita harus urus cache invalidation...').",
      "Tambahkan observability (logs/metrics/traces) & rollout safety jika relevan.",
    ],
  },
];

const RECOVERY_SCRIPTS = [
  {
    situation: "Tiba-tiba blank / butuh 5 detik berpikir",
    english:
      "\"That's a great edge case. Let me take a few seconds to structure my thoughts so I can walk through it clearly.\"",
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
      "\"I haven't used Tool X in production yet, but based on my experience with Tool Y which solves a similar problem, here is how I would approach it...\"",
    indo:
      "\"Saya belum pernah pakai Tool X langsung di produksi, tapi dari pengalaman saya di Tool Y yang konsepnya serupa, pendekatannya seperti ini...\"",
  },
  {
    situation: "Pertanyaan terasa terlalu luas / ambigu (khas FDE)",
    english:
      "\"Before jumping into a technical design, I'd like to clarify two things: who is the daily end-user, and what does success look like in the first 30 days?\"",
    indo:
      "\"Sebelum masuk desain teknis, saya ingin klarifikasi dua hal dulu: siapa end-user hariannya dan target sukses 30 hari pertama seperti apa?\"",
  },
];

export default function InterviewPlaybookPage() {
  const [activeTab, setActiveTab] = useState<TabId>("ai-interview");
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({});

  const toggleStep = (id: string) => {
    setCheckedSteps((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-6">
      {/* Editorial Header */}
      <div className="space-y-2 pb-5 border-b border-[var(--hairline)]">
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--accent)] font-semibold">
          Interview Playbook • micro1 AI • Hello Interview • FDE
        </p>
        <h1 className="font-editorial text-3xl sm:text-4xl text-[var(--ink)]">
          Tips &amp; Framework Interview
        </h1>
        <p className="text-sm text-[var(--ink-muted)] max-w-2xl leading-relaxed">
          Panduan praktis menjawab interview AI (seperti micro1 Zara), System Design ala Hello Interview, skenario Forward Deployed Engineer, hingga kalimat penyelamat saat tiba-tiba blank.
        </p>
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

      {/* TAB 1: AI INTERVIEW (MICRO1 / ZARA) */}
      {activeTab === "ai-interview" && (
        <div className="space-y-5">
          {/* 3-Step Cadence */}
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
                  Ceritakan kontribusi spesifik kamu (bukan cuma &ldquo;tim kami&rdquo;), tool nyata, dan hasil terukur (mis. latency turun 70%).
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

          {/* Pre-flight Checklist */}
          <section className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-5 sm:p-6 space-y-3">
            <h3 className="font-semibold text-sm text-[var(--ink)]">
              Checklist Teknis Sebelum Mulai AI Interview
            </h3>
            <ul className="space-y-2 text-xs sm:text-sm text-[var(--ink)]/90">
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#1f6e4a] dark:text-[#34a874] shrink-0 mt-0.5" />
                <span>Coba fitur <strong>Mock Interview</strong> bawaan micro1 dulu agar terbiasa dengan jeda suara &amp; ritme AI.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#1f6e4a] dark:text-[#34a874] shrink-0 mt-0.5" />
                <span>Gunakan mikrofon jelas di ruangan tenang; jika Chrome terasa freeze/stuck di UI micro1, siapkan Firefox sebagai cadangan.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="w-4 h-4 text-[#1f6e4a] dark:text-[#34a874] shrink-0 mt-0.5" />
                <span>Jaga durasi tiap jawaban 60–120 detik — terlalu panjang membuat fokus kabur, terlalu singkat (1 kalimat) kehilangan poin reasoning.</span>
              </li>
            </ul>
          </section>
        </div>
      )}

      {/* TAB 2: SYSTEM DESIGN (HELLO INTERVIEW DELIVERY FRAMEWORK) */}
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

          {/* Back-of-the-Envelope Cheat Sheet */}
          <section className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-5 sm:p-6 space-y-3">
            <h3 className="font-semibold text-sm text-[var(--ink)]">
              Angka Cepat Back-of-the-Envelope (Wajib Hafal)
            </h3>
            <div className="grid sm:grid-cols-2 gap-2.5 font-mono text-xs">
              <div className="rounded-lg bg-[var(--paper)] border border-[var(--hairline)] p-3">
                <span className="text-[var(--ink-muted)] block text-[10px]">TIME / QPS</span>
                <span className="text-[var(--ink)]">1 hari ≈ 86.400s ≈ 10^5 detik</span>
                <span className="text-[var(--ink-muted)] block mt-0.5">1 juta req/hari ≈ 12 QPS (Peak 3–5×)</span>
              </div>
              <div className="rounded-lg bg-[var(--paper)] border border-[var(--hairline)] p-3">
                <span className="text-[var(--ink-muted)] block text-[10px]">STORAGE</span>
                <span className="text-[var(--ink)]">1 KB × 1 juta = 1 GB</span>
                <span className="text-[var(--ink-muted)] block mt-0.5">1 MB × 1 juta = 1 TB</span>
              </div>
              <div className="rounded-lg bg-[var(--paper)] border border-[var(--hairline)] p-3">
                <span className="text-[var(--ink-muted)] block text-[10px]">LATENCY REFERENCE</span>
                <span className="text-[var(--ink)]">RAM: ~100ns • Redis: ~1ms</span>
                <span className="text-[var(--ink-muted)] block mt-0.5">DB Indexed: ~5–20ms • Cross-region: ~100ms</span>
              </div>
              <div className="rounded-lg bg-[var(--paper)] border border-[var(--hairline)] p-3">
                <span className="text-[var(--ink-muted)] block text-[10px]">DATABASE CAPACITY</span>
                <span className="text-[var(--ink)]">1 Postgres Primary: ~5k–20k simple QPS</span>
                <span className="text-[var(--ink-muted)] block mt-0.5">1 Redis Node: ~100k+ ops/sec</span>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* TAB 3: FDE & CLIENT SCENARIOS */}
      {activeTab === "fde-client" && (
        <div className="space-y-5">
          {/* 4-Layer FDE Decomposition */}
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

          {/* 3-Step De-escalation & Pushback */}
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
                href="/cards?cluster=fde-sdlc-ai"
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

      {/* TAB 4: BEHAVIORAL (STAR) & ANTI-PANIC RECOVERY */}
      {activeTab === "behavioral" && (
        <div className="space-y-5">
          {/* 5-Story Matrix */}
          <section className="rounded-2xl border border-[var(--hairline)] bg-[var(--surface)] p-5 sm:p-6 space-y-4">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--accent)] font-semibold">
                Behavioral Storybank (STAR)
              </span>
              <h2 className="font-editorial text-xl sm:text-2xl text-[var(--ink)] mt-0.5">
                Siapkan 5 Cerita Inti — Cukup untuk 90% Pertanyaan
              </h2>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {[
                {
                  tag: "Story 01",
                  title: "Production Outage / Debugging",
                  tip: "Ceritakan insiden nyata, cara isolasi pakai log/trace, mitigasi cepat, dan postmortem.",
                },
                {
                  tag: "Story 02",
                  title: "Conflict / Pushback Stakeholder",
                  tip: "Saat berbeda pendapat soal scope/arsitektur dan cara mencapai kompromi berbasis data.",
                },
                {
                  tag: "Story 03",
                  title: "Ambiguity / Zero Documentation",
                  tip: "Masuk codebase/masalah samar, melakukan discovery, dan merilis MVP terukur.",
                },
                {
                  tag: "Story 04",
                  title: "Hardest Technical Trade-off",
                  tip: "Proyek paling kompleks (optimasi query/CSV streaming/scaling) & alasan memilih arsitektur itu.",
                },
                {
                  tag: "Story 05",
                  title: "Mistake & Ownership",
                  tip: "Kesalahan yang pernah dibuat, tanggung jawab penuh tanpa menyalahkan orang lain, dan guardrail yang dibangun.",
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
        </div>
      )}
    </div>
  );
}
