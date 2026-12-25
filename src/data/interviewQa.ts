export type QaCategoryId =
  | "opening"
  | "product"
  | "technical"
  | "communication"
  | "growth";

export type StoryTag = "Veriflo" | "RIS" | "DearNote" | "Freelance" | "General";

export interface InterviewQaItem {
  id: number;
  category: QaCategoryId;
  source: "original" | "enriched";
  title: string;
  questionEn: string;
  intentId: string;
  signals: string[];
  storyTags: StoryTag[];
  outline: string[];
  sampleAnswerEn: string;
  keyTakeaway: string;
  followUps: {
    question: string;
    tip: string;
  }[];
  watchOut: string;
}

export interface QaCategory {
  id: QaCategoryId;
  label: string;
  shortLabel: string;
  description: string;
}

export const QA_CATEGORIES: QaCategory[] = [
  {
    id: "opening",
    label: "Opening & Core Profile",
    shortLabel: "Opening",
    description: "Perkenalan, AI-powered solutions, tools workflow, dan proyek inisiatif pribadi.",
  },
  {
    id: "product",
    label: "Product, MVP & Execution",
    shortLabel: "Product & MVP",
    description: "Validasi ide cepat, mengubah masalah bisnis ambigu jadi MVP, iterasi, dan trade-offs.",
  },
  {
    id: "technical",
    label: "Technical, AI & Debugging",
    shortLabel: "Technical & AI",
    description: "Evaluasi output LLM, verifikasi kode AI, arsitektur async, dan debugging root cause.",
  },
  {
    id: "communication",
    label: "Communication & Stakeholders",
    shortLabel: "Communication",
    description: "Komunikasi bahasa Inggris, menjelaskan sistem AI ke non-teknis, klien, dan kolaborasi.",
  },
  {
    id: "growth",
    label: "Growth, Reflection & Closing",
    shortLabel: "Growth & Closing",
    description: "Belajar dari kesalahan, kekuatan & area berkembang, motivasi role, serta penutup.",
  },
];

export interface StoryAnchor {
  id: StoryTag;
  name: string;
  role: string;
  summary: string;
  highlights: string[];
  bestFor: string[];
  caution: string;
}

export const STORY_ANCHORS: StoryAnchor[] = [
  {
    id: "Veriflo",
    name: "Veriflo — AI Document Processing",
    role: "Backend & AI Pipeline Contributor (Moladin SaaS)",
    summary:
      "Produk SaaS di Moladin dengan fokus legal document OCR dan AI-powered document extraction untuk mengubah dokumen tidak terstruktur menjadi data terstruktur.",
    highlights: [
      "Asynchronous backend workflow menggunakan Python, FastAPI, RabbitMQ, dan PostgreSQL.",
      "Integrasi OCR + LLM-based extraction agar hasilnya andal dipakai oleh sistem hilir.",
      "Kepemilikan teknis pada beberapa modul backend dan integrasi pipeline, bukan sekadar eksperimen model.",
    ],
    bestFor: [
      "AI-powered solution yang pernah dibangun",
      "Ownership teknis & integrasi API/LLM",
      "Arsitektur asynchronous queue (RabbitMQ)",
    ],
    caution:
      "Karena proyek tim, jelaskan kontribusi pada modul/backend workflow yang kamu kerjakan—jangan mengklaim membangun seluruh Veriflo sendirian.",
  },
  {
    id: "RIS",
    name: "RIS — Risk Intelligence System",
    role: "Document Workflow Engineer (Moladin)",
    summary:
      "Sistem verifikasi dokumen legal & bisnis (PEP, NIB, akta perusahaan, PBB, sertifikat tanah) menggunakan pipeline OCR + LLM dengan pengujian dokumen nyata bersama product team.",
    highlights: [
      "Rollout bertahap: PEP dan NIB sudah mencapai production, jenis dokumen lain masih dalam pengembangan.",
      "Menyesuaikan pipeline per tipe dokumen karena format beragam dan sebagian dokumen kurang ideal/tidak lengkap.",
      "Khusus PEP, validasi mencakup kebenaran field extraction sekaligus validitas sumber.",
    ],
    bestFor: [
      "Vague business problem → MVP & success criteria",
      "Shipping early, menerima feedback & iterasi cepat",
      "Menjelaskan sistem AI ke non-teknis & technical trade-offs",
    ],
    caution:
      "Jangan mengarang angka persentase akurasi atau metrik bisnis jika tidak ada data terverifikasi; fokus pada kriteria konsistensi terhadap dokumen asli.",
  },
  {
    id: "DearNote",
    name: "DearNote — Personal Digital Product",
    role: "Independent Builder / Initiator",
    summary:
      "Produk digital pribadi untuk menyimpan catatan dan kenangan berbentuk foto serta pesan suara, dibangun atas inisiatif sendiri.",
    highlights: [
      "Menunjukkan inisiatif membangun produk end-to-end dari ide sendiri.",
      "Cocok untuk menunjukkan selera produk, kepekaan UX, dan semangat building.",
    ],
    bestFor: [
      "Side project yang dibanggakan",
      "Produk yang diinisiasi sendiri secara independen",
      "Cara memulai ide baru dari nol",
    ],
    caution:
      "Jaga tetap jujur pada ruang lingkup yang benar-benar sudah dibangun—jangan mengarang cerita user feedback skala besar yang belum terjadi.",
  },
  {
    id: "Freelance",
    name: "Freelance Websites & SEO",
    role: "Developer & Direct Client Partner",
    summary:
      "Mengerjakan proyek website dan SEO langsung bersama klien non-teknis dari tahap requirement gathering hingga delivery.",
    highlights: [
      "Komunikasi langsung dengan klien untuk memahami tujuan bisnis.",
      "Menerjemahkan kebutuhan non-teknis menjadi implementasi teknis yang realistis.",
      "Memberikan update progres berkala dan mengelola ekspektasi.",
    ],
    bestFor: [
      "Komunikasi dengan stakeholder di luar engineering",
      "Menangani requirement klien yang masih umum",
      "Ownership dan delivery mandiri",
    ],
    caution:
      "Jangan membesar-besarkan menjadi pengalaman level C-suite/executive; posisikan jujur sebagai pengalaman langsung menghadapi klien & bisnis.",
  },
];

export const INTERVIEW_QA_ITEMS: InterviewQaItem[] = [
  // =========================================================================
  // 1. OPENING & CORE PROFILE
  // =========================================================================
  {
    id: 1,
    category: "opening",
    source: "enriched",
    title: "Perkenalan diri (Tell me about yourself)",
    questionEn:
      "Could you start by telling me a bit about yourself and what you've been working on recently?",
    intentId:
      "Interviewer ingin gambaran cepat 60–90 detik tentang siapa kamu, pengalaman terkuatmu saat ini, dan kenapa profilmu nyambung dengan role yang dilamar.",
    signals: [
      "Mampu merangkum perjalanan karier secara runtut (Present → Past → Future).",
      "Punya pengalaman nyata membangun sistem, bukan hanya teori.",
      "Antusiasme yang tulus pada role dan problem space yang relevan.",
    ],
    storyTags: ["Veriflo", "RIS", "Freelance"],
    outline: [
      "Present: Software engineering intern di Moladin, fokus pada backend & AI-powered document processing.",
      "Proof: Sebutkan Veriflo & RIS (Python, FastAPI, RabbitMQ, PostgreSQL, OCR + LLM).",
      "Breadth: Pernah mengerjakan freelance web/SEO dan side project sendiri (DearNote).",
      "Future: Mencari role di mana bisa membangun produk nyata dengan AI sekaligus memperdalam fundamental software engineering.",
    ],
    sampleAnswerEn: `Sure! I'm Alexander, currently working as a software engineering intern at Moladin, where I focus mainly on backend development and AI-powered document processing workflows.

Recently, I've been contributing to products like Veriflo and our Risk Intelligence System, building asynchronous pipelines with Python, FastAPI, RabbitMQ, and PostgreSQL, and integrating OCR and LLMs to turn unstructured legal and business documents into structured data.

Outside of my internship, I've also done freelance website and SEO work directly with clients, and I enjoy building personal projects like DearNote to explore product ideas hands-on.

Right now, I'm excited about roles where I can combine practical AI tools with solid software engineering fundamentals to ship useful products quickly and reliably.`,
    keyTakeaway:
      "Target durasi 60–90 detik. Pakai pola Present → Proof → Breadth → Why this role.",
    followUps: [
      {
        question: "Which part of your work at Moladin did you enjoy the most?",
        tip: "Soroti momen saat pipeline AI benar-benar diuji dengan dokumen nyata bersama product team dan akhirnya tembus production (PEP/NIB).",
      },
      {
        question: "Why are you looking for this role right now?",
        tip: "Fokus pada keinginan belajar lebih cepat, punya ownership produk nyata, dan menggabungkan AI workflow dengan engineering yang rapi.",
      },
    ],
    watchOut:
      "Jangan menceritakan riwayat hidup dari SMA/kuliah secara kronologis panjang. Langsung mulai dari apa yang kamu kerjakan sekarang.",
  },
  {
    id: 2,
    category: "opening",
    source: "original",
    title: "AI-powered solution yang pernah dibangun & dimiliki",
    questionEn:
      "To start, could you tell me about one AI-powered solution you independently built and shipped, and what part you personally owned from idea to launch?",
    intentId:
      "Interviewer membedakan apakah kamu pernah membangun produk yang AI-nya adalah fitur/workflow inti (AI-powered solution), bukan sekadar memakai AI untuk membantu menulis kode (AI-assisted coding).",
    signals: [
      "AI terintegrasi ke dalam alur produksi nyata (OCR + LLM extraction).",
      "Jelas memisahkan kontribusi pribadi vs pekerjaan tim.",
      "Memahami pipeline backend end-to-end, bukan hanya prompt eksperimental.",
    ],
    storyTags: ["Veriflo"],
    outline: [
      "Context: Veriflo (produk SaaS di Moladin) — legal document OCR & extraction.",
      "Tech stack: Asynchronous processing dengan Python, FastAPI, RabbitMQ, PostgreSQL.",
      "Personal ownership: Implementasi modul backend, koneksi OCR + LLM, menjaga alur data terstruktur andal.",
      "Status: Sedang dalam proses rilis, berkontribusi pada beberapa modul penting.",
    ],
    sampleAnswerEn: `One example would be my work on Veriflo, a SaaS product at Moladin, where I contributed to building AI-powered document processing workflows, particularly for legal document OCR and information extraction.

My involvement covered several parts of the backend pipeline, including developing asynchronous processing workflows using Python, FastAPI, RabbitMQ, and PostgreSQL, as well as integrating OCR and LLM-based extraction to turn unstructured documents into structured data.

I personally worked on implementing and connecting these components, handling the processing flow, and making sure the extracted information could be passed through the system reliably.

The product is currently going through its release process, and I have been involved in developing several modules as part of that journey.

What I particularly owned was the backend implementation and AI integration, turning the document-processing requirements into working services rather than just experimenting with AI models.`,
    keyTakeaway:
      "Tekankan bahwa kamu mengubah kebutuhan ekstraksi dokumen menjadi backend service yang berjalan andal, bukan sekadar demo prompt.",
    followUps: [
      {
        question: "What was the hardest part of integrating OCR and LLMs into the backend?",
        tip: "Bahas inkonsistensi format dokumen nyata, output LLM yang perlu divalidasi strukturnya, dan pemrosesan async agar API tidak timeout.",
      },
      {
        question: "What did you build completely on your own vs with teammates?",
        tip: "Tetap jujur: kamu mengerjakan modul backend pipeline & integrasi AI spesifik, sementara bagian lain (produk/frontend/infra lain) dikerjakan bersama tim.",
      },
    ],
    watchOut:
      "Jangan mengklaim membangun seluruh Veriflo sendirian. Gunakan frasa 'I contributed to...' dan 'What I personally owned was...'.",
  },
  {
    id: 3,
    category: "opening",
    source: "original",
    title: "Kenyamanan dengan no-code tools, APIs, prompts, dan code",
    questionEn:
      "Thanks for sharing that. Could you tell me how comfortable you are using no-code tools alongside APIs, prompts, and code when building AI-powered solutions?",
    intentId:
      "Mengukur fleksibilitasmu memilih alat yang tepat (no-code seperti n8n/Zapier, APIs, prompt engineering, dan custom code) tanpa over-engineering maupun terlalu bergantung pada AI.",
    signals: [
      "Tahu bedanya no-code tools vs AI coding tools (Claude Code, Antigravity).",
      "Nyaman menggabungkan API, prompt, dan code dalam workflow cepat.",
      "Sadar bahwa reliabilitas sistem tetap butuh fundamental software engineering.",
    ],
    storyTags: ["General", "Veriflo"],
    outline: [
      "Workflow harian: Memakai AI coding tools (Claude Code, Google Antigravity) bersama API, prompt, dan custom code.",
      "Pragmatism: Pakai tool yang paling cepat dan tepat untuk masalahnya, lalu turun ke code saat butuh kontrol lebih.",
      "Engineering maturity: AI mempercepat, tapi fundamental SWE dan system design tetap wajib untuk sistem yang andal.",
    ],
    sampleAnswerEn: `I'm comfortable using AI coding tools such as Claude Code and Google Antigravity when developing AI-powered solutions.

Over time, I've developed my own workflows for AI-assisted programming, combining AI tools with APIs, prompts, and code to speed up development and solve problems more efficiently.

However, I also understand that building a good and reliable system requires more than just knowing how to use AI tools. It requires a solid understanding of software engineering principles, system design, and the underlying technologies.

That's something I'm continuously working on. I always try to strengthen my technical fundamentals so I can make better engineering decisions rather than simply relying on AI-generated code.`,
    keyTakeaway:
      "Tunjukkan keseimbangan: cepat dengan AI & APIs, tapi tetap disiplin secara engineering.",
    followUps: [
      {
        question: "Have you used workflow automation tools like n8n, Zapier, or Make?",
        tip: "Jawab jujur sesuai pengalamanmu. Kalau belum intensif di produksi, jelaskan kamu paham konsep webhook/API orchestration dan bisa mempelajarinya sangat cepat karena terbiasa menulis integrasi API langsung di code.",
      },
      {
        question: "When would you choose custom code over a no-code tool?",
        tip: "Saat butuh custom error handling, validasi data ketat, version control, performa/concurrency tinggi, atau integrasi database internal.",
      },
    ],
    watchOut:
      "Jangan menyebut Claude Code atau Antigravity sebagai 'no-code tools'—sebut dengan tepat sebagai 'AI coding tools' atau 'AI-assisted development tools'.",
  },
  {
    id: 4,
    category: "opening",
    source: "enriched",
    title: "Side project yang diinisiasi sendiri dari nol",
    questionEn:
      "Have you built any side project or product independently from scratch that you're proud of?",
    intentId:
      "Interviewer ingin melihat rasa ingin tahu, inisiatif (bias to action), dan kemampuanmu membangun sesuatu dari ide kosong tanpa disuruh atasan.",
    signals: [
      "Punya insting builder dan kepemilikan penuh atas produk kecil.",
      "Mampu menjelaskan alasan di balik ide dan keputusan produk secara sederhana.",
      "Jujur tentang tahap produk saat ini tanpa melebih-lebihkan traction.",
    ],
    storyTags: ["DearNote"],
    outline: [
      "What it is: DearNote — produk digital untuk membuat catatan/kenangan dengan foto dan pesan suara.",
      "Why: Ingin membuat pengalaman menyimpan momen yang lebih personal dibanding catatan teks biasa.",
      "What you practiced: Membangun alur produk end-to-end, memikirkan UX, dan memanfaatkan AI coding tools untuk iterasi cepat.",
    ],
    sampleAnswerEn: `Yes, one personal project I initiated myself is DearNote, a digital product for creating notes and memories that combine photos and voice messages.

I wanted to explore building something more personal and experience-focused from scratch, rather than only working on backend systems.

Building it gave me the chance to make end-to-end decisions on my own—from shaping the user flow and features to implementing and iterating on the product quickly with AI-assisted development tools.

It's still a personal project rather than a large-scale product, but it taught me a lot about thinking from the user's perspective and keeping the first version simple and focused.`,
    keyTakeaway:
      "DearNote paling pas dipakai untuk pertanyaan tentang inisiatif mandiri dan selera produk.",
    followUps: [
      {
        question: "What would you build next if you wanted to grow DearNote?",
        tip: "Jawab dengan pendekatan validasi: bagikan ke beberapa pengguna nyata dulu, lihat bagian mana yang paling dipakai atau membingungkan, baru tentukan fitur berikutnya.",
      },
    ],
    watchOut:
      "Jangan mengarang jumlah pengguna aktif atau cerita feedback besar untuk DearNote jika belum pernah terjadi.",
  },

  // =========================================================================
  // 2. PRODUCT, MVP & EXECUTION
  // =========================================================================
  {
    id: 5,
    category: "product",
    source: "original",
    title: "Cara menguji ide baru dalam beberapa hari pertama",
    questionEn:
      "Got it. When you're exploring a new idea, how do you usually test it quickly and decide whether it's worth continuing within the first few days?",
    intentId:
      "Menguji kemampuan rapid prototyping, prioritisasi fitur inti, dan kedewasaan untuk pivot atau berhenti saat ide tidak terbukti bermanfaat.",
    signals: [
      "Mulai dari masalah & target pengguna, bukan dari teknologi.",
      "Bisa memangkas scope jadi MVP paling kecil.",
      "Punya kriteria jelas: feasible, valuable, dan ada minat nyata.",
    ],
    storyTags: ["General", "DearNote"],
    outline: [
      "Problem & user: Identifikasi inti masalah dan siapa yang terbantu.",
      "Build small: Pecah ke fitur paling esensial, bikin prototype cepat.",
      "Validate: Uji sendiri use case utama lalu minta feedback calon user.",
      "Decide: Cek 3 hal (feasibility, real value, user interest) → iterate atau pivot.",
    ],
    sampleAnswerEn: `When exploring a new idea, I usually start by identifying the core problem I'm trying to solve and who would benefit from the solution.

I try not to overthink or build everything upfront. Instead, I break the idea down into its most essential features and build a small prototype or MVP as quickly as possible, often using AI-assisted development tools to speed up the process.

Once I have something functional, I test the main use case myself and, whenever possible, get feedback from potential users to see whether it actually solves their problem.

Within the first few days, I mainly evaluate three things: whether the solution is technically feasible, whether it provides real value to users, and whether there's enough interest to justify further development.

If the feedback is positive, I iterate and expand the product. If not, I'm willing to adjust the approach or move on rather than spending too much time building something nobody needs.`,
    keyTakeaway:
      "Ingat alur 5 langkah: Problem first → Build small → Test → Get feedback → Iterate or pivot.",
    followUps: [
      {
        question: "How do you decide what to cut from the first prototype?",
        tip: "Potong semua yang tidak menguji hipotesis utama (misalnya auth kompleks, dashboard admin, atau edge-case styling) dan fokus pada 1 happy path inti.",
      },
    ],
    watchOut:
      "Hindari terdengar seperti orang yang langsung membangun arsitektur besar sebelum tahu apakah masalahnya nyata.",
  },
  {
    id: 6,
    category: "product",
    source: "original",
    title: "Mengubah business problem yang ambigu menjadi MVP",
    questionEn:
      "Thanks, that makes sense. Could you share an example of a vague or open-ended business problem you turned into an MVP, and how you decided what success looked like for the first version?",
    intentId:
      "Melihat bagaimana kamu memecah masalah bisnis yang luas menjadi langkah bertahap dan mendefinisikan kriteria sukses yang realistis.",
    signals: [
      "Pendekatan inkremental (satu per satu tipe dokumen, tidak sekaligus).",
      "Kriteria sukses berbasis keandalan di data nyata, bukan sekadar demo.",
      "Konteks bisnis nyata (RIS di Moladin).",
    ],
    storyTags: ["RIS"],
    outline: [
      "Business problem: Verifikasi dokumen legal & bisnis di RIS (PEP, NIB, akta, PBB, sertifikat tanah) dengan format sangat beragam.",
      "Incremental approach: Fokus membuat tipe dokumen tertentu berjalan baik dulu sebelum meluas.",
      "Success criteria: Field penting terekstrak benar, konsisten dengan dokumen asli, andal untuk alur verifikasi nyata.",
      "Outcome: PEP dan NIB sudah masuk production; dokumen lain terus dikembangkan.",
    ],
    sampleAnswerEn: `One example that comes to mind is my work on the Risk Intelligence System (RIS) at Moladin.

The idea was to help streamline the process of verifying legal and business documents, which can be quite challenging because each document type has a different format and structure.

I worked on developing the document processing workflows for several document types, including PEP, NIB, company deeds, PBB, and land certificates. We used OCR and LLMs to extract information from these documents and turn it into structured data that could be used by the system.

Rather than trying to build everything at once, we approached it incrementally, focusing on getting individual document types working properly first.

For the initial version, I considered two things important: whether the system could extract the required information correctly and whether the results were consistent with the actual documents.

We tested this using real document samples and evaluated the extraction accuracy. PEP and NIB have already reached production, while the other document types are still being developed.

So, for me, the first version was successful when it could reliably handle real documents and support the actual verification workflow, not just work in a demo environment.`,
    keyTakeaway:
      "Versi pertama sukses bukan saat 'jalan di demo', tapi saat konsisten menangani dokumen nyata untuk alur verifikasi bisnis.",
    followUps: [
      {
        question: "Why did PEP and NIB reach production first?",
        tip: "Jelaskan secara jujur bahwa pengembangan dilakukan bertahap berdasarkan kesiapan pipeline, kejelasan format/validasi, dan prioritas tim.",
      },
    ],
    watchOut:
      "Jangan menambahkan angka akurasi palsu (misal '98% accuracy') kalau tidak punya data pengukuran resmi.",
  },
  {
    id: 7,
    category: "product",
    source: "original",
    title: "Shipping early, menerima feedback, dan iterasi cepat",
    questionEn:
      "Could you tell me about a time you shipped something early, got feedback on it, and then iterated quickly based on what you learned?",
    intentId:
      "Melihat apakah kamu terbuka terhadap feedback, mau menguji langsung dengan pengguna/product team, dan cepat memperbaiki sistem berdasarkan temuan data nyata.",
    signals: [
      "Kolaborasi erat dengan product team.",
      "Menemukan masalah nyata dari dokumen produksi (format beragam, data tidak lengkap).",
      "Memahami bahwa evaluasi AI meliputi validitas sumber (khususnya PEP), bukan sekadar output keluar.",
    ],
    storyTags: ["RIS"],
    outline: [
      "Early version: Menguji pipeline OCR & ekstraksi lebih awal bersama product team.",
      "Findings: Dokumen asli bervariasi, ada yang tidak lengkap/kurang rapi; satu pendekatan umum tidak cukup.",
      "Iteration: Menyesuaikan pipeline per tipe dokumen, memperbaiki logic ekstraksi, dan menambah pengecekan validitas sumber untuk PEP.",
      "Learning: Di proyek AI, data dunia nyata selalu memunculkan kasus yang tak terduga saat development.",
    ],
    sampleAnswerEn: `One example would be my work on the OCR and document processing workflows at Moladin.

I worked closely with the product team to review the extraction results, especially whether the fields extracted from documents were accurate and matched the original information.

One thing we learned early on was that documents weren't always as straightforward as we expected. Different document types had different formats, and some documents even had incomplete or flawed information. So, a single processing approach wasn't always enough.

Based on the feedback and testing results, we adjusted the pipelines for different document types and refined the extraction logic to handle those variations better.

For PEP, the validation process was also a bit different. We had to check not only whether the extracted information was correct, but also whether the results came from valid and reliable sources.

This involved a continuous cycle of testing with actual documents, reviewing the results with the product team, identifying issues, and making improvements.

It taught me that shipping an initial version early is important, especially when working with AI, because real-world data often reveals problems that you wouldn't necessarily anticipate during development.`,
    keyTakeaway:
      "Real-world data selalu lebih 'kotor' dari data contoh—shipping early membantu menemukan edge case jauh lebih cepat.",
    followUps: [
      {
        question: "How did you track whether an iteration actually improved results without breaking earlier cases?",
        tip: "Sebutkan pengujian ulang dengan kumpulan sampel dokumen nyata dan membandingkan hasil ekstraksi secara langsung dengan dokumen aslinya.",
      },
    ],
    watchOut:
      "Pastikan kamu menyebut *apa yang berubah* setelah menerima feedback, bukan hanya bilang 'kami memperbaiki bug-nya'.",
  },
  {
    id: 8,
    category: "product",
    source: "original",
    title: "Menjelaskan opsi solusi, trade-off, risiko, dan timeline",
    questionEn:
      "Thanks, that's helpful. Could you share a time when you had to present different options or trade-offs on a project, and how you explained the risks, limitations, or timeline to the people involved?",
    intentId:
      "Mengukur kematangan engineering: tidak ada solusi sempurna, yang penting mampu membandingkan opsi (kecepatan vs akurasi/reliabilitas) dan mengomunikasikan konsekuensinya secara transparan.",
    signals: [
      "Mampu merumuskan 2 opsi secara objektif.",
      "Mengaitkan keputusan teknis dengan risiko kualitas dan waktu pengerjaan.",
      "Jujur tentang peran dalam diskusi vs keputusan final tim.",
    ],
    storyTags: ["RIS"],
    outline: [
      "Options: (A) Satu pipeline umum untuk semua dokumen vs (B) Processing logic khusus per jenis dokumen.",
      "Trade-off: Opsi A lebih cepat dibangun tapi rawan inkonsistensi; Opsi B lebih akurat & terkontrol tapi butuh waktu dev & testing lebih lama.",
      "Execution: Dikerjakan bertahap per jenis dokumen + komunikasi rutin ke product team soal temuan testing.",
      "Takeaway: Bukan cuma soal cepat jadi, tapi seberapa andal hasilnya di dokumen nyata.",
    ],
    sampleAnswerEn: `One example was when I worked on the document processing pipeline at Moladin.

We were handling different types of legal documents, and I realized that each document had its own format and challenges. At first, we had to consider whether to use one general pipeline for all documents or build different processing logic for each type.

A general pipeline might be faster to develop, but it wouldn't always give us the best results because the documents could be very different. On the other hand, handling each document type separately would give us more control over accuracy, but it would take more time to develop and test.

So, we worked on it step by step, focusing on making each document type work properly before expanding further. I also communicated with the product team about the issues we found during testing, especially when the extracted information didn't match the original document.

For me, the main lesson was that it's not always about building something quickly. We also need to consider how reliable the result will be when the system handles real-world documents.`,
    keyTakeaway:
      "Selalu rangkaikan trade-off dalam dua sumbu yang mudah dipahami bisnis: kecepatan delivery vs reliabilitas/akurasi hasil.",
    followUps: [
      {
        question: "How do you decide when 'good enough' is ready to ship?",
        tip: "Lihat dampak kesalahannya: kalau dokumen legal/risiko, field kritikal harus konsisten dengan dokumen sumber; edge case langka bisa ditangani dengan flag review manual dulu.",
      },
    ],
    watchOut:
      "Jika keputusan prioritas dibuat oleh tim/product, jangan mengklaim kamu sendiri yang menentukan roadmap bisnis.",
  },

  // =========================================================================
  // 3. TECHNICAL, AI & DEBUGGING
  // =========================================================================
  {
    id: 9,
    category: "technical",
    source: "enriched",
    title: "Mencegah halusinasi & mengevaluasi kualitas output LLM",
    questionEn:
      "LLMs can be unpredictable or hallucinate. How do you evaluate and ensure reliability in an AI-powered workflow?",
    intentId:
      "Pertanyaan wajib untuk role AI-powered solutions. Interviewer ingin tahu bahwa kamu memperlakukan LLM sebagai komponen probabilistik yang harus dibungkus validasi deterministik.",
    signals: [
      "Memisahkan proses ekstraksi, validasi skema, dan pengecekan sumber.",
      "Menguji dengan sampel dokumen nyata yang berantakan, bukan hanya prompt happy-path.",
      "Menyadari perlunya fallback atau human review saat confidence/data tidak lengkap.",
    ],
    storyTags: ["RIS", "Veriflo"],
    outline: [
      "Real test set: Selalu uji dengan dokumen nyata, termasuk yang formatnya kurang ideal atau tidak lengkap.",
      "Structured output & validation: Paksa output terstruktur (schema/JSON) dan validasi tipe/field di backend.",
      "Source grounding: Bandingkan hasil ekstraksi berdampingan dengan dokumen sumber (dan cek validitas sumber seperti pada PEP).",
      "Human-in-the-loop: Review rutin bersama product team untuk menangkap pola error lebih awal.",
    ],
    sampleAnswerEn: `In my experience working on document extraction pipelines at Moladin, I learned not to treat an LLM output as automatically trustworthy.

First, we test with real document samples—including messy or incomplete ones—and compare the extracted fields side by side against the original documents. That quickly exposes where a prompt or pipeline breaks.

Second, on the engineering side, I try to keep the workflow structured: defining clear expected fields, validating the extracted output before passing it downstream, and separating document-specific logic when one generic prompt isn't reliable enough.

For cases like PEP, we also had to verify not just whether the extraction looked right, but whether the information came from valid sources.

So for me, reliability in AI workflows comes from combining good prompts with real-world testing, clear validation boundaries, and close review with the product team.`,
    keyTakeaway:
      "LLM itu probabilistik—jadikan andal lewat structured schema, validasi backend, real document testing, dan source checking.",
    followUps: [
      {
        question: "What do you do when a document has missing or unreadable fields?",
        tip: "Lebih baik mengembalikan nilai kosong/null atau menandai butuh review daripada membiarkan LLM menebak (hallucinate).",
      },
    ],
    watchOut:
      "Jangan menjawab 'saya cuma perbaiki prompt-nya sampai benar'. Tunjukkan pemikiran sistem (validation, schema, real test samples).",
  },
  {
    id: 10,
    category: "technical",
    source: "enriched",
    title: "Cara memverifikasi kode AI agar tidak mengirim 'slop'",
    questionEn:
      "Since you use AI coding tools like Claude Code and Antigravity, how do you review and verify AI-generated code so you don't ship subtle bugs or technical debt?",
    intentId:
      "Sangat sering ditanyakan ke kandidat 'Vibe Coder' / AI-assisted SWE. Mereka ingin memastikan kamu memegang kendali atas kode, bukan sekadar copy-paste buta.",
    signals: [
      "Membaca dan memahami diff sebelum commit/merge.",
      "Memverifikasi perilaku nyata (run aplikasi/test/edge cases), bukan cuma 'kode jalan/compile'.",
      "Menjaga kode tetap sederhana dan sesuai arsitektur proyek.",
    ],
    storyTags: ["General", "Veriflo"],
    outline: [
      "Small scope: Beri konteks yang jelas dan pecah perubahan jadi bagian kecil agar mudah diaudit.",
      "Read the diff: Pastikan paham alur logic, error handling, dan tidak ada kode berlebihan yang tidak perlu.",
      "Verify real behavior: Jalankan fitur/endpoint/test dengan input nyata & edge case, jangan percaya klaim AI.",
      "Fundamentals: Gunakan pemahaman SWE untuk mengecek dampak ke database, concurrency, dan maintainability.",
    ],
    sampleAnswerEn: `I treat AI coding tools as a fast collaborator, not something I blindly trust.

First, I keep tasks well-scoped so I can actually review every change the tool makes instead of accepting a huge diff I don't fully understand.

Second, I always read through the generated code to check if it fits our existing architecture, handles edge cases properly, and doesn't introduce unnecessary complexity.

Most importantly, I verify the real behavior—running the code, testing the actual endpoints or workflows with realistic inputs, and checking logs or database states rather than stopping at 'it compiles.'

If something feels overly complicated or fragile, I simplify it. At the end of the day, I'm the one responsible for the code that ships, not the AI tool.`,
    keyTakeaway:
      "Kalimat pamungkas: 'At the end of the day, I'm the one responsible for the code that ships, not the AI tool.'",
    followUps: [
      {
        question: "Give an example of a mistake AI coding tools commonly make that you catch.",
        tip: "Sebut hal konkret seperti over-engineering, lupa edge case data kosong/null, asumsi skema API yang salah, atau mengubah hal di luar scope task.",
      },
    ],
    watchOut:
      "Jangan sampai terdengar anti-AI, tapi juga jangan terdengar pasrah sepenuhnya ke AI. Posisikan dirimu sebagai pilot yang memegang kontrol.",
  },
  {
    id: 11,
    category: "technical",
    source: "enriched",
    title: "Kenapa pakai RabbitMQ / async processing di pipeline dokumen?",
    questionEn:
      "You mentioned using FastAPI, RabbitMQ, and PostgreSQL for document processing. Why did you use an asynchronous queue instead of processing everything synchronously in the API?",
    intentId:
      "Follow-up teknis yang sangat wajar begitu kamu menyebut RabbitMQ & OCR/LLM. Menguji apakah kamu benar-benar paham alasan arsitektur stack yang kamu pakai.",
    signals: [
      "Paham bahwa OCR + LLM lambat dan berisiko membuat HTTP request timeout.",
      "Paham manfaat decoupling, retry handling, dan ketahanan saat beban naik.",
      "Bisa menjelaskan alur end-to-end dengan bahasa sederhana.",
    ],
    storyTags: ["Veriflo"],
    outline: [
      "Latency: OCR dan LLM membutuhkan waktu pemrosesan yang tidak instan (bisa beberapa detik hingga lebih lama).",
      "User & API resilience: Jika synchronous, request bisa timeout dan menahan worker API.",
      "Reliability: Dengan RabbitMQ, API menerima dokumen & enqueue job, worker memproses di background, dan hasilnya disimpan ke PostgreSQL.",
      "Scalability & recovery: Lebih aman untuk retry jika terjadi gangguan sementara pada layanan eksternal/LLM.",
    ],
    sampleAnswerEn: `Document processing with OCR and LLMs can take quite a bit of time depending on the file size and complexity, so doing it synchronously inside an HTTP request would easily lead to timeouts and a poor user experience.

By using RabbitMQ for asynchronous processing, the FastAPI service can accept the request, push the job to a queue, and respond quickly without blocking other incoming requests.

Then background workers pick up the jobs, run the OCR and LLM extraction, and store the structured results in PostgreSQL.

It also makes the system more resilient—if there's a temporary spike in uploads or a transient failure during processing, the queue helps buffer the load and handle retries much more cleanly.`,
    keyTakeaway:
      "3 alasan inti async queue: cegah HTTP timeout, pisahkan beban API vs worker berat, dan lebih tangguh untuk retry/spike.",
    followUps: [
      {
        question: "How does the client know when the processing is finished?",
        tip: "Sebutkan pola umum seperti status tracking di database (pending → processing → completed/failed) yang bisa dicek via polling, webhook, atau SSE.",
      },
      {
        question: "What happens if a job keeps failing?",
        tip: "Sebutkan retry terbatas (backoff) lalu masuk ke Dead-Letter Queue (DLQ) atau status failed dengan log error jelas agar tidak infinite loop.",
      },
    ],
    watchOut:
      "Jangan menjelaskan teori RabbitMQ terlalu akademis (exchange/binding detail) kecuali ditanya—mulai dari alasan praktis bisnis & sistemnya.",
  },
  {
    id: 12,
    category: "technical",
    source: "enriched",
    title: "Cara debugging bug sulit atau hasil AI yang meleset",
    questionEn:
      "Walk me through how you debug a tricky issue when a system or AI pipeline isn't producing the expected output.",
    intentId:
      "Menguji proses berpikir sistematis saat menghadapi bug: apakah kamu menebak-nebak secara acak atau mengisolasi akar masalah tahap demi tahap.",
    signals: [
      "Selalu mulai dari reproduksi kasus dengan input nyata.",
      "Memecah pipeline menjadi tahap-tahap (input → OCR → LLM → parsing → DB) untuk mencari titik gagal pertama.",
      "Memperbaiki akar masalah, bukan menambal gejala.",
    ],
    storyTags: ["RIS", "Veriflo"],
    outline: [
      "Reproduce: Ambil dokumen/input spesifik yang bermasalah agar bug bisa diulang konsisten.",
      "Isolate stage by stage: Cek apakah masalahnya di kualitas file, hasil OCR mentah, prompt/output LLM, atau logic parsing/penyimpanan.",
      "Fix root cause: Perbaiki di tahap yang benar (mis. sesuaikan pipeline dokumen tersebut atau validasi parsing).",
      "Verify: Uji ulang kasus tersebut plus sampel lain untuk memastikan tidak ada regresi.",
    ],
    sampleAnswerEn: `When something goes wrong in a pipeline, I try not to guess or immediately tweak random parts of the code or prompt.

First, I reproduce the issue using the exact input or document sample that failed.

Then I trace the data stage by stage to isolate where the problem actually started. For example, in an OCR and LLM workflow, a wrong output might come from poor OCR text, an unexpected document layout, a prompt ambiguity, or a bug in the backend parsing logic.

Once I find the exact stage that broke, I fix the root cause there rather than adding a quick patch downstream.

After that, I re-run the failing case along with other real samples to make sure the fix actually works and didn't break anything else.`,
    keyTakeaway:
      "Reproduce → Trace stage by stage → Fix root cause → Re-test against real samples.",
    followUps: [
      {
        question: "What if the bug only happens intermittently?",
        tip: "Tambahkan structured logging (input metadata, intermediate OCR text, raw LLM response, error trace) untuk menangkap kondisi saat gagal.",
      },
    ],
    watchOut:
      "Hindari jawaban 'saya paste error-nya ke AI sampai beres'. Jelaskan cara berpikir isolasi root cause milikmu sendiri.",
  },

  // =========================================================================
  // 4. COMMUNICATION & STAKEHOLDERS
  // =========================================================================
  {
    id: 13,
    category: "communication",
    source: "original",
    title: "Kemampuan spoken dan written English sehari-hari",
    questionEn:
      "Thanks for walking through that. Since strong English communication is important for this role, how would you describe your spoken and written English in day-to-day work?",
    intentId:
      "Menilai kesiapanmu bekerja di lingkungan berbahasa Inggris (async chat, dokumentasi, meeting) serta kejujuran dan rasa percaya dirimu.",
    signals: [
      "Jujur dan realistis tanpa merendahkan diri sendiri.",
      "Nyaman dengan written English untuk diskusi teknis & async work.",
      "Mampu menjelaskan ide secara lisan dan aktif mengasahnya.",
    ],
    storyTags: ["General"],
    outline: [
      "Level: Comfortable working level, terus meningkatkan kelancaran speaking.",
      "Context: Di Moladin terbiasa memakai campuran Inggris & Indonesia untuk teknis dan koordinasi.",
      "Strength: Lebih nyaman di written English (dokumentasi, diskusi teknis, async update).",
      "Mindset: Nyaman di lingkungan berbahasa Inggris dan melihatnya sebagai skill yang terus berkembang lewat praktik harian.",
    ],
    sampleAnswerEn: `I'd say my English is at a comfortable working level, although I'm still improving, especially when it comes to speaking.

In my current work at Moladin, I communicate using a mix of English and Indonesian, particularly when discussing technical topics, coordinating with the product team, or working through development tasks.

I'm more comfortable with written English, especially for technical discussions, documentation, and async communication. For spoken English, I'm able to communicate and explain my ideas, although sometimes I may need a little time to organize my thoughts or find the right words.

I'm comfortable working in an English-speaking environment, and I see it as something I can continue improving through daily practice and collaboration.`,
    keyTakeaway:
      "Tenang, jujur, dan profesional. Jangan pernah bilang 'my English is bad'.",
    followUps: [
      {
        question: "How do you handle a fast-paced meeting in English if you miss something?",
        tip: "Konfirmasi ulang dengan sopan ('Just to make sure I understood correctly, we want X by Friday, right?') dan tulis rangkuman singkat setelah meeting.",
      },
    ],
    watchOut:
      "Jangan terlalu apologetic atau meminta maaf berkali-kali soal grammar—kejelasan ide jauh lebih penting daripada aksen sempurna.",
  },
  {
    id: 14,
    category: "communication",
    source: "original",
    title: "Menjelaskan sistem teknis/AI ke orang non-teknis",
    questionEn:
      "Thanks for explaining that. Could you share an example of how you explained a technical system or AI workflow to someone non-technical, and how you made it easy for them to understand?",
    intentId:
      "Menguji empati komunikasi: apakah kamu bisa menerjemahkan cara kerja OCR/LLM menjadi manfaat, alur, dan batasan yang dipahami tim bisnis/produk tanpa jargon.",
    signals: [
      "Fokus pada perspektif audiens (input → output → nilai bisnis).",
      "Menggunakan contoh nyata (dokumen asli vs hasil ekstraksi berdampingan).",
      "Jujur menjelaskan keterbatasan sistem AI.",
    ],
    storyTags: ["RIS"],
    outline: [
      "Audience: Product team di Moladin saat membahas document processing workflow.",
      "Approach: Fokus pada apa yang terjadi dari sisi mereka (dokumen masuk → dibaca → jadi data terstruktur), bukan detail internal model.",
      "Visual proof: Tunjukkan sampel dokumen asli berdampingan dengan hasil ekstraksinya.",
      "Analogi opsional: Seperti asisten digital yang membaca dokumen lalu merapikan info pentingnya ke kolom sistem.",
    ],
    sampleAnswerEn: `One example would be when I worked on the document processing workflow at Moladin.

I worked closely with the product team, and not everyone involved needed to understand the technical details of how OCR or LLMs worked.

So, when explaining the workflow, I usually focused on what happens from their perspective rather than explaining the underlying technology.

For example, I would explain that the system takes a document, reads the information, extracts specific fields, and turns them into structured data that can be reviewed and used by the business.

I also found it helpful to use actual document samples and show the extracted results side by side with the original documents. This made it much easier for the product team to understand where the system worked well and where the extraction needed improvement.

I think the key is to adjust how you explain something depending on your audience. You don't always need to explain how the technology works internally. Sometimes, it's more important to explain what it does, why it matters, and what its limitations are.`,
    keyTakeaway:
      "Gunakan analogi 'digital assistant' + tunjukkan contoh konkret side-by-side agar langsung klik di kepala audiens.",
    followUps: [
      {
        question: "Can you explain how it works in one sentence to a non-technical client?",
        tip: "\"Think of it like a digital assistant that reads a document, identifies the important information, and organizes it into fields that the system can understand.\"",
      },
    ],
    watchOut:
      "Jangan malah menyelipkan istilah seperti token, embeddings, message broker, atau schema parsing saat ditanya contoh penjelasan non-teknis.",
  },
  {
    id: 15,
    category: "communication",
    source: "original",
    title: "Pengalaman bekerja dengan senior stakeholders / klien",
    questionEn:
      "Could you tell me about any experience you've had working directly with senior stakeholders, such as founders, business leads, or executives?",
    intentId:
      "Menilai apakah kamu bisa berinteraksi dengan orang di luar tim engineering—memahami tujuan bisnis, bertanya saat ambigu, dan menyampaikan batasan teknis.",
    signals: [
      "Pengalaman nyata dengan product team (Moladin) dan klien langsung (freelance).",
      "Mampu menerjemahkan kebutuhan bisnis ke solusi teknis.",
      "Jujur bahwa pengalaman dengan level eksekutif masih bertumbuh, tapi dasar komunikasinya sudah terlatih.",
    ],
    storyTags: ["RIS", "Freelance"],
    outline: [
      "Moladin: Kolaborasi dekat dengan product team (requirements, keterbatasan teknis, penyelarasan bisnis).",
      "Freelance: Komunikasi langsung dengan klien website & SEO (goals, solusi teknis, update progres).",
      "Growth mindset: Masih terus berkembang untuk interaksi level eksekutif, tapi nyaman berkomunikasi lintas fungsi.",
    ],
    sampleAnswerEn: `Yes, I've had some experience working directly with people outside my immediate engineering team, particularly through my work at Moladin and my freelance projects.

At Moladin, I work closely with the product team to understand business requirements, discuss technical limitations, and make sure the solutions we're building align with what the business actually needs.

Through my freelance work, I've also communicated directly with clients to understand their goals, translate their requirements into technical solutions, and provide updates on progress.

I'm still growing in terms of working with senior executives and business leaders, but I'm comfortable communicating with different stakeholders, asking questions when requirements aren't clear, and explaining technical decisions in a way that relates to their needs.`,
    keyTakeaway:
      "Product team + freelance clients adalah bukti nyata stakeholder communication—tidak perlu mengarang pengalaman C-level.",
    followUps: [
      {
        question: "How do you handle a client or stakeholder who asks for an unrealistic timeline?",
        tip: "Jelaskan scope apa yang bisa dicapai lebih dulu (MVP) dalam waktu tersebut, serta opsi dan konsekuensinya secara transparan.",
      },
    ],
    watchOut:
      "Jangan mengaku rutin presentasi ke C-level/founder jika belum pernah. Kejujuran + kesiapan belajar jauh lebih dihargai.",
  },
  {
    id: 16,
    category: "communication",
    source: "enriched",
    title: "Menghadapi perbedaan pendapat / push back secara konstruktif",
    questionEn:
      "Tell me about a time you disagreed with a teammate or product requirement, or had to push back on an approach.",
    intentId:
      "Interviewer ingin tahu apakah kamu bisa menyampaikan ketidaksetujuan secara objektif (berbasis data/bukti) tanpa defensif, dan tetap kompak setelah keputusan diambil.",
    signals: [
      "Fokus pada masalah & kualitas hasil, bukan ego pribadi.",
      "Membawa bukti nyata (contoh dokumen / hasil testing) dalam diskusi.",
      "Terbuka terhadap sudut pandang bisnis & mau mencari jalan tengah.",
    ],
    storyTags: ["RIS", "Freelance"],
    outline: [
      "Situation: Saat ada dorongan menyatukan semua tipe dokumen dalam satu alur cepat atau ekspektasi hasil instan.",
      "Approach: Alih-alih menolak mentah-mentah, tunjukkan sampel dokumen nyata tempat pendekatan umum gagal.",
      "Alignment: Sepakati pendekatan bertahap (mulai dari tipe dokumen prioritas dulu) agar tetap bergerak cepat tapi hasil akurat.",
    ],
    sampleAnswerEn: `When I disagree with an approach, I try to keep the discussion focused on concrete evidence rather than personal preference.

For example, while working on document processing workflows at Moladin, it's tempting to assume one general extraction approach can cover every document type quickly. When testing showed that different legal documents had very different structures and flawed inputs, I shared those actual samples with the product team to show where the output broke.

Instead of just saying 'this won't work,' I tried to frame the trade-off clearly: we could move faster with a single pipeline, or take an incremental approach per document type to get reliable results.

That made it much easier to stay aligned because everyone was looking at the same real examples and aiming for the same goal—making sure the system actually worked in production.`,
    keyTakeaway:
      "Aturan emas push-back: bawa bukti konkret, tawarkan opsi alternatif, dan tetap fokus pada tujuan bersama.",
    followUps: [
      {
        question: "What if the team still decides to go with the option you disagreed with?",
        tip: "Jelaskan bahwa selama risikonya sudah dipahami bersama, kamu akan mendukung eksekusinya sebaik mungkin (disagree and commit) dan memantau hasilnya.",
      },
    ],
    watchOut:
      "Jangan menjelek-jelekkan rekan kerja atau product team. Ceritakan sebagai kolaborasi profesional, bukan drama.",
  },

  // =========================================================================
  // 5. GROWTH, REFLECTION & CLOSING
  // =========================================================================
  {
    id: 17,
    category: "growth",
    source: "enriched",
    title: "Kesalahan yang pernah dibuat & pelajaran yang diambil",
    questionEn:
      "Can you tell me about a time something didn't go as planned or a mistake you made on a project, and what you learned from it?",
    intentId:
      "Menguji kerendahan hati (humility), rasa tanggung jawab (ownership), dan kemampuan mengubah kesalahan menjadi kebiasaan kerja yang lebih baik.",
    signals: [
      "Mengakui kesalahan secara langsung tanpa menyalahkan orang lain.",
      "Menunjukkan langkah perbaikan konkret.",
      "Ada perubahan kebiasaan nyata setelahnya.",
    ],
    storyTags: ["RIS", "General"],
    outline: [
      "Context: Di awal membangun workflow dokumen AI, sempat mengira satu pola/asumsi struktur dokumen sudah cukup rapi.",
      "What happened: Saat diuji ke sampel dokumen nyata, muncul variasi format dan data tidak lengkap yang bikin ekstraksi meleset.",
      "Correction: Segera uji dengan sampel dokumen nyata lebih awal bersama product team dan sesuaikan pipeline per tipe dokumen.",
      "New habit: Sekarang selalu validasi asumsi dengan data nyata sedini mungkin sebelum memperluas fitur.",
    ],
    sampleAnswerEn: `Early on when working with document extraction workflows, I underestimated how inconsistent real-world documents could be. I initially assumed the formats would be more predictable than they actually were.

Once we tested against actual samples, we saw documents with different layouts and even incomplete information, which caused some extracted fields not to match what the business needed.

That was a good wake-up call for me. Instead of trying to patch around it blindly, I worked closely with the product team to review real examples side by side, adjusted the processing logic per document type, and treated real-document testing as an essential step from the start.

Since then, I make it a habit to validate my assumptions against real data as early as possible—especially when working with AI systems.`,
    keyTakeaway:
      "Pilih kesalahan nyata yang berdampak edukatif (bukan fatal/ceroboh), akui tanpa alasan, lalu tunjukkan kebiasaan baru yang lahir darinya.",
    followUps: [
      {
        question: "How do you prevent that same mistake in new projects?",
        tip: "Minta sampel data nyata di hari pertama, bangun versi kecil dulu, lalu review output-nya sebelum menggeneralisasi arsitektur.",
      },
    ],
    watchOut:
      "Jangan pakai jawaban klise seperti 'kelemahan saya terlalu perfeksionis'—interviewer langsung tahu itu tidak tulus.",
  },
  {
    id: 18,
    category: "growth",
    source: "enriched",
    title: "Kekuatan utama & area yang sedang ditingkatkan",
    questionEn:
      "What would you say are your biggest strengths, and what's one area you're actively working to improve?",
    intentId:
      "Mengecek kesadaran diri (self-awareness) dan kecocokan dengan kebutuhan tim.",
    signals: [
      "Kekuatan didukung contoh nyata, bukan sekadar daftar sifat.",
      "Area pengembangan itu jujur, relevan, dan ada aksi nyata untuk memperbaikinya.",
    ],
    storyTags: ["Veriflo", "RIS"],
    outline: [
      "Strength: Builder yang praktis—bisa menggabungkan AI tools, backend code, dan kolaborasi produk untuk mengirim solusi nyata.",
      "Improvement area 1: Memperdalam fundamental software engineering & system design agar keputusan teknis makin matang.",
      "Improvement area 2: Meningkatkan kelancaran spoken English lewat praktik sehari-hari.",
    ],
    sampleAnswerEn: `I'd say my main strength is being practical and adaptable when building solutions. I'm comfortable combining backend development, AI tools, and close collaboration with product teams to turn requirements into working services—like I did with the document processing workflows at Moladin.

As for what I'm actively improving, there are two areas. Technically, I'm continuously strengthening my core software engineering and system design fundamentals so that I don't just ship fast with AI tools, but also build systems that are clean and reliable.

And on the communication side, I'm actively practicing my spoken English so I can express technical ideas even more smoothly during live discussions.`,
    keyTakeaway:
      "Pasangkan kekuatan yang langsung berguna hari ini dengan area pengembangan yang menunjukkan ambisi jangka panjang.",
    followUps: [
      {
        question: "How are you currently studying software engineering fundamentals?",
        tip: "Sebutkan praktik belajarmu sehari-hari: mendalami konsep backend/system design, latihan DSA/Python, dan meninjau trade-off nyata di proyek.",
      },
    ],
    watchOut:
      "Jangan menyebutkan kelemahan yang merupakan deal-breaker fatal tanpa rencana perbaikan yang jelas.",
  },
  {
    id: 19,
    category: "growth",
    source: "enriched",
    title: "Kenapa tertarik dengan role ini & pertanyaan balik ke interviewer",
    questionEn:
      "Why are you interested in this role, and do you have any questions for us?",
    intentId:
      "Menilai apakah kamu benar-benar tertarik pada peran ini (bukan sekadar melamar massal) dan seberapa tajam rasa ingin tahumu tentang produk & tim mereka.",
    signals: [
      "Menghubungkan minat & pengalamanmu langsung ke karakter role.",
      "Mengajukan 2–3 pertanyaan balik yang cerdas tentang produk, ekspektasi 30–90 hari, dan cara kerja tim.",
    ],
    storyTags: ["General"],
    outline: [
      "Why this role: Suka membangun produk berguna, mengeksplorasi AI workflow secara praktis, dan belajar cepat di tim yang bergerak nyata.",
      "Ask back #1: Seperti apa gambaran sukses 30–90 hari pertama di role ini?",
      "Ask back #2: Apa tantangan terbesar yang sedang tim hadapi saat membangun/mengirim solusi AI saat ini?",
      "Ask back #3: Bagaimana kolaborasi antara engineer/builder dan stakeholder produk/bisnis di sini?",
    ],
    sampleAnswerEn: `I'm interested in this role because it sits right at the intersection of what I enjoy most: building practical products, using AI tools effectively, and solving real user or business problems rather than just doing theoretical work.

I do have two quick questions for you:
First, what would success look like for someone in this role during the first 30 to 90 days?
Second, what's the biggest challenge the team is currently facing when turning AI prototypes into reliable solutions for users?`,
    keyTakeaway:
      "Selalu siapkan minimal 2 pertanyaan balik. Menjawab 'tidak ada pertanyaan' sering dianggap kurang antusias.",
    followUps: [
      {
        question: "Any other questions?",
        tip: "Bisa tanyakan soal ritme feedback/review tim atau tech stack harian yang paling sering dipakai.",
      },
    ],
    watchOut:
      "Jangan menanyakan hal dasar yang sudah tertulis jelas di job description atau halaman depan website perusahaan.",
  },
  {
    id: 20,
    category: "growth",
    source: "original",
    title: "Pesan penutup untuk hiring team",
    questionEn:
      "That's everything, thanks for your time, Alexander. Your responses will be available to the hiring team. Is there anything specific you would like me to pass along to them before we close the chat?",
    intentId:
      "Kesempatan terakhir meninggalkan kesan hangat, rendah hati, namun bersemangat dan siap mengambil tanggung jawab.",
    signals: [
      "Menegaskan ketertarikan tulus pada role.",
      "Menunjukkan kemauan belajar cepat dan rasa kepemilikan (ownership).",
      "Ringkas, sopan, tidak mengulang seluruh interview.",
    ],
    storyTags: ["General"],
    outline: [
      "Gratitude: Ucapkan terima kasih atas kesempatannya.",
      "Fit: Tegaskan bahwa role ini cocok dengan hal yang kamu nikmati (building products, AI tools, practical problem solving).",
      "Attitude: Jujur masih banyak belajar, tapi siap mengambil ownership dan berkembang bersama tim.",
    ],
    sampleAnswerEn: `Thanks for the opportunity. I'd just like to add that I'm genuinely interested in this role because it aligns with the kind of work I enjoy: building useful products, exploring AI tools, and finding practical ways to solve problems.

I know I still have a lot to learn, but I'm always willing to learn new things, take ownership of my work, and improve along the way. I'd be happy to have the opportunity to contribute to the team and grow with the company.

Thanks again for your time!`,
    keyTakeaway:
      "Tutup dengan 3 hal: ketertarikan tulus, sikap mau belajar + ownership, dan ucapan terima kasih yang hangat.",
    followUps: [],
    watchOut:
      "Jangan merangkum ulang semua cerita dari awal atau menutup terlalu dingin dengan sekadar 'No, nothing else.'",
  },
];

export const DELIVERY_RULES = {
  structure: [
    { step: "1. Context", desc: "Ceritakan proyek atau situasinya dalam 1–2 kalimat singkat." },
    { step: "2. Your Role", desc: "Jelaskan bagian spesifik yang benar-benar kamu kerjakan." },
    { step: "3. Action", desc: "Ceritakan keputusan, implementasi, atau langkah yang kamu ambil." },
    { step: "4. Result / Learning", desc: "Jelaskan hasil nyata atau pelajaran yang mengubah caramu bekerja." },
  ],
  dos: [
    "Gunakan spoken English yang natural—kalimat pendek dan mudah diucapkan, bukan bahasa essay.",
    "Pahami alur cerita & poin kuncinya, lalu sampaikan dengan kata-katamu sendiri.",
    "Gunakan contoh nyata (Veriflo, RIS, DearNote, Freelance) dengan sudut pandang sesuai pertanyaan.",
    "Tetap terdengar kompeten dan tenang tanpa melebih-lebihkan pengalaman.",
  ],
  donts: [
    "Mengklaim membangun seluruh produk tim (seperti Veriflo) sendirian.",
    "Mengaku expert no-code atau rutin bertemu C-level jika belum punya pengalaman nyata.",
    "Mengarang angka persentase akurasi, user count, atau metrik bisnis tanpa data.",
    "Mengklaim keputusan prioritas bisnis yang sebenarnya dibuat oleh tim.",
    "Memakai jargon teknis berlebihan saat diminta menjelaskan ke orang non-teknis.",
    "Menghafalkan script kata per kata sampai terdengar kaku seperti membaca.",
  ],
};
