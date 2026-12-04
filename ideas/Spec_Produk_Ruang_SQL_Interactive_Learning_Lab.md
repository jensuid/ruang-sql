**PRODUCT SPECIFICATION**

Ruang SQL  
Interactive Learning Lab

Spesifikasi produk untuk menggabungkan SQL Studio dan Ruang SQL menjadi pengalaman belajar berbasis eksplorasi data, misi, dan pemecahan masalah.

> **ARAH PRODUK**
> Belajar SQL dengan cara menyelidiki data, menguji hipotesis, dan menghasilkan insight. Bukan dengan menyelesaikan halaman kursus satu demi satu.

**Versi dokumen** 1.0 — Draft rekomendasi

**Tanggal** 03 Desember 2026

**Basis analisis** SQLStudio.html dan ruangSQL.html yang diunggah

**Status** Rekomendasi produk dan spesifikasi MVP; belum merupakan keputusan implementasi final

*Nama “Ruang SQL” dipakai sebagai working title.*

# Isi dokumen

| Bagian                             | Cakupan                                                              |
|------------------------------------|----------------------------------------------------------------------|
| 01\. Ringkasan keputusan           | Visi, prinsip utama, rekomendasi arah produk.                        |
| 02\. Evaluasi aplikasi sumber      | Kekuatan, keterbatasan, temuan implementasi dan prioritas perbaikan. |
| 03\. Definisi produk               | Pengguna sasaran, kebutuhan, proposisi nilai, dan non-goals.         |
| 04\. Pengalaman belajar            | Learning loop, pola interaksi, dan struktur navigasi.                |
| 05\. Spesifikasi fungsional        | Kebutuhan fitur dan alur pengguna end-to-end.                        |
| 06\. Kurikulum dan misi            | Pemetaan 18 topik menjadi pengalaman investigasi.                    |
| 07\. Evaluasi jawaban dan feedback | Penilaian hasil, hint bertahap, feedback yang mendidik.              |
| 08\. Data dan arsitektur teknis    | Runtime SQL, isolasi, persistence, impor/ekspor, data model.         |
| 09\. Non-functional requirements   | Keamanan, performa, aksesibilitas, privasi, dan kompatibilitas.      |
| 10\. Pengukuran keberhasilan       | Metrik produk, metrik belajar, dan event minimal.                    |
| 11\. Acceptance criteria dan QA    | Kriteria penerimaan MVP dan test strategy.                           |
| 12\. Roadmap dan rekomendasi       | Prioritas P0/P1/P2, risiko, dan keputusan yang perlu dikunci.        |
| Lampiran. Contoh misi              | Contoh spesifikasi satu misi dari briefing sampai refleksi.          |

Cara membaca: temuan tentang dua aplikasi sumber diberi label “Temuan saat ini”. Semua fitur gabungan, aturan, target, dan arsitektur baru diberi label “Rekomendasi”. Angka target metrik adalah hipotesis awal yang perlu divalidasi melalui pilot.

# 01. Ringkasan keputusan

Rekomendasi inti: jangan menyatukan dua aplikasi sebagai kumpulan menu. Bangun satu SQL learning lab yang berpusat pada misi investigasi. Kurikulum tetap ada di belakang layar sebagai peta kompetensi; di permukaan, pengguna datang untuk menjawab pertanyaan dan menemukan sesuatu dari data.

> **PRODUCT THESIS**
> Orang lebih terdorong belajar SQL ketika mereka punya alasan untuk menjalankan query. Setiap konsep diperkenalkan tepat ketika dibutuhkan untuk menyelesaikan masalah yang terasa nyata.

## Arah yang disarankan

- Gabungkan kedalaman materi Ruang SQL dengan kebebasan eksperimen dan workflow SQL Studio.

- Satukan Belajar, Latihan, dan Workspace ke dalam satu runtime SQL. Perbedaannya berupa konteks dan aturan misi, bukan tiga aplikasi atau mesin terpisah.

- Gunakan pola “misi → eksplorasi → hipotesis → query → hasil → interpretasi → insight”.

- Tampilkan progres sebagai kemampuan yang berkembang dan misi yang berhasil, bukan persentase menamatkan kursus.

- Bangun evaluator yang menguji hasil dan perilaku query pada beberapa variasi data, bukan hanya membandingkan satu output statis.

- Jaga pengalaman tetap ringan: mulai tanpa akun, tanpa video panjang, tanpa halaman teori yang memutus aktivitas.

## Keputusan produk yang perlu dianggap prinsip

| Keputusan        | Rekomendasi                                                                               |
|------------------|-------------------------------------------------------------------------------------------|
| Pusat pengalaman | Mission-first; pengguna memulai dari persoalan data, bukan daftar bab.                    |
| Model belajar    | Guided discovery + sandbox bebas; teori singkat dan kontekstual.                          |
| Runtime          | Satu engine SQLite berbasis Worker dengan sandbox per proyek/misi.                        |
| Kurikulum        | 18 topik inti dari Ruang SQL, diperkuat pola prediksi dan contoh SQL Studio.              |
| Penyimpanan      | IndexedDB untuk draft, progres, database dan proyek lokal; localStorage hanya preferensi. |
| Produk awal      | Single-user, browser-first, local-first; sinkronisasi akun dapat menyusul.                |

# 02. Evaluasi aplikasi sumber

## 2.1 SQL Studio — kekuatan playground dan workflow data

SQL Studio sudah menyediakan tiga mode (Belajar, Latihan, Workspace), editor SQL SQLite, hasil query, prediksi jumlah baris, pemeriksaan latihan, petunjuk, impor CSV, ekspor CSV, daftar tabel, riwayat 20 query Workspace terakhir, tema, dan penyimpanan progres lokal. Ini fondasi yang baik untuk aktivitas praktik dan eksplorasi data.

| Area                | Evaluasi                                                                                   | Keputusan untuk produk gabungan                                                          |
|---------------------|--------------------------------------------------------------------------------------------|------------------------------------------------------------------------------------------|
| Editor dan eksekusi | Kuat: editor sederhana, run, cancel, hasil tabel, metadata waktu dan row count.            | Jadikan pusat layar kerja; tambah syntax highlighting, autocomplete, dan error location. |
| Workspace           | Kuat: impor CSV, preview, tipe TEXT/REAL, ekspor hasil, riwayat query.                     | Pertahankan sebagai mode Explore / My Work.                                              |
| Belajar             | Ada penjelasan dan prediksi jumlah baris.                                                  | Jadikan micro-prompt sebelum query; jangan hanya tebak row count.                        |
| Latihan             | Ada hint dan pemeriksaan hasil query.                                                      | Pertahankan, tetapi upgrade evaluator dan feedback.                                      |
| Progress            | Tersimpan lokal berdasarkan status latihan.                                                | Tambahkan skill map dan indikator mandiri/dengan bantuan.                                |
| Persistensi data    | Query dan progres tersimpan, tetapi tabel impor bersifat sementara dan hilang saat reload. | Simpan snapshot database dan proyek di IndexedDB.                                        |

### Temuan implementasi yang perlu ditangani

- Indeks awal modul adalah 3 (zero-based), sehingga SQL Studio dapat membuka LEFT JOIN sebagai materi awal, bukan SELECT. Default harus dimulai dari tugas paling dasar atau resume terakhir yang valid.

- Eksekusi pada mode Belajar tidak berada dalam savepoint latihan. Query mutasi yang diketik pengguna dapat mengubah database contoh. Mode belajar harus memakai sandbox/reset yang terkontrol.

- Evaluator membandingkan jumlah kolom dan nilai baris yang diurutkan, tetapi tidak memeriksa nama kolom dan tidak menjaga urutan hasil. Jawaban dengan urutan yang salah atau alias yang keliru dapat lolos.

- Hasil latihan hanya mengambil result set terakhir yang memiliki kolom; perlu aturan eksplisit tentang statement mana yang dinilai dan bagaimana multi-statement dievaluasi.

- Impor CSV memiliki batas 10 MB dan data impor tidak bertahan setelah halaman dimuat ulang. Ini batas MVP yang perlu dibuat jelas bagi pengguna.

- Engine SQL.js versi 1.13.0 dan file WASM dimuat dari CDN jsDelivr. Ketergantungan ini perlu dipin, diuji, atau diganti hosting sendiri agar lebih andal.

## 2.2 Ruang SQL — kekuatan scaffolding pembelajaran

Ruang SQL menyajikan 18 materi dalam lima fase: Dasar, Analisis, Lanjutan, Praktik, dan Proyek. Setiap modul memiliki konteks, konsep, pitfall, contoh, tantangan, petunjuk, solusi dan alasan solusi, satu kuis pilihan ganda, editor SQL, serta pratinjau data. Draft, progres, pilihan kuis, modul aktif dan tema disimpan secara lokal.

| Area           | Evaluasi                                                                                    | Keputusan untuk produk gabungan                                                       |
|----------------|---------------------------------------------------------------------------------------------|---------------------------------------------------------------------------------------|
| Urutan belajar | Kuat: 18 modul berjenjang dari SELECT sampai proyek pelanggan prioritas.                    | Pakai sebagai tulang punggung skill map.                                              |
| Konten         | Kuat: konsep, pitfall dan pembahasan singkat; banyak contoh terkait data pelanggan/pesanan. | Pertahankan dan ubah framing menjadi briefing/temuan.                                 |
| Kuis           | Mudah digunakan, tetapi dominan pilihan ganda dua opsi.                                     | Gunakan sebagai micro-check opsional, bukan aktivitas utama.                          |
| Tantangan SQL  | Ada tugas, hint dan solution.                                                               | Perlu evaluator lebih robust dan hint bertahap.                                       |
| Sandbox        | Database dibuat ulang untuk setiap eksekusi.                                                | Baik untuk determinisme latihan; sediakan session sandbox persisten untuk eksplorasi. |
| Workflow data  | Tidak ada impor CSV, export, query history atau workspace bebas.                            | Ambil fitur workflow dari SQL Studio.                                                 |

### Temuan implementasi yang perlu ditangani

- Setiap eksekusi membuat database baru dari seed; perubahan data tidak bertahan antar-run. Ini menjaga hasil konsisten tetapi membatasi eksperimen bertahap, DDL, dan workflow proyek.

- Evaluator juga membandingkan jumlah kolom dan nilai baris, bukan nama kolom. Urutan hanya diperiksa untuk modul tertentu; aturan harus dinyatakan berdasarkan instruksi tugas, bukan indeks modul yang ditulis manual.

- Beberapa tugas struktural memakai pemeriksaan regex sederhana—misalnya keberadaan BEGIN/COMMIT atau WITH. Keberadaan token tidak selalu membuktikan perilaku SQL yang dimaksud.

- Pemeriksaan DDL memiliki pemeriksaan khusus untuk CHECK constraint, tetapi jenis pemeriksaan struktural lainnya belum menjadi framework yang konsisten.

- Progres dihitung sebagai tantangan yang lulus; belum ada pemisahan yang jelas antara mandiri, memakai hint, membuka solusi, atau mengulang setelah gagal.

- Solusi dapat dibuka kapan saja. Ini baik untuk transparansi, tetapi status keberhasilan tidak boleh disamakan dengan kemampuan mengerjakan mandiri.

## 2.3 Sintesis: apa yang harus dipertahankan

| Dari SQL Studio                   | Dari Ruang SQL                         | Hasil gabungan                                               |
|-----------------------------------|----------------------------------------|--------------------------------------------------------------|
| Playground, CSV, ekspor, riwayat  | Kurikulum 18 topik, konsep dan pitfall | Mission Lab + Explore Lab                                    |
| Prediksi hasil dan eksekusi cepat | Brief, hint, jawaban dan pembahasan    | Predict → Run → Interpret → Reflect                          |
| Workspace bebas                   | Tantangan terarah                      | Satu editor, konteks dan evaluator berbeda                   |
| Progres lokal                     | Draft per modul dan status lulus       | Skill profile, saved work, dan progres lokal yang lebih kaya |

> **PENILAIAN KESELURUHAN**
> SQL Studio lebih kuat sebagai alat praktik dan eksplorasi; Ruang SQL lebih kuat sebagai kerangka instruksional. Produk baru harus menghindari kelemahan keduanya: aktivitas terfragmentasi, evaluator terlalu dangkal, dan eksperimen yang tidak memiliki kontinuitas.

# 03. Definisi produk

## 3.1 Visi

Menjadi ruang latihan SQL yang membuat pengguna belajar dengan menyelesaikan pertanyaan data yang bermakna. Pengguna tidak sekadar membaca sintaks, tetapi melihat bagaimana query mengubah data menjadi jawaban dan keputusan.

## 3.2 Pengguna sasaran

| Segmen                               | Kebutuhan utama                                                                                 | Desain yang menjawab                                                         |
|--------------------------------------|-------------------------------------------------------------------------------------------------|------------------------------------------------------------------------------|
| Pemula SQL                           | Butuh titik mulai yang aman, konsep yang tidak mengintimidasi, dan feedback yang bisa dipahami. | Misi singkat, dataset kecil, hint kontekstual, reset mudah.                  |
| Analis pemula / pengguna spreadsheet | Ingin memindahkan kebiasaan filter dan pivot ke SQL.                                            | CSV import, schema explorer, tantangan bisnis, ekspor hasil.                 |
| Learner intermediate                 | Ingin memahami JOIN, CTE, window, query plan, dan pola analisis.                                | Dataset lebih kaya, tantangan bertingkat, proyek terbuka.                    |
| Pengajar / fasilitator (sekunder)    | Butuh tugas yang dapat didemonstrasikan dan diperiksa.                                          | Misi yang repeatable, solusi dan evaluator konsisten; fitur kelas bukan MVP. |

## 3.3 Jobs to be done

- Saat melihat dataset baru, saya ingin memahami tabel dan kolom agar tahu pertanyaan apa yang bisa dijawab.

- Saat memiliki pertanyaan sederhana, saya ingin menulis dan menjalankan query tanpa menyiapkan database lokal.

- Saat hasil saya salah, saya ingin tahu bagian mana yang perlu diperiksa tanpa langsung diberikan jawaban.

- Saat berhasil menyelesaikan tantangan, saya ingin tahu konsep apa yang baru saya kuasai dan mencoba penerapan lain.

- Saat memiliki data sendiri, saya ingin mengimpor CSV dan menggunakannya dalam sandbox yang sama.

## 3.4 Proposisi nilai

> **“Bawa pertanyaanmu. Temukan jawabannya dengan SQL.”**
> Belajar melalui investigasi kecil yang cepat, interaktif, aman untuk dicoba, dan cukup terbuka untuk eksplorasi mandiri.

## 3.5 Non-goals untuk MVP

- Bukan LMS dengan video, jadwal kelas, sertifikat, nilai akhir atau dashboard guru yang kompleks.

- Bukan IDE database production atau client untuk menghubungkan server database eksternal.

- Bukan platform kompetisi/leaderboard yang mendorong kecepatan dibanding pemahaman.

- Bukan chatbot yang langsung menulis seluruh query sebagai jawaban default.

- Belum perlu mendukung PostgreSQL, MySQL, BigQuery atau dialek SQL lain. Dialek MVP dinyatakan eksplisit sebagai SQLite.

# 04. Pengalaman belajar dan UX

## 4.1 Prinsip desain

| Prinsip                | Aturan pengalaman                                                                                      |
|------------------------|--------------------------------------------------------------------------------------------------------|
| Mission-first          | Beranda menampilkan pertanyaan/misi yang bisa diselesaikan; daftar topik bukan layar utama.            |
| Learning in context    | Penjelasan konsep muncul dekat dengan query yang sedang dikerjakan, bukan halaman teori terpisah.      |
| Fast feedback          | Jalankan query dan lihat hasil dengan cepat; pesan hasil harus menjelaskan apa yang cocok/tidak cocok. |
| Safe experimentation   | Pengguna tidak takut merusak dataset contoh; selalu ada reset, snapshot dan undo yang jelas.           |
| Agency over completion | Pengguna boleh memakai hint atau melihat solusi. Produk membedakan level bantuan tanpa mempermalukan.  |
| Progress as capability | Tampilkan skill yang mulai dikuasai, bukan hanya jumlah bab selesai.                                   |
| Real data workflow     | Misi dan sandbox memakai konsep dataset, schema, query, hasil dan penyimpanan yang sama.               |

## 4.2 Learning loop utama

| Langkah            | Pengalaman pengguna                                                | Respons sistem                                                                  |
|--------------------|--------------------------------------------------------------------|---------------------------------------------------------------------------------|
| 1\. Mission brief  | Membaca masalah singkat: “Pelanggan mana yang belum membeli?”      | Menampilkan tujuan, konteks bisnis, dataset, dan definisi sukses.               |
| 2\. Orientasi data | Membuka tabel, kolom, tipe data, dan sampel baris.                 | Menampilkan schema explorer, sample rows, NULL dan relasi yang diketahui.       |
| 3\. Hipotesis      | Memilih atau menulis prediksi singkat tentang hasil.               | Prompt opsional: unit analisis, jumlah grup, atau baris yang akan tersisa.      |
| 4\. Query          | Menulis SQL, memakai schema autocomplete, menjalankan query.       | Menjalankan query di Worker dan mengembalikan output, durasi, error, row count. |
| 5\. Interpretasi   | Membaca hasil dan menentukan apakah menjawab pertanyaan.           | Membandingkan hasil dengan kontrak misi; memberi feedback per dimensi.          |
| 6\. Refleksi       | Menjawab “Apa yang kamu temukan?” atau memilih insight yang benar. | Menghubungkan hasil dengan konsep dan menjelaskan pitfall.                      |
| 7\. Transfer       | Mencoba perubahan batas, data tambahan, atau misi lanjutan.        | Mengganti dataset fixture atau membuka tantangan bebas terkait.                 |

## 4.3 Struktur navigasi yang disarankan

| Area            | Peran                                                                          | Catatan                                                                        |
|-----------------|--------------------------------------------------------------------------------|--------------------------------------------------------------------------------|
| Home / Continue | Melanjutkan misi terakhir dan memperlihatkan satu rekomendasi misi berikutnya. | Jangan tampilkan dashboard kursus dengan daftar 18 bab sebagai elemen dominan. |
| Missions        | Kumpulan investigasi yang dikelompokkan menurut tema/kesulitan.                | Contoh: Memahami pelanggan, Menemukan tren penjualan, Menilai performa produk. |
| Explore Lab     | Sandbox bebas dengan seed dataset atau CSV milik pengguna.                     | Tidak ada jawaban benar/salah; ada schema, editor, hasil, saved query.         |
| Skill Map       | Peta kompetensi SQL yang menunjukkan konsep dan tingkat keyakinan.             | Bisa dibuka saat pengguna ingin belajar secara terstruktur.                    |
| My Work         | Menyimpan query, dataset, dan mini project di browser.                         | MVP dapat berupa daftar lokal sederhana.                                       |

## 4.4 Tata letak layar lab

Rekomendasi layout desktop: header tipis; bagian atas workspace menampilkan briefing misi; area utama dibagi menjadi panel data/mission, editor plus result, dan coach panel yang dapat dilipat. Jangan memaksa tiga panel tetap terbuka pada layar kecil.

| Zona UI                     | Isi utama                                                                           |
|-----------------------------|-------------------------------------------------------------------------------------|
| Header                      | Nama produk, judul misi / dataset aktif, status runtime, tombol reset dan simpan.   |
| Panel kiri — Mission & Data | Brief singkat, pertanyaan, daftar tabel, kolom, tipe, relasi, preview data.         |
| Panel tengah — SQL Lab      | Editor SQL, Run, Check, Format, hasil query, error marker, jumlah baris dan durasi. |
| Panel kanan — Coach         | Konsep yang relevan, common pitfall, hint bertingkat, feedback, pembahasan.         |
| Footer / progress strip     | Skill yang dilatih, status tantangan, dan navigasi misi sebelumnya/berikutnya.      |

## 4.5 Nada bahasa dan microcopy

- Gunakan bahasa eksplorasi: “Temukan”, “Uji dugaanmu”, “Apa yang berubah?”, “Coba pecah hasilnya”.

- Hindari bahasa yang menghakimi: “Salah total”, “Kamu gagal”, “Nilaimu buruk”.

- Untuk error SQL, tampilkan penyebab yang terdeteksi, lokasi/fragmen query jika tersedia, dan satu langkah pemeriksaan.

- Gunakan label “Misi”, “Investigasi”, “Lab”, “Temuan”, “Skill” lebih sering daripada “Bab”, “Ujian”, “Nilai”.

# 05. Spesifikasi fungsional

Prioritas: P0 = wajib untuk MVP; P1 = penting setelah alur utama stabil; P2 = pengembangan lanjutan. Requirement di bawah adalah rekomendasi produk.

| ID    | Fitur                 | Acceptance-level requirement                                                                   | Priority |
|-------|-----------------------|------------------------------------------------------------------------------------------------|----------|
| FR-01 | Home dan lanjutkan    | Pengguna dapat melanjutkan misi terakhir atau memulai misi pengantar tanpa membuat akun.       | P0       |
| FR-02 | Mission brief         | Setiap misi memuat konteks, pertanyaan, tujuan, dataset aktif, dan kriteria sukses.            | P0       |
| FR-03 | Schema explorer       | Pengguna dapat melihat tabel, nama kolom, tipe data, key/relasi, dan contoh baris.             | P0       |
| FR-04 | SQL editor            | Editor menerima multi-statement SQL, shortcut Ctrl/⌘+Enter, dan menampilkan status proses.     | P0       |
| FR-05 | Run query             | Query dieksekusi di SQLite dalam Web Worker; UI tidak boleh freeze.                            | P0       |
| FR-06 | Cancel dan reset      | Pengguna dapat menghentikan query yang melebihi batas dan mereset sandbox ke snapshot awal.    | P0       |
| FR-07 | Result viewer         | Menampilkan kolom, hasil, NULL, row count, durasi dan tanda pratinjau bila hasil dipotong.     | P0       |
| FR-08 | Guided check          | Misi memiliki tombol Periksa yang mengevaluasi hasil dan/atau state database.                  | P0       |
| FR-09 | Feedback              | Hasil pemeriksaan memberi diagnosis berdasarkan schema, isi, urutan dan aturan khusus tugas.   | P0       |
| FR-10 | Hint ladder           | Hint diberikan bertahap; membuka hint dicatat sebagai konteks bantuan, bukan hukuman.          | P0       |
| FR-11 | Pembahasan            | Solusi dan alasan dapat dibuka; status “mandiri” dibedakan dari “dengan bantuan”.              | P0       |
| FR-12 | Prediksi              | Misi tertentu meminta prediksi row count, grain, atau dampak klausa sebelum Run.               | P1       |
| FR-13 | Micro quiz            | Kuis 1–2 pertanyaan dipakai untuk konsep/pitfall; tidak memblokir akses misi.                  | P1       |
| FR-14 | Progress skill        | Menampilkan topik yang pernah dicoba, lulus mandiri, lulus dengan hint, atau perlu diulang.    | P0       |
| FR-15 | Draft autosave        | SQL editor dan misi aktif tersimpan otomatis di browser.                                       | P0       |
| FR-16 | Explore Lab           | Pengguna dapat menjalankan query di luar tantangan tanpa evaluator benar/salah.                | P0       |
| FR-17 | CSV import            | Pengguna dapat mengimpor CSV, memeriksa preview, delimiter, header dan tipe kolom.             | P1       |
| FR-18 | Workspace persistence | Database snapshot dan query tersimpan antar sesi di browser.                                   | P1       |
| FR-19 | CSV export            | Pengguna dapat mengekspor hasil query; formula injection pada nilai string harus dinetralkan.  | P1       |
| FR-20 | Saved queries         | Pengguna dapat menamai, menyimpan, membuka dan menghapus query.                                | P1       |
| FR-21 | Query history         | Menyimpan query terakhir, waktu, konteks dataset, status dan durasi secara lokal.              | P1       |
| FR-22 | Project / capstone    | Misi proyek menggabungkan beberapa skill dan meminta interpretasi insight, bukan hanya output. | P1       |
| FR-23 | Dataset variants      | Evaluator dapat menjalankan query pada fixture kedua/tersembunyi untuk menghindari hardcoding. | P0       |
| FR-24 | Keyboard and mobile   | Fungsi utama dapat digunakan dengan keyboard dan navigasi mobile yang layak.                   | P0       |
| FR-25 | Offline resilience    | Konten dan engine inti dapat dibuka ulang tanpa bergantung pada CDN pihak ketiga.              | P1       |
| FR-26 | Project portability   | Pengguna dapat mengekspor/mengimpor project lokal (query + dataset/snapshot).                  | P2       |
| FR-27 | Skill recommendations | Sistem merekomendasikan misi latihan berdasar skill yang belum stabil.                         | P2       |

## 5.1 Alur pengguna: misi terpandu

**1.** Pengguna membuka Home dan memilih “Mulai investigasi 5 menit”.

**2.** Halaman misi menampilkan pertanyaan, konteks, dan dataset yang tersedia.

**3.** Pengguna membuka schema dan melihat contoh isi tabel.

**4.** Pengguna mengetik query atau memuat contoh awal yang opsional.

**5.** Pengguna menjalankan query; result viewer menampilkan hasil dan metadata.

**6.** Pengguna menekan Periksa; evaluator menilai hasil dan memberi diagnosis.

**7.** Jika belum tepat, pengguna dapat meminta Hint 1, lalu Hint 2, tanpa harus membuka solusi.

**8.** Saat lulus, sistem memberi penjelasan mengapa hasil menjawab pertanyaan, mencatat skill dan bantuan, lalu menawarkan satu variasi/transfer task.

## 5.2 Alur pengguna: Explore Lab

**1.** Pengguna memilih dataset bawaan atau impor CSV.

**2.** Sistem memvalidasi file dan menampilkan preview, nama tabel, delimiter, header, dan tipe kolom.

**3.** Pengguna menjalankan query bebas; tidak ada pemeriksaan lulus/gagal.

**4.** Pengguna dapat melihat schema, menyimpan query, melihat riwayat, mengekspor hasil, atau mengembalikan database ke snapshot.

**5.** Jika ingin belajar dari aktivitasnya, pengguna dapat mengubah query menjadi “misi pribadi” atau membuka skill terkait.

# 06. Kurikulum dan desain misi

Gunakan 18 topik Ruang SQL sebagai peta kompetensi awal. Urutan konsep dipertahankan karena sudah cukup logis. Perubahan utama adalah cara penyajian: setiap topik dibingkai sebagai pertanyaan yang perlu dijawab dengan data, bukan sebagai bab yang harus dibaca.

| \#  | Fase     | Kompetensi                   | Pertanyaan/misi                                                             | Konsep inti                                     |
|-----|----------|------------------------------|-----------------------------------------------------------------------------|-------------------------------------------------|
| 01  | Dasar    | SELECT dan proyeksi          | Kolom apa yang benar-benar saya butuhkan?                                   | SELECT, FROM, alias, grain baris                |
| 02  | Dasar    | WHERE dan NULL               | Siapa yang memenuhi kondisi, dan siapa yang datanya belum tersedia?         | WHERE, operator, AND/OR, IS NULL                |
| 03  | Dasar    | DISTINCT, ORDER BY dan LIMIT | Apa daftar unik dan hasil teratas?                                          | DISTINCT, ORDER BY, ASC/DESC, LIMIT             |
| 04  | Dasar    | Ekspresi dan CASE            | Bagaimana mengelompokkan nilai menjadi label yang bermakna?                 | Ekspresi, CASE, WHEN, ELSE, AS                  |
| 05  | Analisis | Agregasi dan GROUP BY        | Produk mana yang paling sering muncul dan berapa omzetnya?                  | COUNT, SUM, AVG, GROUP BY                       |
| 06  | Analisis | HAVING                       | Kelompok mana yang memenuhi ambang tertentu?                                | WHERE vs HAVING, filter agregat                 |
| 07  | Analisis | INNER JOIN                   | Bagaimana menghubungkan transaksi dengan pelanggan?                         | JOIN, ON, key, multiplicity                     |
| 08  | Analisis | LEFT JOIN                    | Siapa yang belum pernah membeli?                                            | LEFT JOIN, unmatched row, NULL                  |
| 09  | Analisis | Subquery dan EXISTS          | Bagaimana mencari nilai di atas rata-rata atau entitas yang punya pasangan? | Scalar subquery, EXISTS, correlated query       |
| 10  | Analisis | CTE dengan WITH              | Bagaimana memecah analisis panjang menjadi langkah yang terbaca?            | WITH, CTE, staged query                         |
| 11  | Lanjutan | Window functions             | Bagaimana membuat ranking tanpa menghilangkan baris transaksi?              | OVER, PARTITION BY, RANK, ROW_NUMBER            |
| 12  | Lanjutan | UNION dan UNION ALL          | Bagaimana menggabungkan dua daftar data?                                    | UNION, UNION ALL, positional columns            |
| 13  | Lanjutan | Tanggal dan laporan bulanan  | Bagaimana mengubah transaksi harian menjadi tren bulanan?                   | strftime, date grouping, chronological order    |
| 14  | Praktik  | INSERT, UPDATE, DELETE       | Bagaimana memperbaiki atau menambah data dengan aman?                       | DML, WHERE, data mutation                       |
| 15  | Praktik  | DDL dan constraints          | Bagaimana mencegah data yang tidak valid sejak skema dibuat?                | CREATE TABLE, PK, NOT NULL, UNIQUE, CHECK, FK   |
| 16  | Praktik  | Transaksi                    | Bagaimana memastikan beberapa perubahan berhasil atau dibatalkan bersama?   | BEGIN, COMMIT, ROLLBACK                         |
| 17  | Praktik  | Indeks dan query plan        | Bagaimana SQLite mencari baris dan apa trade-off indeks?                    | CREATE INDEX, EXPLAIN QUERY PLAN                |
| 18  | Proyek   | Pelanggan prioritas          | Pelanggan mana yang paling penting berdasarkan omzet?                       | JOIN, SUM, GROUP BY, ORDER BY, tie-break, LIMIT |

## 6.1 Format standar setiap misi

| Elemen konten    | Aturan                                                                                            |
|------------------|---------------------------------------------------------------------------------------------------|
| Mission title    | Berorientasi pada pertanyaan/hasil, bukan nama sintaks saja.                                      |
| Story context    | 1–3 kalimat yang menjelaskan siapa membutuhkan jawaban dan mengapa.                               |
| Question         | Satu pertanyaan utama; hindari beberapa sasaran yang tidak berkaitan.                             |
| Dataset contract | Tabel, kolom, tipe, key, relasi, jumlah data kira-kira, dan anomali yang relevan.                 |
| Concept card     | Penjelasan 2–5 kalimat, satu contoh query, satu pitfall yang relevan.                             |
| Challenge        | Tugas yang menyatakan unit analisis, kolom hasil, kondisi, dan kebutuhan pengurutan bila penting. |
| Hint ladder      | Hint 1 konseptual; Hint 2 urutan klausa; Hint 3 fragmen SQL.                                      |
| Success contract | Definisi hasil yang benar: schema, row set, order, data state atau plan.                          |
| Debrief          | Mengapa solusi bekerja, apa yang sering salah, dan apa insight bisnisnya.                         |
| Transfer task    | Satu variasi untuk menguji apakah konsep dipahami, bukan dihafal.                                 |

## 6.2 Desain dataset

Dataset awal dapat mempertahankan konteks pelanggan/pesanan dari Ruang SQL agar perpindahan materi terasa konsisten. Dataset sumber saat ini berisi 5 pelanggan dan 7 pesanan; SQL Studio menggunakan 4 pelanggan dan 4 pesanan. Ukuran tersebut cocok untuk demonstrasi konsep, tetapi terlalu kecil untuk beberapa investigasi proyek.

Rekomendasi: buat satu dataset inti “toko kecil” dengan tabel pelanggan dan pesanan, 20–50 baris yang dirancang untuk pembelajaran, lalu sediakan fixture alternatif 100+ baris untuk pengujian evaluator. Tambahkan kasus yang sengaja relevan: pelanggan tanpa pesanan, beberapa pesanan per pelanggan, kota NULL, nilai transaksi seri, tanggal lintas bulan/tahun, dan beberapa nama/produk yang berulang. Data harus deterministik dan didokumentasikan.

- Jangan mengubah dataset dasar di tengah rangkaian tugas tanpa memberi versi yang jelas.

- Pisahkan data latihan yang terlihat dari fixture evaluator yang tidak langsung terlihat pengguna.

- Untuk latihan DML/DDL, jalankan pada salinan database yang bisa di-reset; jangan mengubah dataset sumber permanen.

# 07. Evaluasi jawaban, hint dan feedback

## 7.1 Prinsip evaluator

Evaluator harus memeriksa apakah query benar-benar menjawab pertanyaan. Jangan hanya memeriksa apakah hasil pada empat atau tujuh baris contoh kebetulan sama. Jangan pula memaksakan bentuk query tertentu kecuali struktur SQL itu memang tujuan pembelajaran (misalnya tugas CTE harus memakai WITH).

## 7.2 Lapisan evaluasi yang disarankan

| Lapisan             | Yang diuji                                                                           | Catatan                                                                  |
|---------------------|--------------------------------------------------------------------------------------|--------------------------------------------------------------------------|
| 1\. Eksekusi        | Query valid, selesai dalam batas waktu, tidak menghasilkan error.                    | Error dipisahkan dari jawaban yang sekadar belum cocok.                  |
| 2\. Result schema   | Nama kolom, jumlah kolom, urutan kolom, dan alias bila diminta.                      | Saat prompt tidak menentukan alias, nama kolom dapat dibuat tidak ketat. |
| 3\. Nilai dan baris | Nilai per kolom, NULL, tipe, multiplicity/duplikat.                                  | Bandingkan row set tanpa menghilangkan duplikat.                         |
| 4\. Ordering        | Urutan baris hanya dinilai bila tugas meminta ORDER BY atau urutan bermakna.         | Jangan menganggap urutan default SQLite sebagai kontrak.                 |
| 5\. Data variants   | Jalankan pada dua atau lebih fixture yang ekuivalen secara skema tetapi berbeda isi. | Mendeteksi hardcoding seperti SELECT 1 atau nilai yang diketik manual.   |
| 6\. State mutations | Periksa perubahan database setelah DML/DDL/transaksi.                                | Nilai state, bukan sekadar regex kata BEGIN/COMMIT.                      |
| 7\. Query plan      | Untuk tugas indeks, periksa rencana eksekusi dan pemakaian indeks.                   | Hindari klaim performa absolut dari dataset kecil.                       |

## 7.3 Aturan perbandingan hasil

- Bandingkan nama kolom bila spesifikasi tugas menyebut nama/alias yang harus ditampilkan; minimal selalu periksa jumlah dan urutan kolom.

- Bandingkan nilai NULL secara eksplisit dan jaga jumlah duplikat; jangan memakai Set yang menghapus multiplicity.

- Urutkan baris untuk perbandingan hanya jika hasil tidak diminta terurut. Untuk hasil terurut, bandingkan posisi per posisi.

- Normalisasi angka secara hati-hati: jangan menganggap teks "10" setara dengan angka 10; tentukan aturan tipe per kolom.

- Ambil result set yang dimaksud secara eksplisit. Untuk tugas multi-statement, misi menyatakan statement mana yang menghasilkan output penilaian.

- Untuk tugas perubahan data, gunakan database clone per attempt dan periksa state akhir setelah seluruh statement selesai.

## 7.4 Hint ladder

| Level                 | Tujuan                                                 | Contoh untuk LEFT JOIN                                                             |
|-----------------------|--------------------------------------------------------|------------------------------------------------------------------------------------|
| Hint 1 — arah pikir   | Mengarahkan model mental tanpa menyebut query lengkap. | “Kamu perlu mempertahankan semua pelanggan, termasuk yang belum punya pesanan.”    |
| Hint 2 — strategi     | Menyebut operasi atau bagian SQL yang relevan.         | “Mulai dari pelanggan, lalu LEFT JOIN ke pesanan. Periksa sisi pesanan yang NULL.” |
| Hint 3 — struktur     | Memberi kerangka dengan bagian yang belum lengkap.     | SELECT ... FROM pelanggan p LEFT JOIN pesanan o ON ... WHERE o.id IS NULL;         |
| Solution — pembahasan | Memperlihatkan query penuh plus alasan.                | Jelaskan mengapa LEFT JOIN dibutuhkan dan mengapa filter NULL berada di WHERE.     |

Sistem harus tetap mengizinkan membuka solusi. Hanya saja status hasil dicatat sebagai “lulus dengan solusi”, bukan “mandiri”. Ulangi tantangan pada fixture baru untuk mengubah status mastery.

## 7.5 Taksonomi feedback

| Situasi                     | Feedback yang diharapkan                                                                               |
|-----------------------------|--------------------------------------------------------------------------------------------------------|
| Syntax error                | Tunjukkan pesan SQLite dan bantu isolasi area query; jangan menebak penyebab yang belum terverifikasi. |
| Tabel/kolom tidak ditemukan | Tautkan nama yang tidak dikenal ke schema explorer dan sarankan memeriksa alias/penamaan.              |
| Kolom benar, baris salah    | Tunjukkan apakah terlalu banyak/sedikit baris, missing row, extra row, atau nilai yang berbeda.        |
| Hasil agregasi salah        | Minta pengguna memeriksa unit analisis, GROUP BY, COUNT(\*) vs COUNT(kolom), WHERE vs HAVING.          |
| Urutan salah                | Jelaskan bahwa output belum memiliki urutan yang dijamin atau arah ASC/DESC belum tepat.               |
| Lulus                       | Jelaskan mengapa hasil memenuhi pertanyaan dan konsep apa yang dipakai; tawarkan satu transfer task.   |

# 08. Data, runtime dan arsitektur teknis

## 8.1 Prinsip arsitektur

Untuk MVP, tetap gunakan browser-first dan local-first seperti kedua aplikasi sumber. Satu runtime SQL dipakai oleh misi terpandu dan Explore Lab. Konteks aplikasi menentukan bagaimana database diinisialisasi, disimpan, di-reset, dan dinilai.

| Komponen             | Tanggung jawab                                                           | Rekomendasi                                                         |
|----------------------|--------------------------------------------------------------------------|---------------------------------------------------------------------|
| UI shell             | Home, mission, lab, schema explorer, result viewer, coach.               | Komponen modular; layout responsif.                                 |
| Content registry     | Definisi misi, konsep, dataset, hint, solusi dan evaluator contract.     | JSON/TypeScript data terpisah dari UI.                              |
| SQL execution worker | Menjalankan SQL dan mengembalikan result set, errors, timing dan schema. | Web Worker; satu adapter SQLite yang versinya dipin.                |
| Evaluator            | Menjalankan query pengguna dan expected fixture pada clone database.     | Proses terpisah dari sesi utama; evaluasi pada fixture tersembunyi. |
| Local persistence    | Draft, progress, snapshots, saved queries, imported datasets.            | IndexedDB; localStorage untuk tema/pilihan kecil.                   |
| Export/import        | CSV result dan paket project.                                            | Validasi input, nama tabel/kolom, dan penanganan formula injection. |
| Telemetry            | Merekam event penggunaan bila disetujui.                                 | Minimal, transparan, tidak mengirim isi dataset pribadi.            |

## 8.2 Perilaku database per konteks

| Konteks           | Perilaku database                                                                                                                         | Tombol penting                        |
|-------------------|-------------------------------------------------------------------------------------------------------------------------------------------|---------------------------------------|
| Guided mission    | Mulai dari dataset snapshot yang diketahui. Sesi pengguna dapat berubah antar-run; evaluator memakai clone baru agar hasil dapat diulang. | Reset misi, jalankan, periksa.        |
| Practice task     | Satu attempt dimulai dari fixture bersih; beberapa statement dalam attempt yang sama boleh saling bergantung.                             | Run, Check, Reset attempt.            |
| Explore Lab       | Database aktif bertahan antar-query dan antar-sesi setelah tersimpan.                                                                     | Save, Reset database, Import, Export. |
| Hidden evaluation | Clone fixture terpisah untuk setiap skenario; tidak pernah mencemari sesi pengguna.                                                       | Tidak ada kontrol langsung di UI.     |

## 8.3 Persistence dan batas local-first

- IndexedDB menyimpan database snapshot (SQLite export bytes), query draft, saved query, progress, riwayat, dan metadata dataset.

- localStorage hanya untuk preferensi UI ringan seperti tema dan panel yang dibuka.

- Autosave editor saat input berubah dengan debounce; tampilkan status “Tersimpan” / “Menyimpan”.

- CSV yang diimpor tetap lokal pada browser. Jelaskan bahwa menghapus site data/browser storage akan menghapus proyek lokal kecuali pengguna mengekspornya.

- Tetapkan kebijakan ukuran data, jumlah proyek, dan kuota per proyek. Mulai dari batas file CSV 10 MB yang sudah ada, kemudian naikkan hanya setelah uji performa.

## 8.4 Data model konseptual

| Entity           | Field penting                                                                                    | Fungsi                                             |
|------------------|--------------------------------------------------------------------------------------------------|----------------------------------------------------|
| Mission          | id, title, story, prompt, difficulty, skill_tags, dataset_version, hints, solution, evaluator_id | Konten misi dan kontrak penilaian.                 |
| DatasetVersion   | id, schema, seed_sql/db_bytes, visible_fixture, hidden_fixtures, license/source_note             | Data yang konsisten untuk pengajaran dan evaluasi. |
| Attempt          | mission_id, query, status, hints_used, solution_opened, duration, result_summary, created_at     | Riwayat usaha dan sinyal mastery.                  |
| SkillProgress    | skill_id, attempts, independent_passes, assisted_passes, last_practiced, confidence              | Peta kemampuan, bukan sekadar completion count.    |
| WorkspaceProject | id, name, database_snapshot, imported_tables, created_at, updated_at                             | Proyek Explore Lab yang persisten.                 |
| SavedQuery       | id, project_id, title, sql, notes, created_at, updated_at                                        | Query yang dapat dibuka kembali.                   |
| QueryRun         | project_id, sql, dataset_id, status, rows_preview, duration, executed_at                         | Riwayat eksekusi terbatas.                         |

## 8.5 Data import dan export

- CSV import: deteksi delimiter; preview minimal 5–10 baris; header; nama kolom duplikat; tipe TEXT/INTEGER/REAL/TEXT date; nilai kosong menjadi NULL hanya bila dipilih/terkonfirmasi.

- Validasi: jumlah kolom konsisten, kutip seimbang, UTF-8/BOM, ukuran, nama tabel aman, dan konflik nama tabel. Jangan diam-diam mengubah data tanpa memperlihatkan hasil normalisasi.

- CSV export: ekspor keseluruhan result set atau hasil terbatas dengan peringatan. Netralisasi nilai string yang diawali karakter formula spreadsheet (=, +, -, @, tab, CR).

- Project export (P2): paket yang menyertakan snapshot database, daftar query, dan metadata; beri peringatan bahwa project dapat memuat data pribadi.

# 09. Non-functional requirements

| Kategori       | Persyaratan rekomendasi                                                                                       | Kriteria awal                                                               |
|----------------|---------------------------------------------------------------------------------------------------------------|-----------------------------------------------------------------------------|
| Reliability    | Query dijalankan di Worker; UI tetap responsif; Worker dapat dihentikan dan sesi dipulihkan.                  | Timeout awal 5 detik untuk misi; batas dapat disesuaikan oleh dataset.      |
| Performance    | Tampilkan hasil awal dengan cepat; batasi pratinjau dan ukuran output.                                        | Dataset latihan 20–500 baris terasa instan; preview maksimum 200–500 baris. |
| Security       | Tidak mengeksekusi SQL pengguna di server; jangan memberi akses Worker ke jaringan atau file system aplikasi. | Sandbox per misi/proyek; validasi import dan export.                        |
| Privacy        | Jelaskan bahwa data CSV diproses lokal; telemetry tidak mengirim isi query atau data tanpa persetujuan.       | Default tanpa akun dan tanpa upload data.                                   |
| Accessibility  | Keyboard focus, label, status aria-live, kontras, tabel yang bisa dibaca, bukan warna saja.                   | Navigasi utama dan editor dapat digunakan tanpa mouse.                      |
| Responsive     | Desktop first untuk editor, tetapi misi dan schema dapat dipakai di tablet/mobile.                            | Pada mobile, panel ditumpuk dan editor tetap dapat diubah ukurannya.        |
| Compatibility  | Nyatakan dukungan browser modern; pin versi SQLite/SQL.js dan uji fitur SQL yang diajarkan.                   | Uji Chrome, Edge, Firefox dan Safari versi modern.                          |
| Recoverability | Draft dan project autosave; reset eksplisit; ekspor project untuk backup.                                     | Reload tidak menghilangkan draft/proyek tersimpan.                          |

## 9.1 Keamanan dan keandalan khusus SQL

- Batas waktu eksekusi harus mematikan Worker, bukan membekukan UI; tampilkan pesan dan pilihan untuk reset.

- Batasi jumlah baris/byte yang dikirim ke UI, bukan hanya jumlah baris yang dirender.

- Gunakan snapshot/clone sehingga query DDL atau DML yang destruktif tidak mengubah dataset dasar misi.

- Hindari menyisipkan nama tabel/kolom yang berasal dari CSV ke SQL tanpa quoting identifier yang benar.

- Pin engine, WASM dan build asset; hindari ketergantungan CDN yang tidak dapat diakses dalam sesi belajar/offline.

- Jangan menganggap SQL.js sebagai server database produksi; jelaskan batasan SQLite, concurrency dan fungsi yang tidak tersedia.

# 10. Pengukuran keberhasilan

Angka berikut adalah hipotesis awal untuk pilot kecil, bukan benchmark industri. Setelah diuji dengan pengguna nyata, sesuaikan target berdasarkan baseline dan kelompok pengguna.

| Dimensi          | Metrik                                                                  | Target hipotesis pilot                               |
|------------------|-------------------------------------------------------------------------|------------------------------------------------------|
| Activation       | Persentase pengguna baru yang menjalankan query pertama.                | ≥ 70%                                                |
| First value      | Persentase pengguna yang menyelesaikan satu misi pengantar.             | ≥ 50%                                                |
| Learning quality | Persentase tantangan yang diselesaikan tanpa membuka solusi.            | Baseline dan tren naik; target awal ≥ 35%            |
| Transfer         | Pengguna yang lulus pada fixture/data variasi setelah misi utama.       | ≥ 30% dari pengguna yang lulus misi                  |
| Retention        | Pengguna yang kembali dalam 7 hari dan menjalankan misi/query lagi.     | ≥ 20%                                                |
| Workflow value   | Pengguna Explore Lab yang menyimpan query atau mengimpor dataset.       | Diukur sebagai sinyal adopsi, bukan syarat kelulusan |
| Reliability      | Eksekusi yang berakhir dengan error teknis/time-out di luar ekspektasi. | \< 2% pada fixture MVP                               |

## 10.1 Event minimum

- mission_opened, schema_viewed, query_run, query_error, query_cancelled.

- hint_opened (level), solution_opened, answer_checked, challenge_passed (mandiri/dibantu).

- transfer_attempted, transfer_passed, query_saved, csv_imported, csv_exported, project_reset.

Privasi: event analitik tidak perlu membawa raw CSV, seluruh hasil query, atau isi lengkap query SQL. Untuk MVP tanpa backend, metrik dapat dicatat lokal atau dikumpulkan hanya pada pilot dengan persetujuan eksplisit.

# 11. Acceptance criteria dan QA

## 11.1 Kriteria penerimaan MVP

- Pengguna dapat memulai misi pengantar tanpa akun dan melihat briefing serta schema dataset.

- Pengguna dapat menjalankan query SELECT, beberapa statement, dan query dengan error tanpa membekukan UI.

- Query dijalankan dalam Worker; timeout dapat membatalkan Worker dan aplikasi tetap bisa dipakai.

- Misi memiliki tombol Check, hint bertahap, solusi, dan pembahasan.

- Evaluator memeriksa nama/urutan kolom saat diminta, nilai, NULL, duplikasi, serta urutan bila ditentukan.

- Setiap misi inti diuji pada minimal dua fixture yang berbeda dan ekuivalen secara skema.

- Query/DDL/DML dalam misi tidak dapat merusak seed fixture permanen.

- Draft, modul terakhir, dan progres tersimpan setelah reload.

- Pengguna dapat berpindah ke Explore Lab dan menulis query tanpa status benar/salah.

- Pengguna dapat reset sandbox dengan tindakan eksplisit dan memperoleh kondisi awal yang terdokumentasi.

- UI memberi status yang bisa dibaca screen reader untuk proses, keberhasilan, error, dan pembatalan.

- Tidak ada data pribadi CSV yang dikirim keluar browser pada alur MVP.

## 11.2 Test matrix minimum

| Test area     | Kasus uji utama                                                                        | Hasil yang diharapkan                                             |
|---------------|----------------------------------------------------------------------------------------|-------------------------------------------------------------------|
| SELECT/result | Benar, alias salah, kolom ekstra, row duplikat, NULL.                                  | Evaluator membedakan mismatch sesuai kontrak.                     |
| Ordering      | Query tanpa ORDER BY dan tugas yang secara eksplisit meminta urutan.                   | Urutan hanya divalidasi untuk tugas yang memintanya.              |
| JOIN          | Pelanggan tanpa pesanan, nama duplikat, one-to-many.                                   | Evaluator menjaga grain dan multiplicity.                         |
| Aggregation   | GROUP BY tidak lengkap, COUNT(\*) vs COUNT(kolom), HAVING vs WHERE.                    | Feedback menunjuk konsep yang mungkin menjadi penyebab.           |
| Mutations     | INSERT/UPDATE/DELETE benar dan salah; tanpa WHERE; CREATE TABLE CHECK.                 | State diuji pada clone; reset mengembalikan seed.                 |
| Transaction   | BEGIN/COMMIT valid, ROLLBACK, query gagal di tengah transaksi.                         | State akhir sesuai instruksi; tak hanya cek regex.                |
| Import/export | Delimiter koma/titik koma/tab, kutipan, newline, BOM, header duplikat, formula string. | Data aman, preview benar, export netral.                          |
| Persistence   | Reload, tutup tab, kuota storage penuh, reset project.                                 | Draft dan project tersimpan atau memberi pesan penyimpanan gagal. |
| Performance   | Query lama, result set besar, cancel, Worker gagal.                                    | UI responsif, output terbatas, recovery tersedia.                 |
| Accessibility | Keyboard-only, screen reader status, zoom, mobile viewport.                            | Alur utama tetap dapat diselesaikan.                              |

## 11.3 Regression checks untuk dua implementasi sumber

- Pastikan default SQL Studio tidak lagi dimulai pada indeks LEFT JOIN.

- Pastikan mode pembelajaran tidak dapat mengubah dataset dasar secara permanen.

- Pastikan evaluator tidak menerima query yang hanya meniru output satu fixture.

- Pastikan nama kolom, ordering yang diminta, NULL dan duplicate rows diuji.

- Pastikan aktivitas DDL/transaksi dapat diperiksa berdasarkan state akhir, bukan hanya kata kunci di SQL.

- Pastikan tabel impor, query dan draft tidak hilang saat reload sesuai aturan persistence baru.

# 12. Roadmap, prioritas dan risiko

## 12.1 Tahapan delivery

| Tahap                | Fokus                                   | Output yang harus selesai                                                                                        |
|----------------------|-----------------------------------------|------------------------------------------------------------------------------------------------------------------|
| 0 — Foundation       | Merapikan runtime dan kontrak data.     | Satu worker adapter, clone/reset strategy, evaluator result schema + rows + order + fixtures, persistence dasar. |
| 1 — MVP Learning Lab | Mission-first core loop.                | Home, 6 misi awal, schema explorer, editor, run/check, hint ladder, feedback, progress skill lokal.              |
| 2 — Full SQL path    | Melengkapi 18 kompetensi.               | Semua topik, dataset inti plus fixture variasi, micro quiz, capstone, Explore Lab.                               |
| 3 — Data workflow    | Membawa kekuatan SQL Studio sepenuhnya. | CSV import/export, IndexedDB project snapshots, saved queries, history, project export/import.                   |
| 4 — Expansion        | Meningkatkan variasi dan retensi.       | Dataset tematik tambahan, rekomendasi skill, optional account sync, konten komunitas.                            |

## 12.2 Prioritas implementasi

| Prioritas | Pekerjaan                                                        | Alasan                                                                 |
|-----------|------------------------------------------------------------------|------------------------------------------------------------------------|
| P0        | Satu runtime + isolasi sandbox + reset.                          | Fondasi agar belajar dan eksperimen tidak saling merusak.              |
| P0        | Evaluator berlapis dan hidden fixture.                           | Tanpa ini, “benar” belum mencerminkan pemahaman yang dapat ditransfer. |
| P0        | Mission brief + schema + editor + hasil + hint.                  | Mewujudkan proposisi nilai dan learning loop.                          |
| P0        | Draft/progress lokal dan UX mobile/keyboard.                     | Membuat aplikasi dapat dipakai berulang.                               |
| P1        | CSV import, persistence DB, export, query history.               | Membawa workflow data dari SQL Studio.                                 |
| P1        | Seluruh 18 modul dan capstone.                                   | Mencakup kompetensi dari dasar sampai praktik.                         |
| P2        | Project package, cloud sync, dataset marketplace, tutor adaptif. | Ekspansi setelah nilai inti tervalidasi.                               |

## 12.3 Risiko dan mitigasi

| Risiko                               | Dampak                                                | Mitigasi                                                                          |
|--------------------------------------|-------------------------------------------------------|-----------------------------------------------------------------------------------|
| Terlalu banyak fitur sejak awal      | Pengalaman kompleks dan kehilangan fokus.             | Bangun core loop enam misi lebih dulu; feature gate CSV/history ke P1.            |
| Evaluator terlalu ketat              | Jawaban valid yang berbeda bentuk dianggap salah.     | Nilai semantik hasil; structural check hanya untuk konsep yang diminta.           |
| Evaluator terlalu longgar            | Hardcoding atau query salah lolos.                    | Hidden fixtures, row multiplicity, schema/order contract.                         |
| Data contoh terlalu kecil            | Tantangan bisa ditebak atau terlalu trivial.          | Visible sample kecil plus hidden fixture lebih kaya.                              |
| SQL execution macet                  | Pengguna kehilangan draft atau merasa aplikasi rusak. | Worker, timeout, cancel, autosave, recovery snapshot.                             |
| Pengguna merasa seperti kursus biasa | Engagement rendah meski konten banyak.                | Mission-first UX, problem framing, project terbuka, skill map sekunder.           |
| Ketergantungan CDN                   | Aplikasi gagal saat jaringan/asset terganggu.         | Bundle/self-host engine dan uji offline/resilience.                               |
| Browser storage terhapus             | Workspace lokal hilang.                               | Informasikan local-first, export backup, dan cloud sync sebagai tahap berikutnya. |

# 13. Rekomendasi akhir

## 13.1 Rekomendasi produk

Saya merekomendasikan untuk memakai Ruang SQL sebagai fondasi pedagogi dan SQL Studio sebagai fondasi interaksi data. Namun produk baru perlu lebih dari hasil penjumlahan keduanya: ia harus memiliki satu narasi aktivitas yang konsisten.

> **KEPUTUSAN TERPENTING**
> Jangan tampilkan tiga mode Belajar / Latihan / Workspace sebagai tiga dunia berbeda. Tampilkan satu Lab yang sama. Saat pengguna memilih Misi, aktifkan briefing, bantuan, evaluator dan progress. Saat pengguna memilih Explore, nonaktifkan penilaian dan buka workflow data bebas.

## 13.2 Lima hal yang sebaiknya tidak dikompromikan

**1.** Pengguna menjalankan query sejak menit pertama; teori datang pada saat dibutuhkan.

**2.** Satu editor dan satu pengalaman hasil query dipakai untuk semua konteks.

**3.** Setiap misi punya pertanyaan nyata, data yang masuk akal, dan interpretasi hasil.

**4.** Jawaban dinilai melalui hasil pada beberapa dataset, bukan pencocokan output tunggal.

**5.** Pengguna punya kendali: hint, solusi, reset, save, dan eksplorasi bebas.

## 13.3 Yang perlu diuji sebelum memperluas produk

- Apakah pemula memahami misi tanpa instruksi tambahan atau video onboarding?

- Apakah pengguna mengerti mengapa jawaban mereka belum cocok dari feedback evaluator?

- Apakah hint membantu pengguna maju tanpa membuat seluruh pengalaman berubah menjadi tutorial langkah demi langkah?

- Apakah pengguna kembali ke Explore Lab setelah menyelesaikan misi terpandu?

- Apakah mereka dapat memindahkan konsep ke fixture/data yang berbeda?

## 13.4 Keputusan yang masih perlu dikunci pemilik produk

| Keputusan             | Rekomendasi awal                                                    | Kapan dikunci                             |
|-----------------------|---------------------------------------------------------------------|-------------------------------------------|
| Nama dan positioning  | Ruang SQL — Interactive Learning Lab.                               | Sebelum desain visual final.              |
| Bahasa UI             | Bahasa Indonesia sebagai default; SQL keywords tetap berbahasa SQL. | MVP.                                      |
| Dialek SQL            | SQLite.                                                             | MVP; dokumentasikan fungsi khusus SQLite. |
| Akun dan sync         | Tanpa akun pada MVP; local-first.                                   | MVP.                                      |
| Batas CSV             | 10 MB awal, dinaikkan berdasar uji performa.                        | Sebelum fitur import rilis.               |
| AI tutor              | Tidak wajib MVP; hint berbasis konten dulu.                         | Setelah evaluator dan konten stabil.      |
| Target pengguna utama | Pemula dan analis pemula.                                           | Sebelum pilot.                            |

# Lampiran A. Contoh spesifikasi misi

## Misi: Siapa pelanggan yang belum membeli?

| Atribut         | Definisi                                                                                                                              |
|-----------------|---------------------------------------------------------------------------------------------------------------------------------------|
| Story           | Tim toko ingin menghubungi pelanggan yang sudah terdaftar tetapi belum pernah melakukan pembelian.                                    |
| Pertanyaan      | Tampilkan nama pelanggan yang tidak memiliki pesanan.                                                                                 |
| Skill utama     | LEFT JOIN, relasi key, NULL, filtering.                                                                                               |
| Tabel           | pelanggan(id, nama, kota); pesanan(id, pelanggan_id, produk, total, tanggal).                                                         |
| Unit analisis   | Satu baris per pelanggan yang tidak memiliki pasangan pesanan.                                                                        |
| Output contract | Satu kolom bernama nama; hanya pelanggan tanpa pesanan; urutan tidak diwajibkan kecuali disebut dalam instruksi.                      |
| Pitfall         | Menggunakan INNER JOIN akan menghilangkan pelanggan tanpa pasangan. Menaruh filter sisi kanan di WHERE dapat mengubah efek LEFT JOIN. |
| Hint 1          | Mulai dari semua pelanggan, termasuk pelanggan yang mungkin tidak punya baris di pesanan.                                             |
| Hint 2          | Gunakan LEFT JOIN berdasarkan pelanggan.id = pesanan.pelanggan_id; kemudian cari baris tanpa pasangan.                                |
| Hint 3          | Periksa kolom pesanan yang tidak mungkin NULL pada baris asli dengan IS NULL.                                                         |
| Solution        | SELECT p.nama FROM pelanggan p LEFT JOIN pesanan o ON p.id = o.pelanggan_id WHERE o.id IS NULL;                                       |
| Debrief         | LEFT JOIN mempertahankan sisi kiri. Nilai NULL di sisi pesanan menandakan tidak ada pasangan.                                         |
| Transfer        | Jalankan pada fixture lain yang menambah pelanggan baru tanpa pesanan dan beberapa pelanggan dengan lebih dari satu pesanan.          |

## Contoh feedback evaluator

| Hasil attempt                                                        | Feedback                                                                                                                              |
|----------------------------------------------------------------------|---------------------------------------------------------------------------------------------------------------------------------------|
| Pengguna memakai INNER JOIN                                          | “Query berhasil, tetapi pelanggan tanpa pasangan tidak muncul. Gunakan LEFT JOIN agar seluruh pelanggan tetap dipertahankan.”         |
| Pengguna memakai LEFT JOIN tetapi tidak memfilter NULL               | “Hasil masih memuat pelanggan yang sudah punya pesanan. Tambahkan kondisi untuk mendeteksi tidak adanya pasangan dari tabel pesanan.” |
| Pengguna menggunakan alias kolom berbeda saat alias tidak diwajibkan | Lulus, karena kontrak tidak mengharuskan alias khusus.                                                                                |
| Pengguna memakai query hardcoded nama tertentu                       | Gagal pada fixture kedua; feedback menjelaskan bahwa query harus bekerja saat pelanggan berubah.                                      |
| Pengguna lulus setelah Hint 2                                        | Status: Lulus dengan bantuan. Berikan satu transfer task untuk membuktikan pemahaman.                                                 |

# Lampiran B. Basis analisis dan batasan

Dokumen ini didasarkan pada dua file HTML yang diunggah dalam percakapan ini: SQLStudio.html dan ruangSQL.html. Evaluasi mencakup struktur UI, konten kurikulum, logika interaksi, penggunaan localStorage, pengelolaan Worker/SQLite, pemeriksaan jawaban, dan alur impor/ekspor yang terlihat di kode sumber.

Tidak dilakukan pengujian browser end-to-end terhadap kedua aplikasi. Karena itu, catatan yang merujuk pada perilaku runtime merupakan pembacaan statis atas kode dan sebaiknya dikonfirmasi melalui smoke test di browser sebelum implementasi. Dokumen ini tidak mengasumsikan adanya backend, akun, telemetri server, atau kemampuan yang tidak tampak dalam sumber.

| Sumber         | Cakupan yang dipakai                                                                                                                                                                 |
|----------------|--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------|
| SQLStudio.html | Mode Belajar/Latihan/Workspace; 12 tema SQL; worker SQL.js; seed customers/orders; CSV import/export; query history; progress dan mode storage.                                      |
| ruangSQL.html  | 18 modul; fase Dasar/Analisis/Lanjutan/Praktik/Proyek; seed pelanggan/pesanan; quiz, hint, solution; query evaluator; Worker dan timeout; draft, progress, module dan theme storage. |
