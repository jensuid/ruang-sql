import type { Mission } from '../types';

/**
 * Misi lanjutan B (topik 13–18, §06 kurikulum). Tiga misi membaca data
 * (tren bulanan, indeks, capstone) dan tiga misi mengubahnya (DML, DDL,
 * transaksi). Solusi harus tetap benar di setiap fixture, jadi tidak boleh
 * bergantung pada id, nama, atau jumlah baris yang hanya kebetulan ada di
 * data latihan.
 */

export const ADVANCED_B_MISSIONS: Mission[] = [
  {
    id: 'm13',
    order: 13,
    phase: 'lanjutan',
    title: 'Bagaimana pesanan harian berubah menjadi tren bulanan?',
    skillIds: ['tanggal-bulanan'],
    difficulty: 2,
    story:
      'Pemilik toko hanya melihat daftar pesanan per hari dan sulit menangkap polanya. Ia ingin tahu bulan mana yang ramai dan bulan mana yang perlu didorong promonya.',
    question:
      'Bagaimana jumlah pesanan dan omzet berubah dari bulan ke bulan?',
    goal:
      'Satu baris per bulan dalam format YYYY-MM, berisi bulan, jumlah_pesanan, dan omzet; urut kronologis menaik.',
    datasetId: 'toko-kecil@1',
    concept: {
      body:
        'Tanggal di toko ini disimpan sebagai teks ISO, misalnya 2026-01-15. strftime(\'%Y-%m\', tanggal) memotongnya menjadi tahun dan bulan, bukan hari. Ekspresi itu bisa dipakai sebagai kunci GROUP BY, sehingga banyak baris harian menyusut menjadi satu baris per bulan. Karena formatnya tahun-bulan, pengurutan teks sudah sama dengan pengurutan waktu.',
      exampleSql:
        "SELECT strftime('%Y-%m', tanggal) AS bulan, COUNT(*) AS jumlah FROM pesanan GROUP BY bulan ORDER BY bulan;",
      pitfall:
        'Mengambil bulan saja dengan substr(tanggal, 6, 2) menghapus tahunnya. Data yang melewati pergantian tahun akan menggabungkan Januari 2025 dan Januari 2026 menjadi satu baris yang salah.',
    },
    challenge: {
      bullets: [
        'Unit analisis: satu baris per bulan yang punya pesanan.',
        'Kolom hasil: bulan (YYYY-MM), jumlah_pesanan, omzet.',
        'Omzet adalah SUM(total), bukan rata-rata atau jumlah baris.',
        'Urutan dinilai: bulan menaik secara kronologis.',
        'Jumlah bulan mengikuti data, jadi jangan menulis daftar bulannya secara manual.',
      ],
      requiredColumns: ['bulan', 'jumlah_pesanan', 'omzet'],
      expectColumnNames: true,
    },
    hints: [
      'Kamu butuh satu nilai turunan dari tanggal: bagian tahun dan bagian bulan, tanpa bagian hari.',
      'Pakai strftime dengan pola tahun-bulan pada kolom tanggal, beri alias, lalu kelompokkan berdasarkan alias itu. Setelah dikelompokkan, hitung baris dan jumlahkan totalnya.',
      "SELECT strftime('%Y-%m', tanggal) AS bulan, COUNT(*) AS jumlah_pesanan, SUM(total) AS ... FROM pesanan GROUP BY ... ORDER BY ...;",
    ],
    solutionSql: `SELECT strftime('%Y-%m', tanggal) AS bulan,
       COUNT(*) AS jumlah_pesanan,
       SUM(total) AS omzet
FROM pesanan
GROUP BY bulan
ORDER BY bulan`,
    debrief:
      'Tren bulanan lahir dari dua langkah: meringkas tanggal menjadi bulan, lalu mengagregasi per bulan itu. Data latihan hanya mencakup empat bulan, tetapi toko lain bisa punya bulan yang lebih banyak atau lebih sedikit — karena itu daftar bulan tidak boleh ditulis manual. Kesalahan yang paling sering muncul adalah mengurutkan berdasarkan hari aslinya, sehingga bulan yang sama tercampur, atau memakai substr yang membuang tahun dan membuat Januari dari dua tahun berbeda menyatu.',
    transfer: {
      prompt:
        'Dengan pola yang sama, hitung berapa pelanggan baru yang bergabung setiap bulan dari kolom bergabung.',
    },
    eval: {
      solutionSql: `SELECT strftime('%Y-%m', tanggal) AS bulan,
       COUNT(*) AS jumlah_pesanan,
       SUM(total) AS omzet
FROM pesanan
GROUP BY bulan
ORDER BY bulan`,
      fixtures: { visible: 'visible', hidden: ['hidden-a', 'hidden-b'] },
      columns: {
        count: 3,
        names: ['bulan', 'jumlah_pesanan', 'omzet'],
        expectNames: true,
      },
      order: 'required',
      resultSelection: 'last-with-columns',
    },
    quiz: {
      question: 'Kenapa strftime lebih aman daripada substr(tanggal, 6, 2)?',
      options: [
        'Karena strftime mempertahankan tahun, sehingga bulan yang sama di tahun berbeda tidak tergabung',
        'Karena strftime mengubah teks menjadi angka sehingga pengurutan selalu benar',
        'Karena substr tidak bisa dipakai di dalam GROUP BY',
      ],
      correct: 0,
      explain:
        'substr(tanggal, 6, 2) hanya mengambil "01" tanpa tahunnya. strftime(\'%Y-%m\', tanggal) menghasilkan "2026-01", sehingga batas tahun tetap terlihat.',
    },
  },

  {
    id: 'm14',
    order: 14,
    phase: 'praktik',
    title: 'Bagaimana melengkapi kota yang masih kosong?',
    skillIds: ['dml'],
    difficulty: 2,
    story:
      'Laporan penjualan per kota selalu kehilangan beberapa pelanggan karena kolom kotanya belum pernah diisi. Tim operasional sepakat menandai mereka sebagai "Tidak diketahui" agar tetap terhitung, tanpa mengubah pelanggan lain.',
    question:
      'Bagaimana mengisi kota yang masih NULL tanpa mengubah baris lain?',
    goal:
      'Setiap pelanggan yang kotanya NULL sekarang berisi "Tidak diketahui"; semua pelanggan lain tetap seperti semula.',
    datasetId: 'toko-kecil@1',
    concept: {
      body:
        'UPDATE mengubah nilai pada baris yang sudah ada. Bentuknya UPDATE tabel SET kolom = nilai WHERE kondisi. Bagian WHERE menentukan baris mana yang disentuh; tanpa WHERE, seluruh tabel ikut berubah. Perubahan langsung terlihat pada data selama sesi berjalan, jadi biasakan memeriksa target dengan SELECT yang memakai WHERE sama sebelum mengubahnya.',
      exampleSql:
        "UPDATE pelanggan SET kota = 'Tidak diketahui' WHERE kota IS NULL;",
      pitfall:
        'Menulis WHERE kota = NULL tidak akan cocok dengan baris mana pun. Selain itu, lupa WHERE membuat satu UPDATE menimpa kota semua pelanggan, bukan hanya yang kosong.',
    },
    challenge: {
      bullets: [
        'Unit analisis: satu baris pelanggan yang kotanya NULL.',
        'Target perubahan ditentukan oleh isi data, bukan oleh id atau nama tertentu.',
        'Label yang dipakai persis "Tidak diketahui".',
        'Baris yang kotanya sudah terisi tidak boleh berubah.',
        'Kolom yang berubah: kota. Solusi diakhiri dengan pernyataan perubahan; tidak perlu SELECT penutup.',
      ],
      requiredColumns: ['kota'],
      expectColumnNames: false,
    },
    hints: [
      'Kamu tidak menambah baris baru. Kamu mengubah nilai satu kolom pada baris yang sudah ada.',
      'Tentukan target dengan kondisi yang sama seperti saat mencari data kosong, yaitu IS NULL, lalu tulis nilai penggantinya di SET.',
      "UPDATE pelanggan SET kota = '...' WHERE kota ... NULL;",
    ],
    solutionSql: `UPDATE pelanggan
SET kota = 'Tidak diketahui'
WHERE kota IS NULL`,
    debrief:
      'Perbaikan data yang aman selalu dimulai dari definisi target yang jelas: "baris yang kotanya NULL", bukan "pelanggan nomor lima". Karena targetnya ditentukan oleh data, perbaikan yang sama tetap benar ketika jumlah pelanggan atau id-nya berbeda. Yang sering terjadi adalah WHERE kota = NULL sehingga tidak ada baris yang berubah, atau WHERE yang lupa ditulis sehingga seluruh kota tertimpa. Di toko ini label baru itu membuat laporan per kota lengkap, tetapi ingat bahwa label adalah placeholder, bukan alamat sebenarnya.',
    transfer: {
      prompt:
        'Sebelum mengubah apa pun, jalankan SELECT dengan WHERE yang sama untuk menghitung berapa baris yang akan terkena.',
      missionId: 'm16',
    },
    eval: {
      solutionSql: `UPDATE pelanggan
SET kota = 'Tidak diketahui'
WHERE kota IS NULL`,
      fixtures: { visible: 'visible', hidden: ['hidden-a', 'hidden-b'] },
      columns: { count: 0, expectNames: false },
      order: 'any',
      resultSelection: 'last-statement',
      state: { kind: 'table', tables: ['pelanggan'] },
    },
    quiz: {
      question: 'Apa yang terjadi kalau bagian WHERE pada UPDATE dihilangkan?',
      options: [
        'Kolom kota pada semua pelanggan diganti, termasuk yang sudah punya kota',
        'UPDATE ditolak karena selalu butuh WHERE',
        'Hanya baris pertama yang berubah',
      ],
      correct: 0,
      explain:
        'Tanpa WHERE, UPDATE bekerja pada seluruh baris tabel. Inilah sebabnya target harus ditulis eksplisit dan diperiksa lebih dulu.',
    },
  },

  {
    id: 'm15',
    order: 15,
    phase: 'praktik',
    title: 'Bagaimana mencegah kupon diskon yang tidak masuk akal?',
    skillIds: ['ddl-constraints'],
    difficulty: 2,
    story:
      'Tim toko akan membagikan kupon diskon, tetapi pernah ada input diskon 200 persen dan dua kupon dengan kode yang sama. Pemilik ingin aturan itu dijaga oleh skema, bukan oleh ingatan orang yang mengisi.',
    question:
      'Bagaimana membuat tabel kupon yang menolak id kembar, kode kembar, dan diskon di luar 1 sampai 100 sejak skema dibuat?',
    goal:
      'Tabel kupon ada dengan empat kolom sesuai urutan itu dan seluruh constraint di atas aktif.',
    datasetId: 'toko-kecil@1',
    concept: {
      body:
        'CREATE TABLE mendefinisikan bentuk data sebelum ada isinya. PRIMARY KEY memberi identitas unik per baris, NOT NULL memaksa kolom terisi, UNIQUE melarang nilai kembar, dan CHECK menolak nilai yang melanggar ekspresi. Constraint berlaku pada setiap INSERT dan UPDATE setelahnya, sehingga data buruk gagal masuk sejak awal, bukan ditemukan saat laporan sudah salah.',
      exampleSql:
        "CREATE TABLE hadiah (id INTEGER PRIMARY KEY, nama TEXT NOT NULL UNIQUE, poin INTEGER NOT NULL CHECK (poin >= 1));",
      pitfall:
        'CHECK yang mengevaluasi NULL dianggap lolos, karena NULL bukan false. Karena itu kolom yang diperiksa CHECK tetap perlu NOT NULL. Constraint juga tidak memperbaiki baris lama; ia hanya menjaga tulisan berikutnya.',
    },
    challenge: {
      bullets: [
        'Unit analisis: satu definisi tabel, bukan baris data.',
        'Nama tabel: kupon. Urutan kolom: id, kode, diskon, masa_berlaku.',
        'Constraint: PRIMARY KEY pada id, NOT NULL pada kode, diskon, dan masa_berlaku, UNIQUE pada kode, CHECK pada diskon antara 1 dan 100.',
        'Tidak ada data yang perlu diisi; misi ini hanya membentuk wadahnya.',
        'Kolom yang dibentuk: id, kode, diskon, masa_berlaku. Solusi diakhiri dengan pernyataan DDL; tidak perlu SELECT penutup.',
      ],
      requiredColumns: ['id', 'kode', 'diskon', 'masa_berlaku'],
      expectColumnNames: false,
    },
    hints: [
      'Kamu sedang membangun wadah, bukan mengisi data. Semua aturan ditulis di dalam definisi tabel.',
      'Tulis CREATE TABLE, lalu di dalam tanda kurung: kolom id dengan PRIMARY KEY, kode dengan NOT NULL dan UNIQUE, diskon dengan NOT NULL dan CHECK, serta masa_berlaku dengan NOT NULL.',
      'CREATE TABLE kupon (id INTEGER PRIMARY KEY, kode TEXT NOT NULL ..., diskon INTEGER NOT NULL CHECK (diskon BETWEEN 1 AND 100), ...); — lengkapi dua definisi yang belum utuh.',
    ],
    solutionSql: `CREATE TABLE kupon (
  id INTEGER PRIMARY KEY,
  kode TEXT NOT NULL UNIQUE,
  diskon INTEGER NOT NULL CHECK (diskon BETWEEN 1 AND 100),
  masa_berlaku TEXT NOT NULL
)`,
    debrief:
      'Constraint adalah aturan yang hidup bersama data, bukan catatan di dokumen terpisah. Setelah tabel ini ada, kode kupon kembar, diskon di luar 1–100, atau kolom wajib yang kosong akan ditolak oleh database. Perhatikan bahwa pemeriksaan skema membandingkan definisi tabelnya, jadi jenis kolom, urutan, dan bentuk constraint harus persis seperti yang diminta. Untuk toko, biaya membersihkan kupon salah jauh lebih besar daripada biaya menulis aturan sekali di awal.',
    transfer: {
      prompt:
        'Tambah satu aturan lagi: masa_berlaku tidak boleh kosong dan panjang kodenya minimal empat karakter.',
      missionId: 'm16',
    },
    eval: {
      solutionSql: `CREATE TABLE kupon (
  id INTEGER PRIMARY KEY,
  kode TEXT NOT NULL UNIQUE,
  diskon INTEGER NOT NULL CHECK (diskon BETWEEN 1 AND 100),
  masa_berlaku TEXT NOT NULL
)`,
      fixtures: { visible: 'visible', hidden: ['hidden-a', 'hidden-b'] },
      columns: { count: 0, expectNames: false },
      order: 'any',
      resultSelection: 'last-statement',
      state: { kind: 'schema' },
    },
    quiz: {
      question: 'Mengapa kolom diskon tetap butuh NOT NULL meskipun sudah punya CHECK?',
      options: [
        'Karena CHECK yang menerima NULL dianggap lolos, sehingga nilai kosong bisa masuk',
        'Karena NOT NULL membuat CHECK berjalan lebih cepat',
        'Karena CHECK hanya berlaku untuk teks',
      ],
      correct: 0,
      explain:
        'Ekspresi CHECK bernilai NULL dianggap bukan pelanggaran. Tanpa NOT NULL, baris dengan diskon kosong tetap bisa tersimpan.',
    },
  },

  {
    id: 'm16',
    order: 16,
    phase: 'praktik',
    title: 'Bagaimana mencatat dua pesanan susulan sebagai satu kesatuan?',
    skillIds: ['transaksi'],
    difficulty: 3,
    story:
      'Dua pesanan susulan dari satu pelanggan harus masuk bersamaan. Kalau pencatatan kedua gagal, pencatatan pertama tidak boleh tertinggal setengah jalan dan membuat omzet terlihat lebih besar dari seharusnya.',
    question:
      'Bagaimana menambahkan dua pesanan sekaligus sehingga keduanya berhasil atau tidak sama sekali?',
    goal:
      'Kedua baris baru ada di pesanan dan tidak ada baris lain yang berubah; transaksi dibuka dengan BEGIN dan ditutup dengan COMMIT.',
    datasetId: 'toko-kecil@1',
    concept: {
      body:
        'Secara default SQLite menyimpan setiap pernyataan sendiri-sendiri. BEGIN mengumpulkan beberapa perubahan menjadi satu transaksi, COMMIT menyimpan semuanya sekaligus, dan ROLLBACK membatalkan semuanya. Selama transaksi belum ditutup, perubahan hanya terlihat di sesi itu. Kalau satu pernyataan di tengah gagal, perubahan lain tidak boleh disimpan setengah-setengah.',
      exampleSql: `BEGIN;
UPDATE pelanggan SET kota = 'Tidak diketahui' WHERE kota IS NULL;
INSERT INTO pesanan (id, pelanggan_id, produk, total, tanggal)
SELECT 9001, (SELECT MIN(id) FROM pelanggan), 'Kopi Arabika', 50000, '2026-03-01'
WHERE NOT EXISTS (SELECT 1 FROM pesanan WHERE id = 9001);
COMMIT;`,
      pitfall:
        'Tanpa COMMIT, perubahan tidak pernah menjadi bagian data dan bisa hilang saat sesi berakhir. Sebaliknya, COMMIT yang dijalankan setelah ada pernyataan gagal bisa menyimpan sebagian pekerjaan yang seharusnya dibatalkan.',
    },
    challenge: {
      bullets: [
        'Unit analisis: dua baris baru pada tabel pesanan.',
        'Nilai tetap: id 9001 dan 9002, produk, total, dan tanggal seperti pada pertanyaan.',
        'pelanggan_id diambil dari pelanggan dengan id terkecil, bukan ditulis manual.',
        'Baris tidak ditambahkan dua kali bila id tersebut sudah ada.',
        'Kolom yang terisi pada baris baru: id, pelanggan_id, produk, total, tanggal. Solusi diakhiri dengan COMMIT; tidak perlu SELECT penutup.',
      ],
      requiredColumns: ['id', 'pelanggan_id', 'produk', 'total', 'tanggal'],
      expectColumnNames: false,
    },
    hints: [
      'Beberapa perubahan perlu dibungkus agar berhasil atau gagal bersama, bukan satu per satu.',
      'Buka dengan BEGIN, lakukan dua INSERT, lalu tutup dengan COMMIT. Agar aman diulang, setiap INSERT bisa memakai SELECT ... WHERE NOT EXISTS.',
      'BEGIN; INSERT INTO pesanan (...) SELECT 9001, (SELECT MIN(id) FROM pelanggan), ... WHERE NOT EXISTS (SELECT 1 FROM pesanan WHERE id = 9001); ... COMMIT;',
    ],
    solutionSql: `BEGIN;
INSERT INTO pesanan (id, pelanggan_id, produk, total, tanggal)
SELECT 9001, (SELECT MIN(id) FROM pelanggan), 'Kopi Arabika', 50000, '2026-03-01'
WHERE NOT EXISTS (SELECT 1 FROM pesanan WHERE id = 9001);
INSERT INTO pesanan (id, pelanggan_id, produk, total, tanggal)
SELECT 9002, (SELECT MIN(id) FROM pelanggan), 'Teh Hijau', 65000, '2026-03-02'
WHERE NOT EXISTS (SELECT 1 FROM pesanan WHERE id = 9002);
COMMIT;`,
    debrief:
      'Transaksi mengubah arti "berhasil": bukan per pernyataan, tetapi per kelompok. Dua pesanan susulan ini harus muncul bersama atau tidak sama sekali, sehingga laporan omzet tidak pernah melihat keadaan setengah jadi. Pelanggan diambil lewat MIN(id) supaya tidak ada id yang ditulis manual, dan WHERE NOT EXISTS membuat pencatatan aman dijalankan ulang tanpa menggandakan baris. Yang paling sering terlewat adalah COMMIT, yang membuat semua perubahan menguap tanpa pesan error.',
    transfer: {
      prompt:
        'Ulangi latihan yang sama, tetapi kali ini batalkan salah satu perubahan dengan ROLLBACK dan jelaskan keadaan akhir tabelnya.',
      missionId: 'm17',
    },
    eval: {
      solutionSql: `BEGIN;
INSERT INTO pesanan (id, pelanggan_id, produk, total, tanggal)
SELECT 9001, (SELECT MIN(id) FROM pelanggan), 'Kopi Arabika', 50000, '2026-03-01'
WHERE NOT EXISTS (SELECT 1 FROM pesanan WHERE id = 9001);
INSERT INTO pesanan (id, pelanggan_id, produk, total, tanggal)
SELECT 9002, (SELECT MIN(id) FROM pelanggan), 'Teh Hijau', 65000, '2026-03-02'
WHERE NOT EXISTS (SELECT 1 FROM pesanan WHERE id = 9002);
COMMIT;`,
      fixtures: { visible: 'visible', hidden: ['hidden-a', 'hidden-b'] },
      columns: { count: 0, expectNames: false },
      order: 'any',
      resultSelection: 'last-statement',
      structural: { requireTokens: ['begin', 'commit'] },
      state: { kind: 'table', tables: ['pesanan'] },
    },
    quiz: {
      question: 'Apa yang terjadi bila INSERT kedua gagal di tengah transaksi?',
      options: [
        'Seluruh perubahan dalam transaksi itu dibatalkan, termasuk INSERT pertama yang sudah tampak berhasil',
        'INSERT pertama tetap tersimpan karena sudah dieksekusi lebih dulu',
        'SQLite otomatis mengulang INSERT kedua sampai berhasil',
      ],
      correct: 0,
      explain:
        'COMMIT tidak pernah tercapai, sehingga INSERT pertama juga tidak menjadi bagian data. Perubahan yang belum di-commit dibatalkan saat transaksi ditutup, dan tidak ada catatan setengah jadi.',
    },
  },

  {
    id: 'm17',
    order: 17,
    phase: 'praktik',
    title: 'Bagaimana mempercepat pencarian pesanan milik satu pelanggan?',
    skillIds: ['indeks-plan'],
    difficulty: 2,
    story:
      'Halaman detail pelanggan terasa lambat karena setiap kali dibuka, SQLite membaca seluruh tabel pesanan untuk menemukan beberapa baris milik pelanggan itu. Tim ingin pencarian itu punya jalur pintas.',
    question:
      'Bagaimana membuat pencarian pesanan per pelanggan memakai indeks, bukan memindai seluruh tabel?',
    goal:
      'Sebuah indeks pada pesanan(pelanggan_id) ada, dan rencana query untuk WHERE pelanggan_id = 3 memakai indeks tersebut.',
    datasetId: 'toko-kecil@1',
    concept: {
      body:
        'Tanpa indeks, SQLite memakai SCAN: membaca baris satu per satu sampai semua ketemu. Indeks adalah struktur terurut pada satu atau beberapa kolom, sehingga pencarian nilai tertentu bisa langsung melompat ke posisinya dan rencana query berubah menjadi SEARCH ... USING INDEX. EXPLAIN QUERY PLAN memperlihatkan pilihan itu tanpa benar-benar menjalankan query.',
      exampleSql: `CREATE INDEX idx_pesanan_tanggal ON pesanan (tanggal);
EXPLAIN QUERY PLAN SELECT * FROM pesanan WHERE tanggal = '2026-01-01';`,
      pitfall:
        'Indeks tidak gratis: ia memakan ruang dan memperlambat INSERT, UPDATE, serta DELETE karena harus ikut diperbarui. Indeks pada kolom yang hampir semua nilainya sama juga jarang dipakai, karena memindai tabel justru lebih murah.',
    },
    challenge: {
      bullets: [
        'Unit analisis: satu objek indeks pada tabel pesanan.',
        'Kolom indeks: pelanggan_id.',
        'Rencana query untuk SELECT * FROM pesanan WHERE pelanggan_id = 3 harus memuat USING INDEX.',
        'Kolom yang diindeks: pelanggan_id. Solusi diakhiri dengan pernyataan pembuatan indeks; pemeriksaan rencana dilakukan terpisah.',
      ],
      requiredColumns: ['pelanggan_id'],
      expectColumnNames: false,
    },
    hints: [
      'Kamu tidak mengubah data dan tidak mengubah hasil query. Yang berubah hanya cara SQLite mencarinya.',
      'Buat indeks dengan nama sendiri pada tabel pesanan dan kolom pelanggan_id, lalu periksa rencananya dengan EXPLAIN QUERY PLAN.',
      'CREATE INDEX <nama_indeks> ON pesanan (<kolom>); — ganti nama indeks dan kolom dengan yang disebut di pertanyaan.',
    ],
    solutionSql:
      'CREATE INDEX idx_pesanan_pelanggan ON pesanan (pelanggan_id)',
    debrief:
      'Indeks mengubah biaya pencarian, bukan hasilnya. Sebelum indeks, rencana query berkata SCAN pesanan; sesudahnya menjadi SEARCH pesanan USING INDEX. Inilah yang membuat halaman detail pelanggan tetap cepat ketika tabel pesanan tumbuh. Trade-off-nya nyata: setiap penulisan pesanan baru harus memperbarui indeks juga, jadi indeks dipasang pada kolom yang sering dipakai untuk menyaring atau menghubungkan, bukan pada semua kolom.',
    transfer: {
      prompt:
        'Bandingkan rencana query sebelum dan sesudah indeks untuk pencarian berdasarkan tanggal, lalu putuskan apakah indeks tambahan itu layak.',
      missionId: 'm18',
    },
    eval: {
      solutionSql:
        'CREATE INDEX idx_pesanan_pelanggan ON pesanan (pelanggan_id)',
      fixtures: { visible: 'visible', hidden: ['hidden-a', 'hidden-b'] },
      columns: { count: 0, expectNames: false },
      order: 'any',
      resultSelection: 'last-statement',
      state: {
        kind: 'plan',
        mustContain: ['using index'],
        probeSql: 'SELECT * FROM pesanan WHERE pelanggan_id = 3',
      },
    },
    quiz: {
      question: 'Apa yang ditunjukkan EXPLAIN QUERY PLAN?',
      options: [
        'Rencana langkah yang akan dipakai SQLite untuk menjalankan query, tanpa menjalankan query itu',
        'Isi tabel yang akan diubah oleh query',
        'Perkiraan waktu eksekusi dalam milidetik',
      ],
      correct: 0,
      explain:
        'EXPLAIN QUERY PLAN hanya memperlihatkan strategi akses, misalnya SCAN atau SEARCH USING INDEX. Query-nya sendiri tidak dijalankan.',
    },
  },

  {
    id: 'm18',
    order: 18,
    phase: 'proyek',
    title: 'Pelanggan mana yang paling penting berdasarkan omzet?',
    skillIds: ['capstone'],
    difficulty: 3,
    story:
      'Akhir tahun, pemilik toko ingin mengundang tiga pelanggan teratas ke program apresiasi. Ia tidak peduli siapa yang paling sering datang; yang ia hitung adalah total uang yang benar-benar dibelanjakan.',
    question:
      'Siapa tiga pelanggan dengan omzet tertinggi bila diurutkan dari omzet terbesar, lalu nama A–Z saat omzetnya sama?',
    goal:
      'Tepat tiga baris berisi nama dan omzet; hanya pelanggan yang punya pesanan; urut omzet menurun lalu nama menaik.',
    datasetId: 'toko-kecil@1',
    concept: {
      body:
        'Misi ini merangkai beberapa skill sekaligus: JOIN menyatukan pesanan dengan pemiliknya, SUM(total) menghitung omzet, GROUP BY menentukan bahwa satu baris mewakili satu pelanggan, ORDER BY memberi peringkat, dan LIMIT memotong daftarnya. Tie-break pada nama membuat urutan bisa direproduksi: dua pelanggan dengan omzet sama tidak bertukar posisi setiap kali query dijalankan.',
      exampleSql: `SELECT p.nama, SUM(o.total) AS omzet
FROM pelanggan p
JOIN pesanan o ON o.pelanggan_id = p.id
GROUP BY p.id, p.nama
ORDER BY omzet DESC, p.nama ASC
LIMIT 3;`,
      pitfall:
        'Mengelompokkan berdasarkan nama akan menggabungkan dua pelanggan berbeda yang kebetulan bernama sama, sehingga omzet mereka dijumlahkan seolah satu orang. Kelompokkan berdasarkan id, lalu bawa namanya. LIMIT tanpa ORDER BY juga tidak punya arti: tiga baris yang keluar bisa berubah-ubah.',
    },
    challenge: {
      bullets: [
        'Unit analisis: satu baris per pelanggan yang pernah memesan.',
        'Kolom hasil: nama, omzet.',
        'Omzet adalah SUM(total) dari seluruh pesanan pelanggan itu.',
        'Hanya tiga baris teratas yang ditampilkan.',
        'Urutan dinilai: omzet menurun, lalu nama A–Z bila omzetnya seri.',
        'Pelanggan tanpa pesanan tidak masuk hasil.',
      ],
      requiredColumns: ['nama', 'omzet'],
      expectColumnNames: true,
    },
    hints: [
      'Pertanyaan ini butuh empat langkah: menggabungkan, menjumlahkan, mengurutkan, lalu memotong. Susun satu query yang memuat semuanya.',
      'Mulai dari pelanggan, JOIN ke pesanan lewat pelanggan_id, kelompokkan per pelanggan, jumlahkan total, lalu urutkan dan ambil tiga baris.',
      'SELECT p.nama, SUM(o.total) AS omzet FROM pelanggan p JOIN pesanan o ON ... GROUP BY p.id, p.nama ORDER BY ... LIMIT 3;',
    ],
    solutionSql: `SELECT p.nama AS nama, SUM(o.total) AS omzet
FROM pelanggan p
JOIN pesanan o ON o.pelanggan_id = p.id
GROUP BY p.id, p.nama
ORDER BY omzet DESC, p.nama ASC, p.id ASC
LIMIT 3`,
    debrief:
      'Proyek ini menunjukkan bahwa satu pertanyaan bisnis biasanya membutuhkan beberapa operasi yang saling menopang. JOIN menentukan siapa pemilik pesanan, SUM mengubah nilai transaksi menjadi omzet, GROUP BY menetapkan grain per pelanggan, dan ORDER BY bersama tie-break membuat peringkat yang stabil. Perhatikan dua jebakan data: nama yang sama bisa dimiliki dua id berbeda, dan omzet bisa seri — keduanya membuat pengelompokan atau pengurutan yang malas menghasilkan jawaban yang berbeda di toko lain. Bagi pemilik toko, tiga nama ini adalah dasar keputusan program loyalitas, jadi grain dan tie-break bukan detail teknis semata.',
    transfer: {
      prompt:
        'Ulangi peringkat yang sama di tingkat kota: tampilkan tiga kota dengan omzet tertinggi beserta totalnya, dan tangani kota yang kosong sebagai satu kelompok tersendiri.',
      missionId: 'm13',
    },
    eval: {
      solutionSql: `SELECT p.nama AS nama, SUM(o.total) AS omzet
FROM pelanggan p
JOIN pesanan o ON o.pelanggan_id = p.id
GROUP BY p.id, p.nama
ORDER BY omzet DESC, p.nama ASC, p.id ASC
LIMIT 3`,
      fixtures: { visible: 'visible', hidden: ['hidden-a', 'hidden-b'] },
      columns: { count: 2, names: ['nama', 'omzet'], expectNames: true },
      order: 'required',
      resultSelection: 'last-with-columns',
    },
    prediction: {
      kind: 'rowCount',
      prompt: 'Sebelum menjalankan: berapa baris yang akan dihasilkan?',
      options: ['3 baris', '24 baris', '48 baris'],
      answer: '3 baris',
    },
  },
];
