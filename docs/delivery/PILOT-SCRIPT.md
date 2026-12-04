# PILOT SCRIPT — 5 pengguna, 30 menit

Tujuan: menguji **pembelajaran**, bukan estetika. Metode: moderasi tanpa membantu, rekam layar
bila diizinkan, catat momen berhenti. Ini bukan user testing skala besar — 5 orang cukup untuk
menemukan hambatan pertama.

## Sebelum sesi (5 menit)

- Buka https://jensuid.github.io/ruang-sql/ di Chrome, mode terang, lebar desktop.
- Pastikan data browser bersih (profil incognito) agar progres mulai dari nol.
- Jelaskan: “Kamu akan mencoba aplikasi belajar SQL. Tidak ada jawaban benar untukmu; yang diuji
  aplikasinya, bukan kamu. Aku tidak akan membantu kecuali kamu bertanya.”
- Minta izin merekam layar. Data tetap lokal; laporan hanya diekspor bila peserta setuju.

## Tugas (20 menit)

| # | Tugas | Yang diamati | Berhasil bila |
|---|---|---|---|
| 1 | Buka aplikasi dan mulai misi pertama. Jelaskan dengan kata sendiri apa yang diminta. | Apakah brief & pertanyaan dipahami tanpa onboarding | Menyebut pertanyaan/grain dengan benar |
| 2 | Selesaikan misi 1 tanpa bantuan. | Apakah editor & tombol Run ditemukan; apakah hasil dibaca | Lulus mandiri |
| 3 | Kerjakan misi 5 sampai **gagal**, lalu baca feedback dan perbaiki. | Apakah diagnosis dipahami; apakah pengguna tahu langkah berikutnya | Lulus setelah ≥1 perbaikan, tanpa solusi |
| 4 | Minta Hint 1 (bila macet), lanjutkan. | Apakah hint membantu tanpa memberi jawaban | Lulus dengan hint, tanpa membuka solusi |
| 5 | Setelah lulus, buka Explore, impor CSV 3 baris, jalankan satu query. | Apakah workflow data ditemukan dan dipahami | Query berjalan, tabel muncul di schema |
| 6 | (Opsional) Buka misi perpustakaan `p04` — buku yang tak pernah dipinjam. | Apakah konsep LEFT JOIN tertransfer ke skema baru | Lulus pada percobaan pertama |

## Lembar observasi

| Tugas | Berhasil? | Waktu | Bantuan diminta | Kutipan peserta | Catatan |
|---|---|---|---|---|---|
| 1 | | | | | |
| 2 | | | | | |
| 3 | | | | | |
| 4 | | | | | |
| 5 | | | | | |
| 6 | | | | | |

Catat khusus: momen berhenti >20 detik, kesalahpahaman istilah, klik yang salah berulang,
dan kalimat peserta saat membaca feedback.

## Ambang keputusan (spec §10)

| Metrik | Target | Cara membaca |
|---|---|---|
| First value | ≥50% peserta menyelesaikan misi pengantar | tugas 2 |
| Lulus tanpa solusi | ≥35% tantangan | laporan: “Lulus tanpa membuka solusi” |
| Transfer | ≥30% peserta lulus variasi | tugas 6 atau laporan: transfer rate |
| Retensi | ≥20% kembali dalam 7 hari | proxy lokal: ≥2 hari aktif |

Setelah sesi, buka **My Work → Laporan belajar**, klik **JSON/CSV**, simpan per peserta.
Jangan mengumpulkan teks SQL: laporan memang tidak memuatnya.

## Setelah 5 sesi

- Jika first value & lulus tanpa solusi tercapai → lanjutkan konten (12 misi perpustakaan / dataset
  ketiga).
- Jika tidak → perbaiki onboarding, feedback, atau hint lebih dulu. Lampirkan kutipan peserta
  sebagai bukti di `docs/agent/QA-EVIDENCE.md`.
- Masalah teknis → `docs/agent/DEFECTS.md` dengan langkah reproduksi.
