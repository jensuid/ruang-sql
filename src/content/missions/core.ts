import type { Mission } from '../types';

/**
 * Core six missions (Stage 1, §12.1 L587). Each one is a question about the
 * same small shop, and each solution must also hold on the hidden fixtures.
 */

export const CORE_MISSIONS: Mission[] = [
  {
    id: 'm01',
    order: 1,
    phase: 'dasar',
    title: 'Siapa saja pelanggan kita?',
    skillIds: ['select-proyeksi'],
    difficulty: 1,
    story:
      'Tim toko baru bergabung dan belum mengenal basis pelanggannya. Mereka hanya butuh daftar nama dan kota untuk dikenali.',
    question: 'Nama dan kota apa yang dimiliki setiap pelanggan?',
    goal: 'Satu baris per pelanggan, berisi kolom nama lalu kota.',
    datasetId: 'toko-kecil@1',
    concept: {
      body:
        'SELECT memilih kolom yang kamu butuhkan; FROM menentukan tabelnya. Kolom ditulis berurutan dan urutan itu menjadi urutan hasil.',
      exampleSql: 'SELECT id, nama FROM pelanggan;',
      pitfall:
        'Menulis SELECT * mengambil semua kolom, termasuk yang tidak kamu butuhkan. Untuk pertanyaan ini, pilih dua kolom saja.',
    },
    challenge: {
      bullets: [
        'Unit analisis: satu baris per pelanggan.',
        'Kolom hasil: nama, lalu kota.',
        'Urutan baris tidak dinilai pada misi ini.',
        'Kolom NULL boleh tampil apa adanya.',
      ],
      requiredColumns: ['nama', 'kota'],
      expectColumnNames: false,
    },
    hints: [
      'Kamu tidak perlu menyaring apa pun. Semua pelanggan ikut tampil.',
      'Tulis SELECT diikuti dua nama kolom, lalu FROM nama tabelnya. Tabel pelanggan bernama pelanggan.',
      'SELECT nama, kota FROM ...; — lengkapi nama tabel setelah FROM.',
    ],
    solutionSql: 'SELECT nama, kota FROM pelanggan',
    debrief:
      'Kolom yang kamu pilih menentukan bentuk jawaban. Karena pertanyaannya "siapa", satu baris per pelanggan adalah grain yang tepat. Kalau kamu memilih id juga, hasilnya tetap benar secara data tetapi tidak menjawab permintaan secara ringkas.',
    transfer: {
      prompt: 'Sekarang tampilkan nama dan tanggal bergabung, urut dari yang paling lama.',
    },
    eval: {
      solutionSql: 'SELECT nama, kota FROM pelanggan',
      fixtures: { visible: 'visible', hidden: ['hidden-a', 'hidden-b'] },
      columns: { count: 2, names: ['nama', 'kota'], expectNames: false },
      order: 'any',
      resultSelection: 'last-with-columns',
    },
  },

  {
    id: 'm02',
    order: 2,
    phase: 'dasar',
    title: 'Siapa yang kotanya belum diketahui?',
    skillIds: ['where-null'],
    difficulty: 1,
    story:
      'Pengiriman gagal untuk beberapa pelanggan karena alamat kotanya kosong. Tim operasional ingin tahu siapa saja mereka.',
    question: 'Siapa pelanggan yang kolom kotanya masih kosong (NULL)?',
    goal: 'Hanya pelanggan dengan kota NULL; satu kolom bernama nama.',
    datasetId: 'toko-kecil@1',
    concept: {
      body:
        'NULL berarti "belum ada nilai", bukan nol dan bukan teks kosong. Membandingkan NULL dengan = selalu menghasilkan ketidakpastian, jadi SQLite menyediakan IS NULL dan IS NOT NULL.',
      exampleSql: 'SELECT nama FROM pelanggan WHERE kota IS NULL;',
      pitfall:
        'WHERE kota = NULL tidak akan pernah cocok. Gunakan IS NULL.',
    },
    challenge: {
      bullets: [
        'Unit analisis: satu baris per pelanggan tanpa kota.',
        'Kolom hasil: nama.',
        'Hanya baris yang nilainya NULL, bukan string kosong.',
      ],
      requiredColumns: ['nama'],
      expectColumnNames: false,
    },
    hints: [
      'Kamu sedang mencari nilai yang belum terisi, bukan nilai tertentu.',
      'Filter ada di WHERE, dan SQL punya operator khusus untuk nilai kosong.',
      'WHERE kota ... NULL — pilih kata yang tepat di antara IS dan = .',
    ],
    solutionSql: 'SELECT nama FROM pelanggan WHERE kota IS NULL',
    debrief:
      'IS NULL mengembalikan baris yang nilainya memang belum ada. Data toko ini punya dua pelanggan seperti itu, dan jumlahnya berbeda di toko lain — jadi jangan menulis nama mereka secara manual.',
    transfer: {
      prompt: 'Cari pelanggan yang kotanya terisi, lalu hitung berapa banyak.',
      missionId: 'm03',
    },
    eval: {
      solutionSql: 'SELECT nama FROM pelanggan WHERE kota IS NULL',
      fixtures: { visible: 'visible', hidden: ['hidden-a', 'hidden-b'] },
      columns: { count: 1, names: ['nama'], expectNames: false },
      order: 'any',
      resultSelection: 'last-with-columns',
    },
    quiz: {
      question: 'Apa yang terjadi kalau kamu menulis WHERE kota = NULL?',
      options: [
        'Tidak ada baris yang cocok, karena NULL tidak pernah sama dengan apa pun',
        'Semua pelanggan tanpa kota muncul',
      ],
      correct: 0,
      explain:
        'Perbandingan dengan NULL menghasilkan NULL (tidak diketahui), sehingga tidak lolos filter. IS NULL adalah cara yang benar.',
    },
  },

  {
    id: 'm03',
    order: 3,
    phase: 'dasar',
    title: 'Kota mana saja yang tercatat?',
    skillIds: ['distinct-order-limit'],
    difficulty: 1,
    story:
      'Tim pemasaran ingin membuat kampanye per kota, tetapi mereka hanya butuh daftar kotanya, bukan daftar pelanggan.',
    question: 'Kota unik apa saja yang tercatat, bila diurutkan dari A ke Z?',
    goal: 'Satu kolom berisi kota unik, tanpa NULL, terurut menaik.',
    datasetId: 'toko-kecil@1',
    concept: {
      body:
        'DISTINCT membuang baris duplikat. ORDER BY mengurutkan hasil; tanpa itu, urutan tidak dijamin. Keduanya sering dipakai bersama saat pertanyaannya "apa saja nilainya".',
      exampleSql: 'SELECT DISTINCT kota FROM pelanggan ORDER BY kota;',
      pitfall:
        'DISTINCT berlaku untuk seluruh kombinasi kolom yang dipilih. Menambahkan kolom lain membuat kota muncul lagi.',
    },
    challenge: {
      bullets: [
        'Unit analisis: satu baris per kota unik.',
        'Kolom hasil: kota.',
        'NULL tidak ikut ditampilkan.',
        'Urutan baris dinilai: A ke Z.',
      ],
      requiredColumns: ['kota'],
      expectColumnNames: false,
    },
    hints: [
      'Kamu ingin daftar nilai, bukan daftar orang. Ada cara menghapus duplikat.',
      'Setelah DISTINCT, tambahkan pengurutan dan saring nilai kosong.',
      'SELECT DISTINCT kota FROM pelanggan WHERE ... ORDER BY kota;',
    ],
    solutionSql: 'SELECT DISTINCT kota FROM pelanggan WHERE kota IS NOT NULL ORDER BY kota',
    debrief:
      'DISTINCT menjawab "apa saja yang pernah muncul", ORDER BY membuat hasilnya bisa dibaca dan dibandingkan. Misi ini menilai urutan secara eksplisit — berbeda dari misi sebelumnya yang mengabaikannya.',
    transfer: {
      prompt: 'Tampilkan 3 produk termahal berdasarkan total pesanan tertinggi.',
    },
    eval: {
      solutionSql: 'SELECT DISTINCT kota FROM pelanggan WHERE kota IS NOT NULL ORDER BY kota',
      fixtures: { visible: 'visible', hidden: ['hidden-a', 'hidden-b'] },
      columns: { count: 1, names: ['kota'], expectNames: false },
      order: 'required',
      resultSelection: 'last-with-columns',
    },
  },

  {
    id: 'm04',
    order: 4,
    phase: 'dasar',
    title: 'Bagaimana mengelompokkan kota menjadi label?',
    skillIds: ['case-ekspresi'],
    difficulty: 2,
    story:
      'Laporan bulanan memakai tiga label wilayah. Tim ingin setiap pelanggan diberi label yang bisa dipakai di grafik.',
    question:
      'Bagaimana mengelompokkan pelanggan ke dalam tiga label wilayah yang bisa dipakai di laporan?',
    goal: 'Kolom nama dan kelompok_kota; satu baris per pelanggan, urut dari nama A ke Z.',
    datasetId: 'toko-kecil@1',
    concept: {
      body:
        'CASE WHEN ... THEN ... ELSE ... END adalah if/else di dalam SQL. Ia mengubah nilai mentah menjadi kategori yang bermakna tanpa mengubah tabelnya.',
      exampleSql:
        "SELECT nama, CASE WHEN total > 100000 THEN 'Besar' ELSE 'Kecil' END AS kelas FROM pesanan;",
      pitfall:
        'CASE memeriksa dari atas ke bawah dan berhenti di kondisi pertama yang benar. Taruh kondisi NULL paling awal, karena NULL tidak cocok dengan kondisi perbandingan biasa.',
    },
    challenge: {
      bullets: [
        'Unit analisis: satu baris per pelanggan.',
        'Kolom hasil: nama, kelompok_kota.',
        'Urutan baris dinilai: nama A ke Z.',
        'Label tepat sesuai tiga kategori pada pertanyaan.',
      ],
      requiredColumns: ['nama', 'kelompok_kota'],
      expectColumnNames: false,
    },
    hints: [
      'Kamu butuh satu ekspresi yang menghasilkan teks berbeda untuk tiap kondisi.',
      'Gunakan CASE. Siapkan satu WHEN untuk NULL, satu WHEN untuk daftar kota besar, lalu ELSE.',
      "CASE WHEN kota IS NULL THEN '...' WHEN kota IN ('Jakarta', 'Bandung', 'Surabaya') THEN '...' ELSE '...' END AS kelompok_kota",
    ],
    solutionSql:
      "SELECT nama, CASE WHEN kota IS NULL THEN 'Tidak diketahui' WHEN kota IN ('Jakarta', 'Bandung', 'Surabaya') THEN 'Kota besar' ELSE 'Kota lain' END AS kelompok_kota FROM pelanggan ORDER BY nama",
    debrief:
      'CASE membuat kategori yang stabil untuk laporan. Urutan WHEN penting: bila ELSE ditaruh lebih dulu, tidak ada yang sampai ke kondisi berikutnya. Perhatikan juga bahwa dua pelanggan bisa punya nama sama — grain tetap satu baris per pelanggan, bukan per nama.',
    transfer: {
      prompt: 'Beri label pada pesanan: "Besar" bila total di atas 100000, selain itu "Kecil".',
    },
    eval: {
      solutionSql:
        "SELECT nama, CASE WHEN kota IS NULL THEN 'Tidak diketahui' WHEN kota IN ('Jakarta', 'Bandung', 'Surabaya') THEN 'Kota besar' ELSE 'Kota lain' END AS kelompok_kota FROM pelanggan ORDER BY nama",
      fixtures: { visible: 'visible', hidden: ['hidden-a', 'hidden-b'] },
      columns: { count: 2, names: ['nama', 'kelompok_kota'], expectNames: false },
      order: 'required',
      resultSelection: 'last-with-columns',
    },
    quiz: {
      question: 'Kenapa kondisi IS NULL sebaiknya ditaruh sebelum kondisi lain?',
      options: [
        'Karena CASE berhenti pada kondisi pertama yang benar, dan NULL tidak cocok dengan perbandingan biasa',
        'Karena SQLite mengurutkan WHEN berdasarkan abjad',
      ],
      correct: 0,
      explain:
        'CASE dievaluasi berurutan. Tanpa cabang NULL lebih dulu, pelanggan tanpa kota akan jatuh ke ELSE dan salah label.',
    },
  },

  {
    id: 'm05',
    order: 5,
    phase: 'analisis',
    title: 'Produk mana yang paling sering terjual?',
    skillIds: ['agregasi-group-by'],
    difficulty: 2,
    story:
      'Pemilik toko ingin memutuskan produk mana yang stoknya perlu ditambah. Yang ia butuhkan adalah jumlah pesanan per produk, bukan daftar pesanannya.',
    question: 'Produk mana yang paling sering dipesan, dan berapa kali masing-masing muncul?',
    goal: 'Kolom produk dan jumlah; urut jumlah menurun, lalu nama produk A–Z bila jumlahnya sama.',
    datasetId: 'toko-kecil@1',
    concept: {
      body:
        'GROUP BY mengubah banyak baris menjadi satu baris per kelompok. COUNT(*) menghitung baris, sedangkan COUNT(kolom) melewati NULL. Hasilnya agregat, jadi kolom yang tidak dikelompokkan tidak boleh muncul.',
      exampleSql: 'SELECT kota, COUNT(*) AS jumlah FROM pelanggan GROUP BY kota;',
      pitfall:
        'COUNT(*) dan COUNT(kolom) berbeda saat ada NULL. Selain itu, kolom yang tidak ada di GROUP BY tidak boleh dipilih begitu saja.',
    },
    challenge: {
      bullets: [
        'Unit analisis: satu baris per produk.',
        'Kolom hasil: produk, jumlah.',
        'Urutan dinilai: jumlah menurun; bila seri, produk A–Z.',
        'Hitung pesanan, bukan jumlah pelanggan unik.',
      ],
      requiredColumns: ['produk', 'jumlah'],
      expectColumnNames: true,
    },
    hints: [
      'Kamu perlu meringkas banyak baris pesanan menjadi satu baris per produk.',
      'Kelompokkan berdasarkan produk, lalu hitung barisnya. Jangan lupa mengurutkan berdasarkan hasil hitungan.',
      'SELECT produk, COUNT(*) AS jumlah FROM pesanan GROUP BY produk ORDER BY jumlah DESC, produk ASC;',
    ],
    solutionSql:
      'SELECT produk, COUNT(*) AS jumlah FROM pesanan GROUP BY produk ORDER BY jumlah DESC, produk ASC',
    debrief:
      'Agregasi mengubah grain: dari satu baris per pesanan menjadi satu baris per produk. Tie-break dengan nama produk membuat hasil bisa direproduksi — tanpa itu, dua produk dengan jumlah sama bisa bertukar posisi.',
    transfer: {
      prompt: 'Hitung total omzet per produk, urut dari terbesar.',
    },
    eval: {
      solutionSql:
        'SELECT produk, COUNT(*) AS jumlah FROM pesanan GROUP BY produk ORDER BY jumlah DESC, produk ASC',
      fixtures: { visible: 'visible', hidden: ['hidden-a', 'hidden-b'] },
      columns: { count: 2, names: ['produk', 'jumlah'], expectNames: true },
      order: 'required',
      resultSelection: 'last-with-columns',
    },
    prediction: {
      kind: 'rowCount',
      prompt: 'Sebelum menjalankan: berapa baris yang akan dihasilkan?',
      options: ['4 baris', '6 baris', '48 baris'],
      answer: '6 baris',
    },
  },

  {
    id: 'm06',
    order: 6,
    phase: 'analisis',
    title: 'Pelanggan mana yang belanja lebih dari tiga kali?',
    skillIds: ['having'],
    difficulty: 2,
    story:
      'Program loyalitas hanya untuk pelanggan yang sering kembali. Tim perlu daftar pelanggan dengan lebih dari tiga pesanan.',
    question: 'Pelanggan mana yang punya lebih dari tiga pesanan, dan berapa jumlahnya?',
    goal: 'Kolom pelanggan_id dan jumlah; hanya kelompok dengan jumlah > 3; urut jumlah menurun lalu id menaik.',
    datasetId: 'toko-kecil@1',
    concept: {
      body:
        'WHERE menyaring baris sebelum dikelompokkan; HAVING menyaring kelompok setelah agregasi. Untuk kondisi pada COUNT atau SUM, pakai HAVING.',
      exampleSql:
        'SELECT pelanggan_id, COUNT(*) AS jumlah FROM pesanan GROUP BY pelanggan_id HAVING COUNT(*) > 3;',
      pitfall:
        'Menaruh COUNT(*) > 3 di WHERE akan gagal, karena agregat belum ada saat WHERE dievaluasi.',
    },
    challenge: {
      bullets: [
        'Unit analisis: satu baris per pelanggan yang lolos ambang.',
        'Kolom hasil: pelanggan_id, jumlah.',
        'Ambang: lebih dari tiga pesanan (bukan tiga atau lebih).',
        'Urutan dinilai: jumlah menurun, lalu pelanggan_id menaik.',
      ],
      requiredColumns: ['pelanggan_id', 'jumlah'],
      expectColumnNames: true,
    },
    hints: [
      'Kamu menyaring berdasarkan hasil hitungan, bukan nilai baris tunggal.',
      'Kelompokkan per pelanggan, hitung pesanannya, lalu saring kelompok itu dengan HAVING.',
      'SELECT pelanggan_id, COUNT(*) AS jumlah FROM pesanan GROUP BY pelanggan_id HAVING ... ORDER BY ...;',
    ],
    solutionSql:
      'SELECT pelanggan_id, COUNT(*) AS jumlah FROM pesanan GROUP BY pelanggan_id HAVING COUNT(*) > 3 ORDER BY jumlah DESC, pelanggan_id ASC',
    debrief:
      'HAVING adalah gerbang di level kelompok. Perhatikan bahwa hasilnya berbeda di setiap toko: jumlah pelanggan setia tidak tetap, jadi query harus tetap benar ketika datanya berubah.',
    transfer: {
      prompt: 'Cari produk dengan total omzet di atas 300000.',
    },
    eval: {
      solutionSql:
        'SELECT pelanggan_id, COUNT(*) AS jumlah FROM pesanan GROUP BY pelanggan_id HAVING COUNT(*) > 3 ORDER BY jumlah DESC, pelanggan_id ASC',
      fixtures: { visible: 'visible', hidden: ['hidden-a', 'hidden-b'] },
      columns: { count: 2, names: ['pelanggan_id', 'jumlah'], expectNames: true },
      order: 'required',
      resultSelection: 'last-with-columns',
    },
  },
];
