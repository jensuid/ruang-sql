import { LIBRARY_DATASET_ID } from '../datasets';
import type { Mission } from '../types';

/**
 * Perpustakaan@1 — six investigations that reuse the same competencies as the
 * shop dataset in a different domain, so skills transfer instead of memorising
 * one schema.
 */

export const LIBRARY_MISSIONS: Mission[] = [
  {
    id: 'p01',
    order: 1,
    phase: 'dasar',
    title: 'Buku sains apa saja yang tersedia?',
    skillIds: ['select-proyeksi'],
    difficulty: 1,
    story:
      'Pustakawan sedang menyiapkan rak tematik untuk pekan sains dan butuh daftar buku beserta tahun terbitnya.',
    question: 'Buku apa saja yang masuk kategori Sains, diurutkan dari terbitan paling lama?',
    goal: 'Dua kolom: judul dan tahun; hanya kategori Sains; urut tahun menaik lalu judul A–Z.',
    datasetId: LIBRARY_DATASET_ID,
    concept: {
      body:
        'SELECT memilih kolom, WHERE menyaring baris. Karena pertanyaannya menyebut kategori tertentu, filter teks harus ditulis persis seperti isi kolomnya.',
      exampleSql: "SELECT judul FROM buku WHERE kategori = 'Fiksi';",
      pitfall:
        'Teks peka huruf besar-kecil pada data nyata: "sains" tidak sama dengan "Sains". Periksa nilai unik kategori sebelum menyaring.',
    },
    challenge: {
      bullets: [
        'Unit analisis: satu baris per buku.',
        'Kolom hasil: judul, tahun.',
        'Hanya kategori Sains.',
        'Urutan dinilai: tahun menaik, lalu judul A–Z.',
      ],
      requiredColumns: ['judul', 'tahun'],
      expectColumnNames: false,
    },
    hints: [
      'Kamu hanya perlu dua kolom dari tabel buku, bukan semua kolom.',
      'Saring kategori dengan WHERE, lalu urutkan dengan dua kunci.',
      "SELECT judul, tahun FROM buku WHERE kategori = '...' ORDER BY tahun, judul;",
    ],
    solutionSql:
      "SELECT judul, tahun FROM buku WHERE kategori = 'Sains' ORDER BY tahun ASC, judul ASC",
    debrief:
      'Filter teks membutuhkan nilai yang benar-benar ada di data. Setelah tersaring, urutan dua tingkat membuat hasil stabil saat ada buku terbit di tahun yang sama.',
    transfer: {
      prompt: 'Tampilkan buku Teknologi yang terbit setelah tahun 2015.',
    },
    eval: {
      solutionSql:
        "SELECT judul, tahun FROM buku WHERE kategori = 'Sains' ORDER BY tahun ASC, judul ASC",
      fixtures: { visible: 'visible', hidden: ['hidden-a', 'hidden-b'] },
      columns: { count: 2, names: ['judul', 'tahun'], expectNames: false },
      order: 'required',
      resultSelection: 'last-with-columns',
    },
  },

  {
    id: 'p02',
    order: 2,
    phase: 'dasar',
    title: 'Peminjaman mana yang belum dikembalikan?',
    skillIds: ['where-null'],
    difficulty: 1,
    story:
      'Kepala perpustakaan ingin menagih pengembalian. Yang dicari adalah pinjaman yang kolom tanggal kembalinya masih kosong.',
    question: 'Peminjaman mana yang belum dikembalikan, diurutkan dari id terkecil?',
    goal: 'Dua kolom: id dan tanggal_pinjam; hanya baris dengan tanggal_kembali NULL.',
    datasetId: LIBRARY_DATASET_ID,
    concept: {
      body:
        'Kolom tanggal yang belum terisi berisi NULL, bukan teks kosong. IS NULL menemukan baris itu; IS NOT NULL melakukan sebaliknya.',
      exampleSql: 'SELECT id FROM peminjaman WHERE tanggal_kembali IS NULL;',
      pitfall:
        'WHERE tanggal_kembali = NULL tidak menghasilkan baris apa pun. NULL tidak pernah sama dengan apa pun.',
    },
    challenge: {
      bullets: [
        'Unit analisis: satu baris per peminjaman yang belum kembali.',
        'Kolom hasil: id, tanggal_pinjam.',
        'Hanya NULL, bukan string kosong.',
        'Urutan dinilai: id menaik.',
      ],
      requiredColumns: ['id', 'tanggal_pinjam'],
      expectColumnNames: false,
    },
    hints: [
      'Cari nilai yang belum ada, bukan tanggal tertentu.',
      'Gunakan IS NULL pada kolom tanggal_kembali.',
      'SELECT id, tanggal_pinjam FROM peminjaman WHERE ... ORDER BY id;',
    ],
    solutionSql:
      'SELECT id, tanggal_pinjam FROM peminjaman WHERE tanggal_kembali IS NULL ORDER BY id ASC',
    debrief:
      'NULL berarti "belum terjadi", dan itu berbeda dari "dikembalikan pada tanggal kosong". Jumlah pinjaman terbuka berbeda di setiap perpustakaan, jadi jangan menulis id secara manual.',
    transfer: {
      prompt: 'Hitung berapa peminjaman yang sudah dikembalikan tetapi terlambat.',
      missionId: 'p05',
    },
    eval: {
      solutionSql:
        'SELECT id, tanggal_pinjam FROM peminjaman WHERE tanggal_kembali IS NULL ORDER BY id ASC',
      fixtures: { visible: 'visible', hidden: ['hidden-a', 'hidden-b'] },
      columns: { count: 2, names: ['id', 'tanggal_pinjam'], expectNames: false },
      order: 'required',
      resultSelection: 'last-with-columns',
    },
    quiz: {
      question: 'Apa yang terjadi kalau kamu menulis WHERE tanggal_kembali = NULL?',
      options: [
        'Tidak ada baris yang cocok, karena perbandingan dengan NULL tidak pernah benar',
        'Semua peminjaman yang belum kembali muncul',
      ],
      correct: 0,
      explain: 'Gunakan IS NULL; operator = tidak pernah cocok dengan NULL.',
    },
  },

  {
    id: 'p03',
    order: 3,
    phase: 'analisis',
    title: 'Siapa meminjam buku apa?',
    skillIds: ['inner-join'],
    difficulty: 2,
    story:
      'Laporan bulanan harus menampilkan nama anggota dan judul buku untuk setiap peminjaman, bukan hanya id yang sulit dibaca.',
    question: 'Siapa meminjam buku apa, bila diurutkan dari id peminjaman?',
    goal: 'Tiga kolom: id, nama, judul; satu baris per peminjaman yang punya anggota dan buku valid.',
    datasetId: LIBRARY_DATASET_ID,
    concept: {
      body:
        'JOIN menggabungkan baris dari dua tabel berdasarkan kunci yang sama. INNER JOIN hanya mempertahankan baris yang punya pasangan di kedua sisi.',
      exampleSql:
        'SELECT a.nama, b.judul FROM peminjaman p JOIN anggota a ON a.id = p.anggota_id JOIN buku b ON b.id = p.buku_id;',
      pitfall:
        'Tanpa kondisi ON, JOIN menghasilkan perkalian kartesius: setiap peminjaman berpasangan dengan semua anggota.',
    },
    challenge: {
      bullets: [
        'Unit analisis: satu baris per peminjaman.',
        'Kolom hasil: id, nama, judul.',
        'Gunakan kunci id, bukan nama (nama bisa kembar).',
        'Urutan dinilai: id menaik.',
      ],
      requiredColumns: ['id', 'nama', 'judul'],
      expectColumnNames: false,
    },
    hints: [
      'Kamu butuh tiga tabel: peminjaman, anggota, dan buku.',
      'Gabungkan peminjaman ke anggota lewat anggota_id, lalu ke buku lewat buku_id.',
      'SELECT p.id, a.nama, b.judul FROM peminjaman p JOIN anggota a ON ... JOIN buku b ON ...',
    ],
    solutionSql:
      'SELECT p.id, a.nama, b.judul FROM peminjaman p JOIN anggota a ON a.id = p.anggota_id JOIN buku b ON b.id = p.buku_id ORDER BY p.id ASC',
    debrief:
      'JOIN bekerja pada kunci, bukan nama. Karena satu anggota bisa meminjam berkali-kali, hasilnya tetap satu baris per peminjaman — grain tidak berubah.',
    transfer: {
      prompt: 'Tampilkan nama anggota dan jumlah peminjaman yang mereka lakukan.',
    },
    eval: {
      solutionSql:
        'SELECT p.id, a.nama, b.judul FROM peminjaman p JOIN anggota a ON a.id = p.anggota_id JOIN buku b ON b.id = p.buku_id ORDER BY p.id ASC',
      fixtures: { visible: 'visible', hidden: ['hidden-a', 'hidden-b'] },
      columns: { count: 3, names: ['id', 'nama', 'judul'], expectNames: false },
      order: 'required',
      resultSelection: 'last-with-columns',
    },
  },

  {
    id: 'p04',
    order: 4,
    phase: 'analisis',
    title: 'Buku mana yang belum pernah dipinjam?',
    skillIds: ['left-join'],
    difficulty: 2,
    story:
      'Pengadaan ingin mengetahui buku yang tidak pernah keluar dari rak, untuk memutuskan apakah koleksinya masih relevan.',
    question: 'Buku mana yang belum pernah muncul dalam peminjaman, diurutkan A–Z?',
    goal: 'Satu kolom: judul; hanya buku tanpa pasangan di tabel peminjaman.',
    datasetId: LIBRARY_DATASET_ID,
    concept: {
      body:
        'LEFT JOIN mempertahankan semua baris di sisi kiri. Baris yang tidak punya pasangan akan berisi NULL di kolom tabel kanan, dan itulah yang dicari.',
      exampleSql:
        'SELECT b.judul FROM buku b LEFT JOIN peminjaman p ON p.buku_id = b.id WHERE p.id IS NULL;',
      pitfall:
        'Memakai INNER JOIN akan membuang justru buku yang tidak pernah dipinjam — kebalikan dari tujuan misi ini.',
    },
    challenge: {
      bullets: [
        'Unit analisis: satu baris per buku yang belum pernah dipinjam.',
        'Kolom hasil: judul.',
        'Gunakan LEFT JOIN dari buku ke peminjaman.',
        'Urutan dinilai: judul A–Z.',
      ],
      requiredColumns: ['judul'],
      expectColumnNames: false,
    },
    hints: [
      'Kamu perlu mempertahankan semua buku, termasuk yang tidak punya pasangan.',
      'Setelah LEFT JOIN, cari baris yang kolom peminjamannya NULL.',
      'SELECT b.judul FROM buku b LEFT JOIN peminjaman p ON ... WHERE ... IS NULL',
    ],
    solutionSql:
      'SELECT b.judul FROM buku b LEFT JOIN peminjaman p ON p.buku_id = b.id WHERE p.id IS NULL ORDER BY b.judul ASC',
    debrief:
      'Anti-join adalah pola yang sama seperti "pelanggan yang belum membeli" di dataset toko. Kuncinya: pertahankan sisi kiri, lalu saring NULL di sisi kanan.',
    transfer: {
      prompt: 'Cari anggota yang belum pernah meminjam satu buku pun.',
      missionId: 'p05',
    },
    eval: {
      solutionSql:
        'SELECT b.judul FROM buku b LEFT JOIN peminjaman p ON p.buku_id = b.id WHERE p.id IS NULL ORDER BY b.judul ASC',
      fixtures: { visible: 'visible', hidden: ['hidden-a', 'hidden-b'] },
      columns: { count: 1, names: ['judul'], expectNames: false },
      order: 'required',
      resultSelection: 'last-with-columns',
    },
  },

  {
    id: 'p05',
    order: 5,
    phase: 'analisis',
    title: 'Anggota mana yang paling rajin meminjam?',
    skillIds: ['agregasi-group-by', 'having'],
    difficulty: 2,
    story:
      'Program apresiasi hanya untuk anggota yang meminjam lebih dari empat kali. Tim butuh daftar beserta jumlahnya.',
    question: 'Anggota mana yang punya lebih dari empat peminjaman, dan berapa jumlahnya?',
    goal: 'Dua kolom: anggota_id dan jumlah; hanya kelompok dengan jumlah > 4; urut jumlah menurun lalu id menaik.',
    datasetId: LIBRARY_DATASET_ID,
    concept: {
      body:
        'GROUP BY meringkas baris per kelompok, COUNT(*) menghitung baris, dan HAVING menyaring setelah agregasi. WHERE tidak bisa dipakai untuk COUNT.',
      exampleSql:
        'SELECT anggota_id, COUNT(*) AS jumlah FROM peminjaman GROUP BY anggota_id HAVING COUNT(*) > 2;',
      pitfall:
        'Menulis COUNT(*) > 4 di WHERE akan error atau salah, karena agregat belum ada saat WHERE dievaluasi.',
    },
    challenge: {
      bullets: [
        'Unit analisis: satu baris per anggota yang lolos ambang.',
        'Kolom hasil: anggota_id, jumlah.',
        'Ambang: lebih dari empat (bukan empat atau lebih).',
        'Urutan dinilai: jumlah menurun, lalu anggota_id menaik.',
      ],
      requiredColumns: ['anggota_id', 'jumlah'],
      expectColumnNames: true,
    },
    hints: [
      'Kamu menyaring hasil hitungan, bukan nilai satu baris.',
      'Kelompokkan per anggota, hitung peminjaman, lalu saring dengan HAVING.',
      'SELECT anggota_id, COUNT(*) AS jumlah FROM peminjaman GROUP BY ... HAVING ... ORDER BY ...',
    ],
    solutionSql:
      'SELECT anggota_id, COUNT(*) AS jumlah FROM peminjaman GROUP BY anggota_id HAVING COUNT(*) > 4 ORDER BY jumlah DESC, anggota_id ASC',
    debrief:
      'Agregasi mengubah grain dari per-peminjaman menjadi per-anggota. Ambang "lebih dari empat" berarti lima ke atas; perhatikan juga tie-break agar urutan bisa direproduksi.',
    transfer: {
      prompt: 'Hitung rata-rata hari keterlambatan per kategori buku.',
    },
    eval: {
      solutionSql:
        'SELECT anggota_id, COUNT(*) AS jumlah FROM peminjaman GROUP BY anggota_id HAVING COUNT(*) > 4 ORDER BY jumlah DESC, anggota_id ASC',
      fixtures: { visible: 'visible', hidden: ['hidden-a', 'hidden-b'] },
      columns: { count: 2, names: ['anggota_id', 'jumlah'], expectNames: true },
      order: 'required',
      resultSelection: 'last-with-columns',
    },
  },

  {
    id: 'p06',
    order: 6,
    phase: 'lanjutan',
    title: 'Bagaimana tren peminjaman per bulan?',
    skillIds: ['tanggal-bulanan'],
    difficulty: 2,
    story:
      'Manajemen ingin melihat apakah peminjaman naik atau turun sepanjang semester, untuk merencanakan jam buka.',
    question: 'Berapa jumlah peminjaman setiap bulan, diurutkan dari bulan paling awal?',
    goal: 'Dua kolom: bulan (format YYYY-MM) dan jumlah; urut kronologis.',
    datasetId: LIBRARY_DATASET_ID,
    concept: {
      body:
        'strftime("%Y-%m", tanggal) memotong tanggal menjadi kunci bulan, sehingga GROUP BY bisa menghitung per bulan. Hasilnya teks terurut secara kronologis karena formatnya tahun-bulan.',
      exampleSql: "SELECT strftime('%Y-%m', tanggal_pinjam) AS bulan, COUNT(*) FROM peminjaman GROUP BY bulan;",
      pitfall:
        'Mengambil substring hari atau memakai format bulan saja (tanpa tahun) akan menggabungkan tahun berbeda.',
    },
    challenge: {
      bullets: [
        'Unit analisis: satu baris per bulan.',
        'Kolom hasil: bulan, jumlah.',
        'Format bulan: YYYY-MM.',
        'Urutan dinilai: kronologis menaik.',
      ],
      requiredColumns: ['bulan', 'jumlah'],
      expectColumnNames: true,
    },
    hints: [
      'Kamu perlu satu kunci turunan dari tanggal: tahun dan bulan, tanpa hari.',
      'Gunakan strftime dengan format %Y-%m, lalu kelompokkan berdasarkan hasil itu.',
      "SELECT strftime('%Y-%m', tanggal_pinjam) AS bulan, COUNT(*) AS jumlah FROM ... GROUP BY bulan ORDER BY bulan;",
    ],
    solutionSql:
      "SELECT strftime('%Y-%m', tanggal_pinjam) AS bulan, COUNT(*) AS jumlah FROM peminjaman GROUP BY bulan ORDER BY bulan ASC",
    debrief:
      'Tren bulanan selalu butuh kunci tahun-bulan. Karena format YYYY-MM bisa diurutkan sebagai teks, ORDER BY pada kolom itu langsung menghasilkan urutan kronologis.',
    transfer: {
      prompt: 'Tampilkan jumlah peminjaman per kategori buku.',
    },
    eval: {
      solutionSql:
        "SELECT strftime('%Y-%m', tanggal_pinjam) AS bulan, COUNT(*) AS jumlah FROM peminjaman GROUP BY bulan ORDER BY bulan ASC",
      fixtures: { visible: 'visible', hidden: ['hidden-a', 'hidden-b'] },
      columns: { count: 2, names: ['bulan', 'jumlah'], expectNames: true },
      order: 'required',
      resultSelection: 'last-with-columns',
    },
    prediction: {
      kind: 'rowCount',
      prompt: 'Sebelum menjalankan: berapa baris bulan yang akan muncul?',
      options: ['1 baris', '6 baris', '60 baris'],
      answer: '6 baris',
    },
  },
];
