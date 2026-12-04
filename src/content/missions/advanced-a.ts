import type { Mission } from '../types';

/**
 * Misi lanjutan A (topik 07–12, §06 kurikulum). Semua misi memakai toko yang
 * sama: pertanyaannya berubah, datanya tidak. Solusi harus tetap benar di
 * fixture tersembunyi, jadi tidak boleh ada id, nama, atau nominal yang
 * ditulis manual.
 */

export const ADVANCED_A_MISSIONS: Mission[] = [
  {
    id: 'm07',
    order: 7,
    phase: 'analisis',
    title: 'Bagaimana menghubungkan pesanan dengan pelanggan?',
    skillIds: ['inner-join'],
    difficulty: 2,
    story:
      'Laporan penjualan mingguan hanya berisi id pelanggan, sehingga tidak bisa dibaca pemilik toko. Ia ingin melihat nama pembeli di samping setiap pesanan.',
    question:
      'Pesanan apa saja yang dibuat, dan siapa nama pelanggannya bila diurutkan dari id pesanan?',
    goal: 'Satu baris per pesanan, berisi id pesanan, nama pelanggan, produk, dan total.',
    datasetId: 'toko-kecil@1',
    concept: {
      body:
        'Tabel pesanan hanya menyimpan pelanggan_id, bukan nama orangnya. JOIN ... ON ... mencocokkan kunci di dua tabel, lalu menggabungkan kolomnya ke dalam satu baris hasil. Dari sisi pesanan hubungannya satu-ke-satu: setiap pesanan hanya milik satu pelanggan, sehingga jumlah baris tetap sama dengan jumlah pesanan.',
      exampleSql:
        'SELECT p.nama, o.produk FROM pesanan o JOIN pelanggan p ON p.id = o.pelanggan_id;',
      pitfall:
        'Lupa menulis ON membuat SQLite mencocokkan setiap pesanan dengan setiap pelanggan. Hasilnya membengkak menjadi perkalian jumlah baris, dan tidak ada pesan error yang memperingatkanmu.',
    },
    challenge: {
      bullets: [
        'Unit analisis: satu baris per pesanan.',
        'Kolom hasil: pesanan_id, nama, produk, total.',
        'Urutan hasil: pesanan_id menaik.',
        'Setiap pesanan muncul tepat satu kali; tidak ada baris kembar.',
      ],
      requiredColumns: ['pesanan_id', 'nama', 'produk', 'total'],
      expectColumnNames: false,
    },
    hints: [
      'Nama pelanggan tidak ada di tabel pesanan. Kamu perlu mengambilnya dari tabel lain lewat kunci yang sama.',
      'Mulai dari pesanan, lalu hubungkan ke pelanggan dengan ON yang menyamakan id pelanggan dan pelanggan_id. Beri alias tabel agar kolomnya mudah ditulis.',
      'FROM pesanan o JOIN pelanggan p ON o.pelanggan_id = ... — lengkapi ON, pilih empat kolom, lalu urutkan berdasarkan id pesanan.',
    ],
    solutionSql: `SELECT o.id AS pesanan_id, p.nama, o.produk, o.total
FROM pesanan o
JOIN pelanggan p ON p.id = o.pelanggan_id
ORDER BY o.id`,
    debrief:
      'JOIN membaca dua tabel dan menyatukannya berdasarkan kunci, bukan berdasarkan urutan baris. Yang biasanya salah adalah menebak kolom penghubung: di sini pelanggan.id berpasangan dengan pesanan.pelanggan_id, bukan dengan pesanan.id. Untuk toko, jawaban ini mengubah daftar id menjadi laporan yang bisa dibaca siapa saja tanpa membuka tabel pelanggan.',
    transfer: {
      prompt:
        'Dengan pola yang sama, hitung jumlah pesanan untuk setiap kota pelanggan, urut dari kota paling ramai.',
    },
    eval: {
      solutionSql: `SELECT o.id AS pesanan_id, p.nama, o.produk, o.total
FROM pesanan o
JOIN pelanggan p ON p.id = o.pelanggan_id
ORDER BY o.id`,
      fixtures: { visible: 'visible', hidden: ['hidden-a', 'hidden-b'] },
      columns: {
        count: 4,
        names: ['pesanan_id', 'nama', 'produk', 'total'],
        expectNames: false,
      },
      order: 'required',
      resultSelection: 'last-with-columns',
    },
    quiz: {
      question: 'Apa yang terjadi kalau bagian ON pada JOIN dihilangkan?',
      options: [
        'Setiap pesanan berpasangan dengan setiap pelanggan, sehingga barisnya berlipat',
        'Query ditolak karena JOIN selalu butuh ON',
        'SQLite memakai id yang namanya sama secara otomatis',
      ],
      correct: 0,
      explain:
        'Tanpa ON, SQLite memakai gabungan penuh antar tabel. Jumlah baris menjadi jumlah pesanan dikali jumlah pelanggan, dan hasilnya tidak lagi mewakili satu pesanan.',
    },
  },

  {
    id: 'm08',
    order: 8,
    phase: 'analisis',
    title: 'Siapa pelanggan yang belum pernah membeli?',
    skillIds: ['left-join'],
    difficulty: 2,
    story:
      'Pemilik toko menyiapkan kampanye untuk orang yang sudah mendaftar tetapi belum pernah bertransaksi. Ia butuh daftar nama mereka, bukan seluruh basis pelanggan.',
    question:
      'Pelanggan mana yang belum pernah membuat satu pun pesanan?',
    goal: 'Hanya pelanggan tanpa pesanan; kolom pelanggan_id dan nama.',
    datasetId: 'toko-kecil@1',
    concept: {
      body:
        'LEFT JOIN mempertahankan semua baris dari tabel kiri walaupun tidak ada pasangannya di tabel kanan. Baris yang tidak bertemu pasangan akan berisi NULL pada kolom tabel kanan. Pola LEFT JOIN lalu WHERE kolom_kanan IS NULL adalah cara baku mencari "siapa yang tidak punya pasangan".',
      exampleSql:
        'SELECT p.nama, o.id FROM pelanggan p LEFT JOIN pesanan o ON o.pelanggan_id = p.id;',
      pitfall:
        'Menaruh syarat pada tabel kanan di WHERE, misalnya WHERE o.total > 100000, membuang baris yang kolomnya NULL. LEFT JOIN berubah perilaku seperti INNER JOIN dan pelanggan tanpa pesanan hilang dari hasil.',
    },
    challenge: {
      bullets: [
        'Unit analisis: satu baris per pelanggan yang belum pernah memesan.',
        'Kolom hasil: pelanggan_id, nama.',
        'Kondisi: pelanggan tidak punya satu pun baris di tabel pesanan.',
        'Urutan hasil: pelanggan_id menaik.',
        'Deteksi ketiadaan lewat NULL, bukan lewat hitungan.',
      ],
      requiredColumns: ['pelanggan_id', 'nama'],
      expectColumnNames: false,
    },
    hints: [
      'Kamu mencari pelanggan yang tidak punya pasangan di tabel pesanan, tetapi tetap harus muncul.',
      'Jadikan pelanggan sebagai tabel kiri, hubungkan ke pesanan dengan LEFT JOIN, lalu saring baris yang kolom pesanannya kosong.',
      'SELECT p.id AS pelanggan_id, p.nama FROM pelanggan p LEFT JOIN pesanan o ON ... WHERE o.id ...',
    ],
    solutionSql: `SELECT p.id AS pelanggan_id, p.nama
FROM pelanggan p
LEFT JOIN pesanan o ON o.pelanggan_id = p.id
WHERE o.id IS NULL
ORDER BY p.id`,
    debrief:
      'LEFT JOIN menahan baris pelanggan walau pasangannya tidak ada, dan IS NULL menandai baris yang tidak bertemu. Kesalahan tersering adalah memindahkan syarat tabel kanan ke WHERE sehingga pelanggan tanpa pesanan ikut tersaring. Di data latihan ada empat orang seperti ini; di toko lain jumlahnya berbeda, jadi daftarnya harus dihasilkan query, bukan ditulis manual.',
    transfer: {
      prompt:
        'Cari pelanggan yang punya pesanan, tetapi tidak punya satu pun pesanan dengan total di atas 100000.',
    },
    eval: {
      solutionSql: `SELECT p.id AS pelanggan_id, p.nama
FROM pelanggan p
LEFT JOIN pesanan o ON o.pelanggan_id = p.id
WHERE o.id IS NULL
ORDER BY p.id`,
      fixtures: { visible: 'visible', hidden: ['hidden-a', 'hidden-b'] },
      columns: { count: 2, names: ['pelanggan_id', 'nama'], expectNames: false },
      order: 'required',
      resultSelection: 'last-with-columns',
    },
    quiz: {
      question:
        'Pada LEFT JOIN, ke mana syarat "total pesanan lebih dari 100000" sebaiknya diletakkan agar pelanggan tanpa pesanan tetap muncul?',
      options: [
        'Di dalam ON, karena WHERE akan membuang baris yang kolomnya NULL',
        'Di WHERE, karena semua syarat harus berada di WHERE',
        'Di ORDER BY, karena syarat pada tabel kanan tidak boleh difilter',
      ],
      correct: 0,
      explain:
        'Syarat di ON hanya memengaruhi pasangan yang dicocokkan; baris kiri tetap dipertahankan. Syarat di WHERE menyaring hasil akhir, termasuk baris berisi NULL.',
    },
  },

  {
    id: 'm09',
    order: 9,
    phase: 'analisis',
    title: 'Pelanggan mana yang punya pesanan di atas rata-rata?',
    skillIds: ['subquery-exists'],
    difficulty: 3,
    story:
      'Pemilik toko ingin tahu siapa yang pernah membeli di atas rata-rata, karena mereka kandidat untuk penawaran produk premium. Rata-ratanya harus dihitung dari seluruh pesanan, bukan dari tiap pelanggan.',
    question:
      'Pelanggan mana yang punya setidaknya satu pesanan di atas rata-rata total pesanan?',
    goal: 'Satu baris per pelanggan yang lolos; kolom pelanggan_id dan nama.',
    datasetId: 'toko-kecil@1',
    concept: {
      body:
        'Subquery adalah query di dalam query. Scalar subquery mengembalikan satu angka sehingga bisa dipakai dalam perbandingan, sedangkan EXISTS hanya memeriksa ada atau tidaknya baris dan berhenti pada temuan pertama. Correlated subquery merujuk kolom dari query luar, jadi ia dijalankan untuk setiap baris luar — di sinilah EXISTS bisa menyaring pelanggan tanpa perlu menggabungkan hasilnya.',
      exampleSql:
        'SELECT nama FROM pelanggan WHERE id IN (SELECT pelanggan_id FROM pesanan);',
      pitfall:
        'Membandingkan total dengan AVG(total) di query yang sama tanpa subquery membuat baris dan agregat bercampur. Rata-rata harus dihitung di subquery tersendiri agar perbandingannya per baris.',
    },
    challenge: {
      bullets: [
        'Unit analisis: satu baris per pelanggan yang lolos.',
        'Kolom hasil: pelanggan_id, nama.',
        'Ambang: total pesanan lebih besar dari rata-rata total seluruh pesanan (bukan sama dengan).',
        'Cukup satu pesanan yang lolos; pelanggan dengan banyak pesanan tidak muncul berkali-kali.',
        'Urutan baris bebas; hasil boleh tampil dalam urutan apa pun.',
      ],
      requiredColumns: ['pelanggan_id', 'nama'],
      expectColumnNames: false,
    },
    hints: [
      'Rata-rata itu satu angka yang harus dihitung terpisah dari daftar pesanan yang sedang diperiksa.',
      'Kamu bisa memeriksa keberadaan pesanan yang lolos dengan EXISTS, lalu membandingkan total pesanan itu dengan subquery AVG di dalamnya.',
      'WHERE EXISTS (SELECT 1 FROM pesanan o WHERE o.pelanggan_id = p.id AND o.total > ... ) — isi bagian perbandingannya.',
    ],
    solutionSql: `SELECT p.id AS pelanggan_id, p.nama
FROM pelanggan p
WHERE EXISTS (
  SELECT 1
  FROM pesanan o
  WHERE o.pelanggan_id = p.id
    AND o.total > (SELECT AVG(total) FROM pesanan)
)
ORDER BY p.id`,
    debrief:
      'EXISTS menjawab "apakah ada", bukan "berapa banyak", sehingga satu pelanggan tetap satu baris walaupun punya beberapa pesanan di atas rata-rata. Kesalahan yang sering muncul adalah menaruh AVG di SELECT utama lalu membandingkan per baris, atau memakai IN tanpa memperhatikan bahwa subquery harus menghitung ulang rata-rata. Bagi toko, daftar ini memisahkan pembeli biasa dari pembeli bernominal besar tanpa perlu mengubah data apa pun.',
    transfer: {
      prompt:
        'Cari pelanggan yang total belanjanya di atas rata-rata total belanja seluruh pelanggan yang pernah membeli.',
    },
    eval: {
      solutionSql: `SELECT p.id AS pelanggan_id, p.nama
FROM pelanggan p
WHERE EXISTS (
  SELECT 1
  FROM pesanan o
  WHERE o.pelanggan_id = p.id
    AND o.total > (SELECT AVG(total) FROM pesanan)
)
ORDER BY p.id`,
      fixtures: { visible: 'visible', hidden: ['hidden-a', 'hidden-b'] },
      columns: { count: 2, names: ['pelanggan_id', 'nama'], expectNames: false },
      order: 'any',
      resultSelection: 'last-with-columns',
    },
    quiz: {
      question:
        'Kenapa EXISTS lebih aman daripada JOIN ke pesanan untuk pertanyaan "siapa yang punya pesanan di atas rata-rata"?',
      options: [
        'EXISTS berhenti pada kecocokan pertama, jadi pelanggan dengan banyak pesanan tetap muncul satu kali',
        'EXISTS selalu lebih cepat karena tidak membaca tabel pesanan',
        'EXISTS mengabaikan NULL sehingga rata-rata berubah',
      ],
      correct: 0,
      explain:
        'EXISTS hanya memeriksa keberadaan baris. JOIN akan mengembalikan satu baris untuk setiap pesanan yang cocok, sehingga pelanggan yang sama muncul berulang.',
    },
  },

  {
    id: 'm10',
    order: 10,
    phase: 'analisis',
    title: 'Pelanggan mana yang belanjanya di atas rata-rata?',
    skillIds: ['cte-with'],
    difficulty: 3,
    story:
      'Rapat akhir kuartal membahas pelanggan bernominal besar. Tim perlu satu daftar pelanggan yang total belanjanya melewati rata-rata pelanggan lain, dihitung dari data yang sama.',
    question:
      'Pelanggan mana yang total belanjanya di atas rata-rata total belanja pelanggan lain?',
    goal: 'Kolom pelanggan_id, nama, dan total_omzet; hanya pelanggan dengan total_omzet di atas rata-rata.',
    datasetId: 'toko-kecil@1',
    concept: {
      body:
        'WITH memberi nama pada hasil query sementara, sehingga langkah berikutnya bisa membacanya seperti tabel biasa. CTE tidak menyimpan data; ia hanya membuat query bertingkat lebih mudah dibaca dan diuji bagian per bagian. Karena CTE bisa dirujuk lebih dari sekali, hasil yang sama dapat dipakai untuk menampilkan daftar sekaligus menghitung rata-ratanya.',
      exampleSql: `WITH jumlah AS (
  SELECT pelanggan_id, COUNT(*) AS n
  FROM pesanan
  GROUP BY pelanggan_id
)
SELECT * FROM jumlah WHERE n > 1;`,
      pitfall:
        'Memakai alias agregat di WHERE pada query yang sama tidak bisa, karena WHERE berjalan sebelum SELECT. Di CTE penyaringan itu sah: alias sudah menjadi kolom biasa pada langkah berikutnya. Perhatikan juga rata-rata yang dibandingkan harus rata-rata per pelanggan, bukan rata-rata per pesanan.',
    },
    challenge: {
      bullets: [
        'Unit analisis: satu baris per pelanggan yang punya pesanan dan lolos ambang.',
        'Kolom hasil: pelanggan_id, nama, total_omzet.',
        'Langkah: agregasi omzet per pelanggan lebih dulu, baru dibandingkan dengan rata-ratanya.',
        'Ambang: total_omzet lebih besar dari rata-rata total_omzet seluruh pelanggan yang punya pesanan.',
        'Pelanggan tanpa pesanan tidak masuk hitungan rata-rata maupun hasil.',
        'Urutan hasil: total_omzet menurun, lalu pelanggan_id menaik bila totalnya seri.',
      ],
      requiredColumns: ['pelanggan_id', 'nama', 'total_omzet'],
      expectColumnNames: true,
    },
    hints: [
      'Analisis ini dua langkah: hitung omzet per pelanggan, baru bandingkan dengan rata-rata langkah pertama.',
      'Simpan langkah pertama sebagai CTE bernama omzet, lalu baca omzet dua kali di query utama: sekali untuk AVG, sekali untuk daftar.',
      'WITH omzet AS (SELECT ... SUM(o.total) AS total_omzet FROM ... GROUP BY ...) SELECT ... FROM omzet WHERE total_omzet > (SELECT ... FROM omzet)',
    ],
    solutionSql: `WITH omzet AS (
  SELECT p.id AS pelanggan_id, p.nama, SUM(o.total) AS total_omzet
  FROM pelanggan p
  JOIN pesanan o ON o.pelanggan_id = p.id
  GROUP BY p.id, p.nama
)
SELECT pelanggan_id, nama, total_omzet
FROM omzet
WHERE total_omzet > (SELECT AVG(total_omzet) FROM omzet)
ORDER BY total_omzet DESC, pelanggan_id ASC`,
    debrief:
      'CTE memisahkan dua grain yang berbeda: satu baris per pelanggan pada langkah pertama, lalu perbandingan antar pelanggan pada langkah kedua. Kesalahan umum adalah memakai AVG(total) dari tabel pesanan, yang menghasilkan rata-rata per transaksi dan bukan per pelanggan, sehingga ambangnya terlalu rendah. Bagi toko, daftar ini menunjukkan siapa yang menopang omzet dan layak mendapat perhatian khusus.',
    transfer: {
      prompt:
        'Dengan pola dua langkah yang sama, cari produk yang total omzetnya di atas rata-rata omzet seluruh produk.',
    },
    eval: {
      solutionSql: `WITH omzet AS (
  SELECT p.id AS pelanggan_id, p.nama, SUM(o.total) AS total_omzet
  FROM pelanggan p
  JOIN pesanan o ON o.pelanggan_id = p.id
  GROUP BY p.id, p.nama
)
SELECT pelanggan_id, nama, total_omzet
FROM omzet
WHERE total_omzet > (SELECT AVG(total_omzet) FROM omzet)
ORDER BY total_omzet DESC, pelanggan_id ASC`,
      fixtures: { visible: 'visible', hidden: ['hidden-a', 'hidden-b'] },
      columns: {
        count: 3,
        names: ['pelanggan_id', 'nama', 'total_omzet'],
        expectNames: true,
      },
      order: 'required',
      resultSelection: 'last-with-columns',
      structural: { requireTokens: ['with'] },
    },
  },

  {
    id: 'm11',
    order: 11,
    phase: 'lanjutan',
    title: 'Bagaimana memeringkat pesanan di tiap pelanggan?',
    skillIds: ['window-fungsi'],
    difficulty: 3,
    story:
      'Tim layanan ingin menghubungi pelanggan berdasarkan pesanan terbesarnya, tetapi tetap perlu melihat semua pesanan untuk konteks. Mereka butuh peringkat tanpa kehilangan baris.',
    question:
      'Bagaimana memberi peringkat pada setiap pesanan di dalam pelanggannya berdasarkan total?',
    goal: 'Semua pesanan tetap tampil, masing-masing dengan kolom peringkat di dalam pelanggannya.',
    datasetId: 'toko-kecil@1',
    concept: {
      body:
        'Window function menghitung tanpa meruntuhkan baris: setiap baris tetap ada dan membawa hasil hitungannya sendiri. OVER (PARTITION BY ...) membagi baris menjadi kelompok, dan ORDER BY di dalam OVER menentukan arah peringkat. RANK memberi nomor yang sama pada angka seri lalu melompati nomor berikutnya, sedangkan ROW_NUMBER selalu memberi nomor berbeda.',
      exampleSql:
        'SELECT produk, total, ROW_NUMBER() OVER (ORDER BY total DESC) AS urutan FROM pesanan;',
      pitfall:
        'Peringkat tidak bisa disaring di WHERE karena window dihitung setelah WHERE. Untuk mengambil peringkat tertentu, bungkus query dengan CTE atau subquery, lalu saring di query luar.',
    },
    challenge: {
      bullets: [
        'Unit analisis: satu baris per pesanan; tidak ada baris yang hilang.',
        'Kolom hasil: pesanan_id, pelanggan_id, total, peringkat.',
        'Peringkat dihitung ulang untuk setiap pelanggan, dari total terbesar ke terkecil.',
        'Pesanan dengan total sama dalam satu pelanggan mendapat peringkat yang sama.',
        'Urutan hasil: pelanggan_id menaik, lalu peringkat menaik, lalu pesanan_id menaik.',
      ],
      requiredColumns: ['pesanan_id', 'pelanggan_id', 'total', 'peringkat'],
      expectColumnNames: false,
    },
    hints: [
      'Kamu tidak ingin menggabungkan baris. Kamu ingin menambahkan satu kolom hitungan ke setiap baris yang sudah ada.',
      'Pakai fungsi peringkat dengan OVER, isi PARTITION BY pelanggan_id, dan arahkan ORDER BY total menurun di dalam OVER.',
      'RANK() OVER (PARTITION BY o.pelanggan_id ORDER BY ... DESC) AS peringkat — lengkapi kolom dan pengurutan luarnya.',
    ],
    solutionSql: `SELECT o.id AS pesanan_id, o.pelanggan_id, o.total,
       RANK() OVER (PARTITION BY o.pelanggan_id ORDER BY o.total DESC) AS peringkat
FROM pesanan o
ORDER BY o.pelanggan_id ASC, peringkat ASC, pesanan_id ASC`,
    debrief:
      'PARTITION BY memulai ulang peringkat untuk setiap pelanggan, sementara ORDER BY di dalam OVER hanya mengatur urutan hitungan, bukan urutan hasil. Kesalahan yang sering terjadi adalah memakai GROUP BY lalu kehilangan detail pesanan, atau lupa tie-break di ORDER BY luar sehingga dua baris seri bisa bertukar posisi. Bagi toko, peringkat per pelanggan memudahkan melihat pembeli dengan transaksi terbesar tanpa membuang riwayat transaksi lainnya.',
    transfer: {
      prompt:
        'Tampilkan hanya pesanan terbesar milik setiap pelanggan, lengkap dengan namanya.',
    },
    eval: {
      solutionSql: `SELECT o.id AS pesanan_id, o.pelanggan_id, o.total,
       RANK() OVER (PARTITION BY o.pelanggan_id ORDER BY o.total DESC) AS peringkat
FROM pesanan o
ORDER BY o.pelanggan_id ASC, peringkat ASC, pesanan_id ASC`,
      fixtures: { visible: 'visible', hidden: ['hidden-a', 'hidden-b'] },
      columns: {
        count: 4,
        names: ['pesanan_id', 'pelanggan_id', 'total', 'peringkat'],
        expectNames: false,
      },
      order: 'required',
      resultSelection: 'last-with-columns',
    },
    quiz: {
      question: 'Kenapa GROUP BY tidak cocok untuk kebutuhan misi ini?',
      options: [
        'GROUP BY meruntuhkan baris menjadi satu per pelanggan, padahal semua pesanan harus tetap tampil',
        'GROUP BY tidak bisa dipakai bersama ORDER BY',
        'GROUP BY tidak mengenal kolom total',
      ],
      correct: 0,
      explain:
        'GROUP BY mengubah grain menjadi satu baris per kelompok. Window function mempertahankan grain asli dan hanya menambah kolom hitungan.',
    },
  },

  {
    id: 'm12',
    order: 12,
    phase: 'lanjutan',
    title: 'Bagaimana menggabungkan dua daftar pelanggan?',
    skillIds: ['union'],
    difficulty: 2,
    story:
      'Dua kampanye berjalan bersamaan: menyapa pelanggan yang belum pernah membeli, dan mengucapkan terima kasih kepada yang baru membeli sekali. Tim ingin satu daftar dengan penanda kelompok.',
    question:
      'Bagaimana menggabungkan pelanggan tanpa pesanan dan pelanggan dengan tepat satu pesanan ke satu daftar berlabel?',
    goal: 'Kolom pelanggan_id, nama, kelompok; label "Belum pernah membeli" atau "Sekali membeli".',
    datasetId: 'toko-kecil@1',
    concept: {
      body:
        'UNION menumpuk hasil dua query secara vertikal; jumlah dan urutan kolom harus sama, dan nama kolom mengikuti query pertama. UNION membuang baris kembar, sedangkan UNION ALL mempertahankan semuanya dan lebih murah karena tidak perlu memeriksa duplikat. Menambahkan kolom label membuat asal setiap baris tetap jelas setelah kedua daftar disatukan.',
      exampleSql: `SELECT nama FROM pelanggan WHERE kota = 'Bandung'
UNION ALL
SELECT nama FROM pelanggan WHERE kota = 'Medan';`,
      pitfall:
        'ORDER BY hanya ditulis sekali, di akhir gabungan, dan berlaku untuk seluruh hasil. Label yang berbeda antar cabang juga membuat baris yang sama dianggap berbeda, sehingga penanda harus ditulis konsisten.',
    },
    challenge: {
      bullets: [
        'Unit analisis: satu baris per pelanggan pada dua kelompok itu.',
        'Kolom hasil: pelanggan_id, nama, kelompok.',
        'Label tepat: "Belum pernah membeli" untuk nol pesanan, "Sekali membeli" untuk tepat satu pesanan.',
        'Pelanggan dengan dua pesanan atau lebih tidak ikut.',
        'Urutan hasil: kelompok A–Z, lalu pelanggan_id menaik.',
      ],
      requiredColumns: ['pelanggan_id', 'nama', 'kelompok'],
      expectColumnNames: true,
    },
    hints: [
      'Ada dua daftar terpisah dengan bentuk hasil yang sama. Kamu perlu menumpuknya, bukan mencocokkannya baris per baris.',
      'Tulis dua SELECT dengan jumlah kolom sama: cabang pertama LEFT JOIN lalu IS NULL, cabang kedua JOIN lalu HAVING COUNT(*) = 1. Satukan dengan UNION ALL dan beri label teks di masing-masing cabang.',
      `SELECT ..., 'Belum pernah membeli' AS kelompok FROM ...
UNION ALL
SELECT ..., 'Sekali membeli' AS kelompok FROM ...
ORDER BY kelompok, pelanggan_id;`,
    ],
    solutionSql: `SELECT p.id AS pelanggan_id, p.nama, 'Belum pernah membeli' AS kelompok
FROM pelanggan p
LEFT JOIN pesanan o ON o.pelanggan_id = p.id
WHERE o.id IS NULL
UNION ALL
SELECT p.id AS pelanggan_id, p.nama, 'Sekali membeli' AS kelompok
FROM pelanggan p
JOIN pesanan o ON o.pelanggan_id = p.id
GROUP BY p.id, p.nama
HAVING COUNT(*) = 1
ORDER BY kelompok ASC, pelanggan_id ASC`,
    debrief:
      'UNION ALL menyatukan dua populasi yang tidak saling tumpang tindih, jadi tidak ada duplikat yang perlu dibuang dan hasilnya lebih murah dihitung. Yang biasanya salah adalah menaruh ORDER BY di cabang pertama, atau memakai UNION sehingga label yang berbeda membuat baris yang sama lolos dua kali. Bagi toko, satu daftar berlabel jauh lebih berguna untuk kampanye daripada dua hasil terpisah yang harus dicocokkan manual.',
    transfer: {
      prompt:
        'Gabungkan pelanggan yang belum pernah membeli dengan pelanggan yang total belanjanya di atas 400000, beri label berbeda untuk tiap kelompok.',
    },
    eval: {
      solutionSql: `SELECT p.id AS pelanggan_id, p.nama, 'Belum pernah membeli' AS kelompok
FROM pelanggan p
LEFT JOIN pesanan o ON o.pelanggan_id = p.id
WHERE o.id IS NULL
UNION ALL
SELECT p.id AS pelanggan_id, p.nama, 'Sekali membeli' AS kelompok
FROM pelanggan p
JOIN pesanan o ON o.pelanggan_id = p.id
GROUP BY p.id, p.nama
HAVING COUNT(*) = 1
ORDER BY kelompok ASC, pelanggan_id ASC`,
      fixtures: { visible: 'visible', hidden: ['hidden-a', 'hidden-b'] },
      columns: {
        count: 3,
        names: ['pelanggan_id', 'nama', 'kelompok'],
        expectNames: true,
      },
      order: 'required',
      resultSelection: 'last-with-columns',
    },
    quiz: {
      question:
        'Kapan UNION ALL lebih tepat daripada UNION pada penggabungan dua daftar seperti ini?',
      options: [
        'Ketika kedua daftar dijamin tidak tumpang tindih, sehingga pemeriksaan duplikat hanya menambah kerja',
        'Selalu, karena UNION ALL menghasilkan lebih banyak baris',
        'Ketika jumlah kolom kedua query berbeda',
      ],
      correct: 0,
      explain:
        'UNION membuang baris kembar dan butuh pengurutan internal. Bila dua populasi saling eksklusif, UNION ALL memberi hasil yang sama dengan biaya lebih kecil.',
    },
  },
];
