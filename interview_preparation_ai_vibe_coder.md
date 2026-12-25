# Interview Preparation Notes – AI-Powered Solutions / Vibe Coder

Dokumen ini merangkum percakapan persiapan interview: maksud setiap pertanyaan, poin yang ingin dinilai interviewer, pengalaman yang relevan, dan contoh jawaban bahasa Inggris. Gunakan sebagai bahan belajar, bukan untuk dihafalkan kata per kata.

## Cara menggunakan dokumen ini

- Pahami cerita dan urutan jawabannya, lalu sampaikan dengan kata-katamu sendiri.
- Gunakan bahasa Inggris yang natural dan conversational. Tidak perlu terdengar seperti membaca essay.
- Jangan mengklaim pekerjaan tim sebagai pekerjaan pribadi. Jelaskan bagian yang memang kamu kerjakan.
- Jangan mengarang angka, hasil, keputusan, atau pengalaman yang belum pernah terjadi.
- Kalau interviewer meminta detail, berikan contoh konkret dari pekerjaanmu.

---

# 1. AI-powered solution yang pernah dibangun

### Pertanyaan interviewer

> To start, could you tell me about one AI-powered solution you independently built and shipped, and what part you personally owned from idea to launch?

### Apa maksudnya?

Interviewer ingin tahu apakah kamu pernah membangun produk atau workflow yang AI-nya menjadi bagian dari fungsi utama produk. Ini berbeda dari sekadar menggunakan AI untuk membantu coding.

- **AI-powered solution:** AI menjadi bagian dari fitur atau workflow produk. Contoh: OCR dan LLM untuk mengekstrak informasi dari dokumen.
- **AI-assisted development:** Menggunakan Claude Code, Cursor, Antigravity, Codex, atau tools lain untuk membantu proses development.
- **AI-driven development:** Menggunakan AI secara intensif dalam proses membangun, debugging, dan mengembangkan produk.

### Pengalaman yang relevan

Contoh terkuat adalah kontribusimu di Veriflo, produk SaaS Moladin, khususnya legal document OCR dan AI-powered document extraction. Kamu berkontribusi pada beberapa modul/backend workflow, bukan membangun seluruh produk sendirian.

Hal yang bisa kamu jelaskan:
- Backend processing workflow.
- Asynchronous processing menggunakan Python, FastAPI, RabbitMQ, dan PostgreSQL.
- Integrasi OCR dan LLM-based extraction.
- Mengubah dokumen tidak terstruktur menjadi data terstruktur.
- Memastikan alur pemrosesan berjalan dengan baik dan hasil bisa digunakan sistem.

### Contoh jawaban

> One example would be my work on Veriflo, a SaaS product at Moladin, where I contributed to building AI-powered document processing workflows, particularly for legal document OCR and information extraction.
>
> My involvement covered several parts of the backend pipeline, including developing asynchronous processing workflows using Python, FastAPI, RabbitMQ, and PostgreSQL, as well as integrating OCR and LLM-based extraction to turn unstructured documents into structured data.
>
> I personally worked on implementing and connecting these components, handling the processing flow, and making sure the extracted information could be passed through the system reliably.
>
> The product is currently going through its release process, and I have been involved in developing several modules as part of that journey.
>
> What I particularly owned was the backend implementation and AI integration, turning the document-processing requirements into working services rather than just experimenting with AI models.

### Catatan penting

Karena Veriflo adalah proyek tim, jangan mengatakan kamu membangun seluruh Veriflo secara independen. Lebih akurat mengatakan bahwa kamu memiliki tanggung jawab pada beberapa backend components atau modules.

---

# 2. Kenyamanan menggunakan no-code tools, APIs, prompts, dan code

### Pertanyaan interviewer

> Thanks for sharing that. Could you tell me how comfortable you are using no-code tools alongside APIs, prompts, and code when building AI-powered solutions?

### Apa maksudnya?

Mereka ingin tahu apakah kamu fleksibel menggunakan berbagai pendekatan untuk membangun solusi:
- **No-code tools:** Misalnya n8n, Make, Zapier, Bubble, atau workflow builders.
- **APIs:** Menghubungkan layanan AI atau layanan eksternal.
- **Prompts:** Mengarahkan model AI agar menghasilkan output yang sesuai.
- **Code:** Menulis atau mengubah kode ketika workflow membutuhkan custom logic.

Claude Code dan Google Antigravity lebih tepat disebut AI coding tools atau AI-assisted development tools, bukan no-code tools.

### Contoh jawaban

> I'm comfortable using AI coding tools such as Claude Code and Google Antigravity when developing AI-powered solutions.
>
> Over time, I've developed my own workflows for AI-assisted programming, combining AI tools with APIs, prompts, and code to speed up development and solve problems more efficiently.
>
> However, I also understand that building a good and reliable system requires more than just knowing how to use AI tools. It requires a solid understanding of software engineering principles, system design, and the underlying technologies.
>
> That's something I'm continuously working on. I always try to strengthen my technical fundamentals so I can make better engineering decisions rather than simply relying on AI-generated code.

### Inti yang ingin disampaikan

Kamu nyaman menggunakan AI tools, API, prompt, dan coding secara bersamaan. Namun, kamu juga memahami bahwa kualitas sistem tetap membutuhkan software engineering fundamentals dan penilaian teknis.

---

# 3. Cara menguji ide baru dalam beberapa hari pertama

### Pertanyaan interviewer

> Got it. When you're exploring a new idea, how do you usually test it quickly and decide whether it's worth continuing within the first few days?

### Apa maksudnya?

Ini menguji kemampuan rapid prototyping dan idea validation:
1. Apakah kamu memahami masalah dan calon penggunanya?
2. Apakah kamu bisa menentukan fitur paling penting?
3. Apakah kamu bisa membuat prototype atau MVP dengan cepat?
4. Apakah kamu menguji solusi dan meminta feedback?
5. Bagaimana kamu memutuskan untuk melanjutkan, mengubah, atau menghentikan ide?

### Contoh jawaban

> When exploring a new idea, I usually start by identifying the core problem I'm trying to solve and who would benefit from the solution.
>
> I try not to overthink or build everything upfront. Instead, I break the idea down into its most essential features and build a small prototype or MVP as quickly as possible, often using AI-assisted development tools to speed up the process.
>
> Once I have something functional, I test the main use case myself and, whenever possible, get feedback from potential users to see whether it actually solves their problem.
>
> Within the first few days, I mainly evaluate three things: whether the solution is technically feasible, whether it provides real value to users, and whether there's enough interest to justify further development.
>
> If the feedback is positive, I iterate and expand the product. If not, I'm willing to adjust the approach or move on rather than spending too much time building something nobody needs.

### Inti jawaban

**Problem first → build small → test → get feedback → iterate or pivot.**

---

# 4. Mengubah business problem yang masih umum menjadi MVP

### Pertanyaan interviewer

> Thanks, that makes sense. Could you share an example of a vague or open-ended business problem you turned into an MVP, and how you decided what success looked like for the first version?

### Pengalaman yang paling relevan: Risk Intelligence System (RIS) di Moladin

RIS lebih kuat untuk pertanyaan ini karena memiliki konteks bisnis yang nyata dan workflow dokumen yang kompleks. DearNote bisa disimpan untuk pertanyaan tentang personal project atau produk yang dibangun atas inisiatif sendiri.

### Konteks RIS

RIS menangani pemrosesan dokumen legal dan bisnis seperti:
- PEP
- NIB
- Akta perusahaan
- PBB
- Sertifikat tanah

Setiap dokumen memiliki format dan struktur yang berbeda. Workflow menggunakan OCR dan LLM untuk mengekstrak informasi menjadi data terstruktur.

PEP dan NIB sudah mencapai production, sedangkan jenis dokumen lainnya masih dalam pengembangan.

### Contoh jawaban

> One example that comes to mind is my work on the Risk Intelligence System (RIS) at Moladin.
>
> The idea was to help streamline the process of verifying legal and business documents, which can be quite challenging because each document type has a different format and structure.
>
> I worked on developing the document processing workflows for several document types, including PEP, NIB, company deeds, PBB, and land certificates. We used OCR and LLMs to extract information from these documents and turn it into structured data that could be used by the system.
>
> Rather than trying to build everything at once, we approached it incrementally, focusing on getting individual document types working properly first.
>
> For the initial version, I considered two things important: whether the system could extract the required information correctly and whether the results were consistent with the actual documents.
>
> We tested this using real document samples and evaluated the extraction accuracy. PEP and NIB have already reached production, while the other document types are still being developed.
>
> So, for me, the first version was successful when it could reliably handle real documents and support the actual verification workflow, not just work in a demo environment.

### Cara menjelaskan success criteria

Untuk versi awal, fokus pada:
1. Apakah informasi yang dibutuhkan berhasil diekstrak?
2. Apakah hasil extraction sesuai dengan dokumen sumber?
3. Apakah workflow cukup andal untuk mendukung proses verifikasi yang sebenarnya?

Jangan menambahkan angka akurasi atau business impact jika tidak memiliki data yang bisa dipertanggungjawabkan.

---

# 5. Shipping early, menerima feedback, dan melakukan iterasi

### Pertanyaan interviewer

> Could you tell me about a time you shipped something early, got feedback on it, and then iterated quickly based on what you learned?

### Apa maksudnya?

Interviewer ingin mendengar contoh nyata:
- Apa yang diuji atau dirilis lebih awal?
- Siapa yang memberikan feedback?
- Masalah apa yang ditemukan?
- Apa yang kamu ubah?
- Bagaimana proses pengujiannya setelah perubahan?

### Pengalaman yang relevan

Kamu bekerja dekat dengan product team untuk meninjau akurasi dan ketepatan field yang diekstrak oleh OCR.

Temuan dan tantangannya:
- Format setiap jenis dokumen berbeda, sehingga pipeline perlu disesuaikan.
- Beberapa dokumen memiliki informasi yang tidak lengkap atau format yang kurang ideal.
- Untuk PEP, pemeriksaan tidak hanya mencakup hasil extraction, tetapi juga validitas sumber dan kebenaran hasilnya.

### Contoh jawaban

> One example would be my work on the OCR and document processing workflows at Moladin.
>
> I worked closely with the product team to review the extraction results, especially whether the fields extracted from documents were accurate and matched the original information.
>
> One thing we learned early on was that documents weren't always as straightforward as we expected. Different document types had different formats, and some documents even had incomplete or flawed information. So, a single processing approach wasn't always enough.
>
> Based on the feedback and testing results, we adjusted the pipelines for different document types and refined the extraction logic to handle those variations better.
>
> For PEP, the validation process was also a bit different. We had to check not only whether the extracted information was correct, but also whether the results came from valid and reliable sources.
>
> This involved a continuous cycle of testing with actual documents, reviewing the results with the product team, identifying issues, and making improvements.
>
> It taught me that shipping an initial version early is important, especially when working with AI, because real-world data often reveals problems that you wouldn't necessarily anticipate during development.

### Poin kuat dari cerita ini

- Kolaborasi dengan product team.
- Pengujian menggunakan dokumen nyata.
- Penyesuaian pipeline berdasarkan format dokumen.
- Evaluasi kualitas output AI, bukan sekadar memastikan model menghasilkan output.
- Validasi sumber dan hasil untuk PEP.

---

# 6. Kemampuan spoken dan written English

### Pertanyaan interviewer

> Thanks for walking through that. Since strong English communication is important for this role, how would you describe your spoken and written English in day-to-day work?

### Apa maksudnya?

Mereka ingin tahu apakah kamu bisa:
- Menjelaskan ide teknis dalam bahasa Inggris.
- Menulis chat, dokumentasi, dan update pekerjaan.
- Berkomunikasi dalam diskusi atau meeting.
- Bekerja dalam lingkungan yang menggunakan bahasa Inggris.

Konteks yang bisa disampaikan: selama bekerja di Moladin, komunikasi sehari-hari menggunakan campuran bahasa Inggris dan Indonesia. Kamu merasa lebih nyaman dalam written English, tetapi masih terus meningkatkan kemampuan speaking.

### Contoh jawaban

> I'd say my English is at a comfortable working level, although I'm still improving, especially when it comes to speaking.
>
> In my current work at Moladin, I communicate using a mix of English and Indonesian, particularly when discussing technical topics, coordinating with the product team, or working through development tasks.
>
> I'm more comfortable with written English, especially for technical discussions, documentation, and async communication. For spoken English, I'm able to communicate and explain my ideas, although sometimes I may need a little time to organize my thoughts or find the right words.
>
> I'm comfortable working in an English-speaking environment, and I see it as something I can continue improving through daily practice and collaboration.

### Catatan

Jangan merendahkan kemampuan sendiri dengan mengatakan "my English is bad". Tetap jujur bahwa speaking masih dikembangkan, tetapi tunjukkan bahwa kamu bisa berkomunikasi dalam konteks kerja.

---

# 7. Menjelaskan sistem teknis kepada orang non-teknis

### Pertanyaan interviewer

> Thanks for explaining that. Could you share an example of how you explained a technical system or AI workflow to someone non-technical, and how you made it easy for them to understand?

### Apa maksudnya?

Interviewer menguji kemampuan menjembatani tim teknis dan non-teknis. Mereka ingin tahu apakah kamu bisa menjelaskan fungsi, manfaat, dan keterbatasan sistem tanpa terlalu banyak jargon.

### Contoh jawaban

> One example would be when I worked on the document processing workflow at Moladin.
>
> I worked closely with the product team, and not everyone involved needed to understand the technical details of how OCR or LLMs worked.
>
> So, when explaining the workflow, I usually focused on what happens from their perspective rather than explaining the underlying technology.
>
> For example, I would explain that the system takes a document, reads the information, extracts specific fields, and turns them into structured data that can be reviewed and used by the business.
>
> I also found it helpful to use actual document samples and show the extracted results side by side with the original documents. This made it much easier for the product team to understand where the system worked well and where the extraction needed improvement.
>
> I think the key is to adjust how you explain something depending on your audience. You don't always need to explain how the technology works internally. Sometimes, it's more important to explain what it does, why it matters, and what its limitations are.

### Analogi sederhana jika diminta menjelaskan lebih lanjut

> Think of it like a digital assistant that reads a document, identifies the important information, and organizes it into fields that the system can understand.

---

# 8. Pengalaman bekerja dengan senior stakeholders

### Pertanyaan interviewer

> Could you tell me about any experience you've had working directly with senior stakeholders, such as founders, business leads, or executives?

### Apa maksudnya?

Mereka ingin tahu apakah kamu pernah berkomunikasi langsung dengan orang di luar engineering team, terutama orang yang memiliki tanggung jawab bisnis atau posisi senior.

Hal yang ingin dinilai:
- Memahami kebutuhan bisnis.
- Menyampaikan keterbatasan teknis.
- Berkomunikasi dengan orang dari latar belakang berbeda.
- Memberikan update dan menjelaskan keputusan teknis.

### Pengalaman yang bisa digunakan

1. **Moladin:** Bekerja dekat dengan product team untuk memahami kebutuhan dan membahas hasil serta keterbatasan workflow RIS.
2. **Freelance:** Berkomunikasi langsung dengan klien untuk memahami kebutuhan website dan SEO, menerjemahkannya menjadi solusi teknis, dan memberikan update.
3. **Google meeting:** Pernah mengikuti diskusi dengan pihak Google mengenai penggunaan teknologi Google di Moladin. Sebutkan hanya jika relevan dengan pengalaman dan peranmu dalam diskusi tersebut.

### Contoh jawaban yang aman

> Yes, I've had some experience working directly with people outside my immediate engineering team, particularly through my work at Moladin and my freelance projects.
>
> At Moladin, I work closely with the product team to understand business requirements, discuss technical limitations, and make sure the solutions we're building align with what the business actually needs.
>
> Through my freelance work, I've also communicated directly with clients to understand their goals, translate their requirements into technical solutions, and provide updates on progress.
>
> I'm still growing in terms of working with senior executives and business leaders, but I'm comfortable communicating with different stakeholders, asking questions when requirements aren't clear, and explaining technical decisions in a way that relates to their needs.

### Catatan

Jangan mengaku sering bekerja langsung dengan founder atau C-level jika belum pernah. Product team dan freelance clients tetap merupakan pengalaman stakeholder communication yang relevan.

---

# 9. Menjelaskan pilihan solusi, trade-off, risiko, dan timeline

### Pertanyaan interviewer

> Thanks, that's helpful. Could you share a time when you had to present different options or trade-offs on a project, and how you explained the risks, limitations, or timeline to the people involved?

### Apa maksudnya?

Interviewer ingin tahu apakah kamu mampu:
- Membandingkan beberapa pendekatan.
- Menjelaskan kelebihan dan kekurangan setiap pilihan.
- Menjelaskan risiko dan dampaknya terhadap timeline.
- Mengomunikasikan konsekuensi teknis kepada stakeholder.

### Contoh konteks dari RIS

Dalam document processing pipeline, ada dua pendekatan yang bisa dipertimbangkan:
- Satu pipeline umum untuk banyak jenis dokumen: berpotensi lebih cepat dibuat, tetapi perbedaan format dokumen bisa menimbulkan inkonsistensi.
- Processing logic yang disesuaikan untuk tiap jenis dokumen: lebih terkontrol dari sisi akurasi, tetapi membutuhkan lebih banyak waktu development dan testing.

### Contoh jawaban conversational

> One example was when I worked on the document processing pipeline at Moladin.
>
> We were handling different types of legal documents, and I realized that each document had its own format and challenges. At first, we had to consider whether to use one general pipeline for all documents or build different processing logic for each type.
>
> A general pipeline might be faster to develop, but it wouldn't always give us the best results because the documents could be very different. On the other hand, handling each document type separately would give us more control over accuracy, but it would take more time to develop and test.
>
> So, we worked on it step by step, focusing on making each document type work properly before expanding further. I also communicated with the product team about the issues we found during testing, especially when the extracted information didn't match the original document.
>
> For me, the main lesson was that it's not always about building something quickly. We also need to consider how reliable the result will be when the system handles real-world documents.

### Catatan kejujuran

Gunakan cerita ini sebagai contoh trade-off yang benar-benar kamu diskusikan atau sampaikan. Jika keputusan prioritas dibuat oleh tim, jangan mengklaim bahwa kamu sendiri yang menentukan prioritas bisnis. Kamu bisa menjelaskan pertimbangan teknis yang kamu lihat dan komunikasikan.

---

# 10. Pesan tambahan untuk hiring team

### Pertanyaan interviewer

> That's everything, thanks for your time, Alexander. Your responses will be available to the hiring team. Is there anything specific you would like me to pass along to them before we close the chat?

### Apa maksudnya?

Ini kesempatan untuk menutup interview dengan:
- Menegaskan ketertarikan pada role.
- Menyampaikan alasan kenapa pekerjaan tersebut menarik.
- Menunjukkan kemauan belajar dan mengambil tanggung jawab.

Tidak perlu mengulang seluruh jawaban sebelumnya.

### Contoh jawaban

> Thanks for the opportunity. I'd just like to add that I'm genuinely interested in this role because it aligns with the kind of work I enjoy: building useful products, exploring AI tools, and finding practical ways to solve problems.
>
> I know I still have a lot to learn, but I'm always willing to learn new things, take ownership of my work, and improve along the way. I'd be happy to have the opportunity to contribute to the team and grow with the company.
>
> Thanks again for your time!

---

# Cerita pengalaman yang perlu diingat

Gunakan cerita yang sama untuk beberapa pertanyaan jika memang relevan, tetapi ubah fokusnya sesuai pertanyaan.

## Veriflo – AI-powered document processing

- Produk SaaS di Moladin.
- Kontribusi pada beberapa modul, khususnya legal document OCR dan AI pipeline.
- Backend asynchronous processing dengan Python, FastAPI, RabbitMQ, dan PostgreSQL.
- Integrasi OCR dan LLM untuk mengekstrak informasi dokumen menjadi data terstruktur.
- Jelaskan kontribusi pribadi pada modul/backend workflow, bukan mengklaim membangun seluruh produk.

**Paling cocok untuk:** AI-powered solution, ownership teknis, API integration, backend workflow.

## RIS – Risk Intelligence System

- Workflow pemrosesan dokumen legal dan bisnis.
- Jenis dokumen: PEP, NIB, akta perusahaan, PBB, dan sertifikat tanah.
- PEP dan NIB sudah production; dokumen lain masih dalam pengembangan.
- Pengujian menggunakan dokumen nyata dan evaluasi akurasi field extraction.
- Bekerja dekat dengan product team.
- Pipeline perlu disesuaikan karena format dokumen berbeda dan beberapa dokumen tidak lengkap atau memiliki masalah.
- Untuk PEP, validitas sumber dan kebenaran hasil juga perlu diperiksa.

**Paling cocok untuk:** business problem to MVP, iteration, feedback, validation, explaining AI workflows, technical trade-offs.

## DearNote – Personal product

DearNote adalah produk digital untuk membuat catatan atau kenangan dengan foto dan pesan suara.

**Simpan untuk pertanyaan seperti:**
- Have you built something independently?
- Tell me about a product you initiated yourself.
- How do you approach product development?
- What's a side project you're proud of?

Detail tentang feedback pengguna atau iterasi DearNote belum dibahas secara spesifik, jadi jangan mengarang contoh tersebut.

## Freelance websites dan SEO

- Berkomunikasi langsung dengan klien.
- Memahami kebutuhan dan tujuan klien.
- Menerjemahkan kebutuhan menjadi solusi teknis.
- Memberikan update progres.

**Paling cocok untuk:** stakeholder communication dan client-facing experience.

---

# Panduan gaya menjawab

Target gaya bahasa:
- Natural spoken English, bukan bahasa essay.
- Kalimat pendek dan mudah diucapkan.
- Tidak terlalu formal atau penuh buzzwords.
- Tetap terdengar kompeten tanpa membesar-besarkan pengalaman.
- Gunakan contoh yang benar-benar dialami.
- Tidak perlu menghafalkan jawaban kata per kata.

## Struktur sederhana untuk menjawab pertanyaan pengalaman

1. **Context:** Ceritakan proyek atau situasinya.
2. **Your role:** Jelaskan bagian yang kamu kerjakan.
3. **Action:** Ceritakan tindakan atau keputusan yang kamu ambil.
4. **Result / learning:** Jelaskan hasil atau pelajaran yang didapat.

## Hal yang perlu dihindari

- Mengklaim membangun seluruh produk tim sendirian.
- Mengaku sebagai expert no-code jika belum punya pengalaman nyata.
- Mengarang metrik akurasi atau business impact.
- Mengklaim keputusan bisnis yang sebenarnya dibuat oleh tim.
- Menggunakan istilah teknis berlebihan ketika interviewer meminta penjelasan sederhana.
- Menghafalkan script sampai terdengar kaku.

## Pesan utama yang ingin dibawa ke interview

Kamu adalah seorang software engineering intern yang punya pengalaman membangun backend workflow dan berkontribusi pada AI-powered document processing. Kamu terbiasa bekerja dengan product team, menguji hasil AI menggunakan dokumen nyata, menyesuaikan sistem dengan kondisi data yang beragam, serta menggunakan AI coding tools untuk mempercepat development.

Kamu juga sadar bahwa AI tools tidak menggantikan pemahaman software engineering. Kamu terus memperkuat fundamental agar bisa membuat keputusan teknis yang lebih baik dan membangun sistem yang dapat diandalkan.
