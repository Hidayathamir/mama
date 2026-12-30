# Technical Implementation Plan — Mama (Mobile Web)

**Versi:** 0.4
**Status:** rencana implementasi prototipe berdasarkan keputusan Grill Me mobile-first; audit konsistensi atas versi 0.3.
**Dokumen desain:** GDD_Mama_Web_v0.6.md.
**Target:** satu hari kehidupan mama pada fase warung nasi kuning, dimainkan di browser mobile landscape.
**Bahasa project:** kode dan modul dalam Inggris; UI/dialog bahasa Indonesia, mata uang rupiah.

> GDD menentukan perilaku game; TIP menentukan cara membangun dan menguji Tahap 1. Jika konflik, jelaskan dan minta keputusan. Angka/rincian teknis yang belum disepakati adalah usulan atau test fixture, bukan balancing final.

## 1. Keputusan teknis yang disepakati

| Area | Keputusan |
|---|---|
| Engine & bahasa | Babylon.js + TypeScript; tidak perlu Rust/WASM untuk prototipe |
| Platform | Browser mobile sebagai satu-satunya target wajib prototipe; desktop opsional, rendah prioritas |
| Orientasi | Landscape |
| Kamera | Elevated angled top-down, mengikuti mama otomatis, sudut tetap, tanpa rotasi manual |
| Kontrol | Joystick virtual kiri, tombol aksi kontekstual kanan; menu sederhana, tanpa minigame |
| Dunia | Desa low-poly 3D seamless berisi tiga lokasi prototipe: rumah/dapur, pasar, warung |
| Aset | Placeholder dibuat lewat kode; aset low-poly berizin dikustomisasi setelah validasi gameplay |
| HUD | Hari/jam, uang, energi; detail kesehatan/hubungan lewat menu, feedback kontekstual |
| Performa | Target stabil 30 FPS pada Android kelas menengah, 60 FPS bila mampu; belum terukur |
| Arsitektur | Pure TypeScript game logic terpisah dari Babylon.js rendering/controls; modul sesuai kebutuhan |
| Hosting | Static hosting, tanpa backend, VPS, database eksternal atau akun |
| Save | Autosave lokal + ekspor/impor backup sebagai target produk; rencana Tahap 1 hanya state dalam memori |
| Distribusi | PWA installable dan offline setelah cache siap merupakan target produk; usulan implementasi Tahap 2 setelah prototipe |
| Interupsi | Auto-pause ketika aplikasi background, resume tanpa catch-up ketika kembali aktif |
| Workflow | Git, commit setelah milestone teruji; AI coding agent mengelola source |
| Balancing/testing | Konfigurasi terpusat, teks terpisah, test otomatis dan playtest mobile |
| Cakupan | Satu hari, tidak ada save persisten, game over, checkpoint, pendidikan lengkap atau progres bertahun-tahun pada Tahap 1 |

Tidak ada keputusan membeli aset, menyiapkan monetisasi, publikasi umum, atau push ke remote Git tertentu. Jangan lakukan tanpa persetujuan.

## 2. Lingkungan development dan workflow

### Prasyarat dan usulan tooling

- Node.js dan npm versi kompatibel dengan tool yang dipilih; Git; AI coding agent dengan akses folder project.
- Usulan stack minimal: Vite vanilla TypeScript (strict), paket npm @babylonjs/core, HTML/CSS untuk touch controls/HUD, Vitest untuk unit tests. Usulan WebGL sebagai baseline rendering mobile; WebGPU/WASM bukan dependency. Playwright atau alat pengujian browser sejenis opsional untuk smoke tests.
- Gunakan lockfile, versi aktual yang diperiksa dan dicatat di README. Tidak perlu framework UI berat, container, layanan backend atau server game.
- Android kelas menengah fisik untuk gate mobile. Browser desktop/mobile emulation berguna saat development tetapi bukan pengganti pengujian nyata. Perangkat/browser dan metode ukur ditetapkan saat M1.

### Inisialisasi dan pengujian lokal

1. Periksa folder, dokumentasi dan perubahan existing; jika baru, inisialisasi Git. Jangan menimpa pekerjaan pemilik.
2. Bootstrap TypeScript + Babylon.js dengan tooling ringan yang dipilih (usulan default Vite; alternatif boleh diajukan dan dicatat). Pasang Babylon.js melalui npm, konfigurasi typecheck/test dan simpan lockfile. Buat canvas 3D, overlay touch serta halaman bootstrap.
3. Sediakan script konsisten (usulan): npm run dev, npm run typecheck, npm test (non-watch), npm run build, npm run preview. Dokumentasikan cara menjalankan sesungguhnya.
4. Jalankan dev server/preview lokal; uji browser. Untuk perangkat Android di jaringan lokal yang sama, gunakan alamat LAN pengembang dan opsi host bila diizinkan. Jangan membuka port ke internet; LAN HTTP hanya untuk prototipe, bukan uji PWA secure context.
5. Jalankan build production statis ke dist/, uji dengan preview/hosting statis yang disetujui; jangan hanya membuka file HTML lewat file://.
6. Lakukan gate manual mobile dan tes otomatis sesuai milestone, catat hasil nyata, lalu commit Git. Jika tidak punya akses perangkat, minta pemilik menjalankan gate, jangan menyatakan lulus sebelum diverifikasi.

### Distribusi

Prototipe dimainkan secara lokal atau preview statis privat yang disetujui. Tidak perlu deployment publik atau account backend. Final PWA memakai HTTPS, manifest dan service worker; port LAN HTTP biasa tidak cukup untuk uji instalasi/offline. Hosting/provider spesifik belum dipilih. Rencana saat ini menempatkan PWA dan persistent save pada Tahap 2 agar batas prototipe tetap kecil. Ini usulan roadmap implementasi, bukan pengurangan target produk. Jika ingin mempercepatnya, konfirmasi perubahan scope sebelum menambahkannya.

## 3. Struktur project (usulan awal fleksibel)

Tambahkan modul hanya sewaktu diperlukan:

```text
mama-web/
  README.md
  .gitignore
  package.json
  package-lock.json
  tsconfig.json
  vite.config.ts                 # jika memilih Vite
  index.html
  docs/
    GDD_Mama_Web_v0.6.md
    Technical_Implementation_Plan_Mama_Web_v0.4.md
    TEST_REPORT.md
  src/
    main.ts
    core/
      types.ts
      gameState.ts
      actions.ts
      clock.ts
      economy.ts
      inventory.ts
      sales.ts
      health.ts
      relationship.ts
    config/
      balance.ts
      texts.ts
    world/
      scene.ts
      map.ts
      character.ts
      camera.ts
    input/
      touchControls.ts
      lifecycle.ts
    ui/
      hud.ts
      interactionMenu.ts
      choiceFeedback.ts
      daySummary.ts
      styles.css
  tests/
    core/
  public/                        # aset lokal bila diperlukan
  dist/                          # hasil build, bukan source
```

Core tidak mengimpor Babylon.js, DOM, storage maupun API browser; masukan waktu, jarak/posisi dan RNG diinjeksi melalui adapter/parameter. Layer browser dan Babylon.js mengelola renderer, input, posisi karakter, lifecycle, interaksi dan tampilan, bukan memodifikasi uang/stok sendiri. Hindari abstraksi berlebihan. Abaikan dist, node_modules, log lokal dan credentials di Git; tidak perlu secret.

## 4. Arsitektur dan state

```text
Touch joystick / tombol aksi / menu
               |
               v
   adapter input + validasi lokasi
               |
               v
  core TypeScript: dispatch + aturan simulasi
               |
               v
       state + hasil aksi
               |
               v
 Babylon.js scene / HUD / feedback / ringkasan
```

- Satu state lokal sebagai sumber kebenaran. Core memiliki seluruh aturan ekonomi/waktu/energi/hubungan; UI/renderer membaca view model dan mengirim aksi terdefinisi. Tidak ada remote RPC atau server otoritatif.
- Gunakan tipe TypeScript dan validasi runtime. Integer untuk rupiah/jumlah barang. Transaksi atomik: periksa seluruh prasyarat sebelum mutasi; tolak input invalid dan double action tanpa efek samping.
- Jangan menggantungkan ekonomi pada animasi NPC/hitbox pembeli. Simulasi menentukan transaksi; visual hanya merepresentasikan hasil.
- Tick simulasi dan frame rendering terpisah; delta waktu aktif dikonversi menjadi menit simulasi dengan accumulator/step terkontrol agar interval penjualan dapat diproses tepat sekali. Jangan memberi keuntungan karena FPS tinggi atau melakukan catch-up ketika background.
- Game single-player lokal tidak menyediakan jaminan anti-cheat terhadap pemilik perangkat; validasi ditujukan menjaga konsistensi state, bukan keamanan ekonomi multiplayer.

### State minimum prototipe (usulan)

| Kelompok | Field/isi |
|---|---|
| Sesi | sessionId, dayIndex, phase = warung, dayFinished, revision |
| Jam | minuteOfDay, pauseReasons, speedMode, accumulator waktu aktif |
| Uang | cashRupiah, pemasukan dan pengeluaran hari ini |
| Stok | bahan/resep sederhana, nasi kuning siap jual, jumlah terjual/sisa, catatan bahan yang dipersiapkan untuk esok |
| Warung | open/closed, priceTier, progres interval penjualan |
| Mama | energy, health, waktu kerja/istirahat yang relevan |
| Anak | relationshipValue internal, interaksi harian sudah dipakai, ringkasan keputusan |
| Ringkasan | saldo awal/akhir, produksi, penjualan, aktivitas, perubahan stat |

View model menampilkan kategori hubungan dan arah perubahan, bukan persentase mentah. Tidak ada child progression, utang, penyakit lengkap, game over, checkpoint atau statistik karier palsu di prototipe.

### Kontrak interaksi (usulan minimum)

Core menerima aksi terdefinisi, actionId, request/action token unik untuk transaksi, parameter minimal, dan konteks yang diperoleh dari adapter (misalnya zona/jarak aktual mama, bukan input menu yang bebas). Mengembalikan ActionResult berhasil/gagal, feedback aktual/potensial, revision; UI membaca state tampilan hanya saat berubah. Contoh: OpenInteraction, CloseInteraction, BuyIngredients, CookPortions, PrepareIngredients, SetPriceTier, OpenStall, CloseStall, Rest, TalkToChild, SetTimeSpeed, Sleep.

Core menolak aksi pada sesi/hari yang salah, lokasi tidak sesuai, parameter tidak valid, menu yang tidak sesuai, saldo/stok/energi kurang, aksi yang sudah selesai atau token ganda. Harga dan stat dihitung core, bukan menu. Gunakan guard klik ganda dan idempotensi sederhana. Tidak perlu middleware jaringan. Saat menu/lifecycle pause, hanya aksi menu yang sah boleh dijalankan jika game aktif; lifecycle pause memblokir aksi gameplay.

## 5. Konfigurasi balancing dan teks

Semua parameter gameplay yang dapat diubah saat playtest berada di `src/config/balance.ts`, termasuk waktu, harga, jumlah stok, biaya, perubahan stat, interval permintaan, batas dan kategori hubungan. UI menerima nilai tampilan/opsi dari core. `src/config/texts.ts` menyimpan teks UI, dialog, label, notifikasi dan pesan gagal; gunakan key yang konsisten, bukan teks yang tersebar dalam setiap modul. Rupiah ditampilkan dalam format Indonesia (contoh Rp10.000); state uang integer.

**Nilai awal tidak dikunci.** Coding agent boleh membuat fixture yang menghasilkan semua jalur uji, mencatatnya dalam README/TEST_REPORT dan menandainya SEMENTARA. Berikut contoh konfigurasi untuk menjelaskan desain, bukan permintaan angka final:

| Parameter contoh | Nilai uji yang bisa diubah |
|---|---|
| Mulai hari | 03.00 |
| Jadwal acuan | Buka sekitar 06.00, tutup sekitar 12.00, istirahat siang, belanja sore, tidur sekitar 21.00 |
| Durasi satu hari aktif | Uji sekitar 10–15 menit nyata pada kecepatan normal; ukur lewat playtest, bukan angka yang telah disepakati |
| Mata uang | Rupiah; contoh modal awal Rp100.000 |
| Produk awal | Satu produk nasi kuning; resep disederhanakan menjadi unit bahan per porsi |
| Tiga harga | Contoh Rp6.000 / Rp8.000 / Rp10.000; tentukan biaya bahan fixture agar tiap tier masuk akal |
| Energi, kesehatan, hubungan internal | Contoh skala 0–100, kategori hubungan kualitatif |
| Permintaan | Interval simulasi dapat dikonfigurasi; tier murah cenderung lebih sering, mahal lebih jarang, tanpa jaminan laba tertinggi |

Jangan menganggap Rp5.000 per empat kue titipan dari GDD sebagai harga balancing wajib, dan jangan memakai nilai tersebut untuk harga nasi kuning.

## 6. Spesifikasi executable prototipe

### 6.1 Peta dan karakter

- Rumah: spawn, dapur, tempat tidur/istirahat, titik dialog anak.
- Pasar: satu kios bahan baku dengan opsi jumlah pembelian.
- Warung nasi kuning: meja/etalase placeholder, titik interaksi harga/buka/tutup, tempat menjaga warung.
- Jalur pendek menghubungkan tiga lokasi; peta kecil, navigasi mudah.
- Bangun mesh primitive Babylon.js untuk bangunan, jalur, titik interaksi dan batas peta, dengan ID, koordinat/ukuran konsisten. Semua lokasi di satu scene tanpa loading screen. Bangun scene satu kali per sesi, dispose resources ketika restart; cegah duplikasi listener/mesh.
- Karakter mama placeholder bergerak relatif arah layar pada ground plane dengan kecepatan konsisten, batas/kolisi sederhana; NPC anak placeholder tanpa AI kompleks. Kamera elevated angled top-down mengikuti mama, sudut tetap, tanpa rotasi/pinch manual. Joystick kiri dan tombol aksi kontekstual kanan mendukung touch bersamaan, target terdekat yang sah; jarak/zona divalidasi kembali saat aksi. Lepas/reset input pada pointerup/cancel atau interupsi agar gerakan tidak tersangkut. Tidak perlu rig, model final, sekolah atau karakter pendukung lengkap.
- Tidak perlu aset eksternal untuk lulus prototipe. Penjualan dapat tampil sebagai transaksi/feedback; avatar pembeli sederhana opsional jika tidak menghambat gameplay.

### 6.2 Jam simulasi

- Core memajukan waktu simulasi dengan delta waktu dan laju terkonfigurasi. Waktu hari dalam menit simulasi; 03.00 = 180.
- Waktu berjalan saat mama bergerak dan melakukan aktivitas. **Klarifikasi implementasi yang diusulkan saat audit GDD:** waktu normal juga berjalan saat karakter diam di luar menu/dialog agar menunggu pembeli tidak macet. Ini belum persetujuan eksplisit, jadi dokumentasikan sebagai asumsi prototipe.
- Menu/dialog yang sah menghentikan clock dan penjualan. Gunakan satu mekanisme pause terpusat; pastikan menu tertutup/cancel atau sesi restart tidak meninggalkan clock membeku. Gunakan pauseReasons terpisah (menu/dialog, manual, background, orientasi tidak sesuai). Lifecycle adapter mendeteksi visibilitychange/pagehide dan sinyal relevan, menghentikan simulasi ketika halaman tersembunyi (termasuk lock/pindah aplikasi), mereset joystick dan timestamp saat kembali; resume hanya jika tidak ada alasan pause lain. Hentikan advance/render yang tak diperlukan saat background. Jangan menghitung delta waktu tersembunyi, penjualan, atau regenerasi saat kembali. Uji pada perangkat; gangguan OS yang tidak terdeteksi merupakan limitasi yang perlu dicatat.
- Aksi terpilih mengonsumsi waktu sesuai konfigurasi; jangan menagih durasi dua kali. Usulan teknis: aksi sederhana resolve melalui transaksi dan advanceTime terkontrol, tanpa animasi panjang; semua sistem berbasis waktu menerima increment yang sama.
- Fast-forward tersedia ketika menunggu/tidak ada keputusan; penjualan/efek waktu dihitung konsisten. Interaksi penting/kondisi kritis mengembalikan kecepatan normal. Jangan melompati interaksi yang harus ditangani.
- Jam bukan checklist: pemain boleh membuka/tutup di luar jadwal acuan, tidak belanja atau tidak berjualan.
- Sleep mengakhiri simulasi prototipe dan membuka ringkasan. Jaga agar pemain selalu bisa mencapai akhir hari meski energi/uang habis. Penanganan batas hari (misalnya jika tidak memilih tidur sampai larut) adalah detail uji, bukan game over. Jangan menyembunyikan biaya atau menduplikasi penjualan setelah hari selesai.

### 6.3 Ekonomi, bahan dan memasak

- Mulai dengan fixture modal dan bahan yang cukup untuk mencoba satu hari. Perlihatkan jumlah bahan dan saldo.
- Belanja: pilih jumlah di pasar, periksa saldo, kurangi kas sebesar biaya pembelian tepat sekali, dan tambah stok bahan. Gunakan waktu sesuai konfigurasi; konsumsi energi diintegrasikan pada M5.
- Memasak: pilih jumlah nasi kuning di dapur; periksa jumlah bahan, kurangi stok bahan dan tambah produk jadi sesuai resep, serta konsumsi waktu. Validasi dan konsumsi energi diintegrasikan pada M5. **Jangan mengurangi kas lagi untuk bahan yang sudah dibeli.** Tidak perlu memasak bahan secara terpisah atau minigame.
- Persiapan sore: aktivitas opsional di dapur untuk menyiapkan bahan yang sudah dimiliki bagi penjualan esok hari. Usulan implementasi minimum: pilih jumlah unit bahan yang dipersiapkan, validasi stok, catat unit siap persiapan sebagai bagian dari stok (bukan stok baru), dan konsumsi waktu; integrasikan energi pada M5. Hindari menghitung stok yang sama dua kali atau mengurangi kas untuk bahan yang sudah dibeli. Jika bahan tersebut dipakai/dikonsumsi hari ini, sesuaikan catatan kesiapan. Tampilkan kesiapan di ringkasan akhir hari. Tidak perlu simulasikan resep terpisah, bonus efisiensi atau hari kedua pada prototipe; detail manfaat hari berikutnya dibahas setelah playtest. Pemain boleh melewatkan persiapan.
- Harga tiga tingkat (murah/normal/mahal) merupakan keputusan final; nominal belum final. Core menghitung harga. Usulan: pilih saat mengatur warung; atur kapan perubahan boleh dilakukan melalui konfigurasi sebelum playtest.
- Bukan kewajiban memasukkan kue titipan pada prototipe pertama; mekanik dua arah titipan yang sudah ditetapkan GDD dikerjakan Tahap 2. Jangan mengubah model ekonomi asli. Pengeluaran keluarga rutin penuh juga ditambahkan Tahap 2; jika prototipe memakai biaya contoh, labeli sementara.

### 6.4 Penjualan otomatis

Warung buka, mama berada di area menjaga warung, stok tersedia, waktu tidak pause, dan hari belum selesai merupakan prasyarat penjualan. Pada setiap interval permintaan, core menentukan jumlah porsi yang ingin dibeli berdasarkan permintaan dan tier harga. **Jumlah terjual = minimum(jumlah yang diminta pembeli, stok siap jual yang tersedia).** Jika permintaan nol, tidak ada penjualan. Jangan otomatis menjual semua stok pada setiap interval. Kurangi stok sebesar jumlah terjual, tambahkan kas sebesar jumlah terjual × harga per porsi, dan catat pendapatan tepat sekali. Jumlah permintaan dan harga aktual ditentukan oleh konfigurasi sementara.

- Murah cenderung meningkatkan jumlah pembeli; mahal menurunkan permintaan; tidak ada tier yang otomatis menang untuk setiap situasi.
- Stok habis atau mama pergi/memilih tutup menghentikan transaksi. Tidak ada pegawai dan tidak ada penjualan otomatis dari warung tertutup.
- Jangan menghitung satu waktu penjualan dua kali saat mode kecepatan berubah; saat mempercepat waktu, proses seluruh interval yang memang terlewati, dengan batas stok.
- Gunakan permintaan deterministik untuk uji pertama, kemudian boleh memakai seed terkontrol jika perlu variasi. Ramalan cuaca/jumlah pembeli lengkap ditunda ke Tahap 2.
- Interaksi pelanggan khusus tidak wajib untuk tahap ini; setidaknya satu kejadian pilihan anak sudah menjadi target konsekuensi.

### 6.5 Energi, kesehatan dan hubungan

- Energi berkurang ketika mama melakukan aktivitas; rest mengembalikannya menurut konfigurasi tanpa melewati batas.
- Kesehatan berubah lebih lambat dan dapat terpengaruh oleh aktivitas berlebihan/kurang istirahat. Tampilkan pengaruh lewat menu detail dan feedback/peringatan kontekstual. Tidak perlu empat kondisi sakit lengkap, biaya pengobatan, atau game over di Tahap 1.
- Jam/energi memengaruhi keputusan; jangan menghilangkan semua kontrol atau mengunci pemain ketika energi rendah. Sediakan istirahat dan akhir hari.
- Satu dialog anak bercabang di rumah: misalnya menemani anak vs mempersiapkan dagangan vs menjelaskan bahwa mama perlu istirahat. Contoh dampak: menemani meningkatkan hubungan dan menghabiskan waktu/energi; persiapan jualan memakai waktu dan dapat mengecewakan anak bergantung konteks; istirahat membantu pemulihan.
- Usulan sederhana untuk mencegah farming hubungan: satu kejadian dialog utama dengan dampak stat sekali per hari. Pilihan tambahan atau riwayat beberapa hari masuk Tahap 2.
- Anak tetap NPC; tidak ada kontrol langsung pemain untuk mengatur usaha/belajar anak. Tidak ada simulasi pendidikan pada prototipe.
- Tampilkan dampak aktual vs potensi, misalnya “Hubungan meningkat ↑”, “Energi menurun ↓”, dan “Waktu persiapan berkurang”. Jangan menampilkan persentase peluang masa depan yang belum disimulasikan.

### 6.6 UI minimum

HUD permanen: hari/jam, uang, energi. Menu detail menampilkan kesehatan dan hubungan kualitatif (renggang/baik/dekat), sementara peringatan kesehatan dan feedback perubahan hubungan tampil kontekstual. Jangan memenuhi layar dengan statistik.
- Menu interaksi kontekstual: tindakan, biaya, waktu, jumlah input, konsekuensi yang relevan, opsi batal.
- Umpan balik keputusan yang mudah dibaca; pesan penolakan aksi (stok kurang, uang kurang, energi kurang, jarak tidak sesuai) dalam Indonesia.
- Kontrol fast-forward/normal yang jelas.
- Ringkasan akhir hari: kas awal/akhir, pendapatan, biaya, jumlah produksi/terjual/sisa, kesiapan bahan esok, perubahan energi/kesehatan/hubungan, pilihan penting; tampilkan hasil aktual, bukan sukses/gagal hidup.
- Layout landscape touch-first, joystick kiri, tombol aksi kanan, label kontekstual, area sentuh nyaman, kontras/keterbacaan dan safe area layar. Usulan UX: jika portrait, pause dan tampilkan ajakan memutar perangkat; jangan mengandalkan orientation lock selalu didukung. Desktop/keyboard opsional, tidak menjadi gate. Uji perangkat Android fisik.

## 7. Milestone pelaksanaan

Kerjakan berurutan. Tiap milestone menghasilkan sesuatu yang bisa diuji, log pengujian dan commit setelah gate milestone tersebut lulus. Jika perangkat mobile fisik tidak tersedia, kerjakan tes yang tersedia dan minta pemilik menjalankan gate manual sebelum melanjutkan. Browser emulation bukan bukti performa mobile.

**Aturan dependensi:** uji hanya sistem yang sudah tersedia pada milestone berjalan. Logika pembelian/produksi pada M3 menggunakan uang, stok dan waktu; jangan membuat sistem energi/kesehatan lebih awal hanya untuk lulus uji. Pada M5, integrasikan biaya/validasi energi ke transaksi yang sudah ada dan jalankan ulang regression test. Begitu pula waktu pada M2 diuji tanpa penjualan; saat M4 sudah memiliki penjualan, uji ulang pause dan fast-forward bersama penjualan. Tes yang belum relevan diberi status tertunda sampai milestone yang sesuai, bukan gagal atau lulus. Semua tes relevan harus lulus pada M7.

| ID | Lingkup | Gate keberhasilan |
|---|---|---|
| M1 — Peta & pergerakan | Bootstrap TypeScript/Babylon.js dengan tooling ringan (usulan Vite), peta seamless tiga lokasi, karakter placeholder, kamera tetap mengikuti, joystick/tombol touch | Build berhasil; browser mobile landscape: karakter muncul, semua lokasi dapat dicapai, kamera/joystick benar, tidak ada duplikasi/error penghambat; catat baseline FPS |
| M2 — Waktu & interaksi | Clock, pause menu/dialog/background, orientasi, fast-forward, action routing/validasi, interaksi test | Clock normal; menu dan interupsi pause/resume tanpa catch-up; fast-forward konsisten; aksi kontekstual sah dan aksi invalid ditolak |
| M3 — Ekonomi, stok, produksi | State uang/bahan/produk, belanja, memasak, persiapan sore, tiga harga, konfigurasi; biaya energi akan diintegrasikan pada M5 | Belanja mengurangi kas dan menambah bahan; memasak mengubah bahan menjadi produk sesuai resep tanpa mengurangi kas lagi; waktu diproses tepat sekali; saldo/stok tidak negatif; persiapan mencatat kesiapan tanpa menambah stok atau mendebit kas ulang; aksi ganda tidak memberi hasil ganda |
| M4 — Penjualan otomatis | Buka/tutup warung, zona jaga, interval jual, pengaruh tier harga | Jumlah terjual dibatasi permintaan dan stok; kas/stok sesuai transaksi; penjualan berhenti ketika tutup/kehabisan stok/keluar zona/pause; fast-forward konsisten |
| M5 — Energi & kesehatan | Biaya aktivitas, rest, dampak kesehatan dasar; hubungkan biaya/validasi energi ke aksi M3–M4 yang membutuhkannya | Kerja mengurangi energi, istirahat memulihkan, kesehatan tampil sesuai aturan; kehabisan energi tidak membuat kebuntuan; aksi yang ditolak tidak mengurangi kas/stok/energi/waktu; regression test transaksi dan waktu lulus |
| M6 — Hubungan & konsekuensi | NPC anak, dialog bercabang, perubahan hubungan, feedback beberapa stat | Pilihan berbeda memberi dampak berbeda; tidak ada perintah langsung untuk anak; dialog tidak dapat diulang untuk farming stat |
| M7 — HUD & ringkasan | HUD minimal/detail/feedback, sleep/end-day, ringkasan kas dan pilihan, integrasi & profil mobile | Satu hari lengkap dengan beberapa strategi; ringkasan sesuai state; target stabil 30 FPS tercapai sesuai metode ukur yang disepakati pada Android yang dipilih; seluruh kriteria GDD Tahap 1 terpenuhi |

HUD debug minimal boleh ada sejak M2; styling UI final tahap prototipe pada M7. Jangan menunda feedback dasar sampai seluruh sistem selesai. Jangan menambah persistent save, PWA offline, pendidikan, checkpoint atau game over pada M1–M7.

Setelah M7 dan gate terakhir, **berhenti untuk playtest/review pemilik konsep**. Jangan otomatis melanjutkan Tahap 2.

## 8. Pengujian otomatis dan manual

### Pengujian otomatis

Usulan Vitest atau test runner TypeScript ringan untuk fungsi core tanpa engine/browser; masukkan state fixture, clock/delta, konteks posisi dan RNG deterministik. Uji browser/adapter terpisah sesuai kebutuhan. Test runner memakai state uji terisolasi, tidak mengubah data pemain. Dokumentasikan perintah serta hasil aktual. Typecheck dan build dijalankan per milestone.

| ID | Berlaku mulai | Skenario uji yang wajib | Hasil yang diharapkan |
|---|---|---|---|
| T01a | M3; uji ulang M5 | Belanja bahan dalam jumlah sah | Kas berkurang sesuai harga pembelian tepat sekali; stok bahan naik; waktu terpakai sekali. Pada M5, energi terpakai sesuai aturan. |
| T01b | M3; uji ulang M5 | Memasak nasi kuning dengan bahan yang sudah dibeli | Stok bahan berkurang dan stok produk bertambah sesuai resep; **kas tetap**, waktu terpakai sekali. Pada M5, energi terpakai sesuai aturan. |
| T01c | M3; uji ulang M5 | Persiapan sore dengan bahan tersedia, jumlah tidak sah, atau percobaan mempersiapkan unit sama berulang | Kesiapan tercatat sebagai bagian stok; kas dan stok total tidak bertambah/berkurang hanya karena persiapan; waktu terpakai tepat sekali untuk aksi sah; invalid/duplikat ditolak tanpa efek. Pada M5, energi digunakan sesuai aturan. Jika bahan kemudian digunakan, catatan kesiapan disesuaikan. |
| T02 | M3; uji ulang M5 | Kuantitas nol/negatif/nonangka/noninteger/di atas batas; kas atau stok bahan kurang; pada M5 juga energi kurang | Aksi ditolak tanpa mutasi state akibat aksi tersebut (kas, stok, waktu, dan energi jika sudah tersedia). |
| T03 | M3 | Request ID ganda atau event dipicu berulang | Satu transaksi sah paling banyak sekali; tidak bisa mencetak uang/stok. |
| T04 | M2; perluas M4 | Buka menu/dialog, advance clock, tutup menu | Pada M2 clock pause lalu resume, aksi terpilih menggunakan waktu tepat sekali; pada M4 penjualan juga pause lalu resume. |
| T05 | M2; perluas M4–M5 | Waktu normal vs percepatan dengan durasi simulasi yang sama | Pada M2 hasil clock sama; pada M4 jumlah/interval penjualan sama; pada M5 konsekuensi berbasis waktu yang tersedia juga konsisten dalam kondisi setara. |
| T06 | M4; perluas M7 | Warung tutup, stok kosong, keluar zona atau pause; pada M7 juga hari selesai | Tidak ada transaksi penjualan. |
| T07 | M4 | Tier murah dan mahal dengan fixture permintaan; permintaan nol, lebih kecil/besar dari stok | Respons permintaan sesuai konfigurasi tier; jumlah terjual = minimum(permintaan, stok); permintaan nol tidak menjual apa pun. Kas bertambah sejumlah porsi terjual × harga; stok turun sesuai jumlah terjual. |
| T08a | M5; perluas M7 | Energi rendah dan istirahat; pada M7 uji akhir hari | Energi tidak negatif/melewati maksimum; pemulihan tersedia; pada M7 akhir hari dapat dicapai. |
| T08b | M5; ulang M7 | Jalankan fixture dengan beban berlebihan/kurang istirahat dan bandingkan aktivitas/istirahat seimbang | Kesehatan berubah sesuai aturan konfigurasi, tidak melewati batas dan dapat terlihat melalui menu detail; feedback/peringatan sesuai kondisi. Istirahat tidak menjamin pemulihan kesehatan instan; tidak perlu empat kondisi penyakit atau game over penuh. |
| T09 | M6 | Pilihan dialog anak yang berbeda | Perubahan hubungan/waktu/energi sesuai aturan, nilai dibatasi, feedback benar. |
| T10 | M2; uji ulang setelah fitur baru | Aksi tidak sesuai lokasi atau sesi; pada M7 juga status hari | Ditolak core; tidak ada mutasi akibat aksi tersebut. |
| T11 | M7 | Ringkasan hari | Kas akhir = kas awal + pemasukan - pengeluaran; stok/aksi dan catatan persiapan konsisten; tidak ada transaksi setelah hari selesai. |
| T12 | M3; uji ulang M7 | Uji state awal dan ulang sesi | Sesi baru menggunakan fixture bersih, tanpa membawa uang/stok dari sesi sebelumnya. |
| T13 | M2; perluas M4–M7 | Background lalu kembali, termasuk saat dialog terbuka, orientasi portrait | Pada M2 clock berhenti tanpa catch-up dan input tidak tersangkut; resume hanya setelah semua alasan pause hilang. Mulai M4, verifikasi tidak ada transaksi penjualan ketika background. Mulai M5, verifikasi energi/kesehatan tidak berubah; ulangi dengan dialog anak pada M6 dan sesi lengkap pada M7. |
| T14 | M1; perluas M2 dan ulang M7 | Input multi-touch joystick + action placeholder, pointercancel; pada M2 juga aksi di luar jarak/background | Pada M1 gerak relatif layar dan tombol placeholder bekerja, reset gerak saat cancel; pada M2 satu aksi sah per input, tidak dapat berinteraksi di luar jarak, reset saat background. Uji perangkat nyata. |

Contoh transaksi uji: jika membeli 10 unit bahan dengan biaya total Rp40.000, kas turun sebesar Rp40.000. Jika kemudian memasak 4 porsi yang masing-masing memerlukan 1 unit bahan, bahan tersisa 6 unit dan produk bertambah 4 porsi tanpa pengurangan kas. Jika pembeli meminta 2 porsi dari 4 porsi tersebut pada harga uji Rp8.000, kas naik Rp16.000 dan stok siap jual menjadi 2 porsi. Angka contoh ini hanya untuk test fixture, bukan balancing final.

Tambahkan test ketika menemukan bug. Laporkan status tiap tes: lulus, gagal, belum bisa dijalankan, atau belum relevan untuk milestone berjalan. Jalankan ulang pengujian yang berkaitan setelah integrasi sistem baru. Build sukses bukan bukti bahwa semua mekanik atau test berhasil.

### Playtest manual mobile dan performa

1. Buka build di browser Android kelas menengah fisik yang disepakati; catat model, OS, browser, resolusi, setting kualitas. Cek console error.
2. Uji perjalanan rumah–pasar–warung tanpa loading screen, kamera mengikuti, joystick, tombol aksi dan input dua jari. Uji portrait lalu kembali landscape, area aman, readable HUD/menu.
3. Uji jalur jualan normal hingga tidur dan jalur alternatif: produksi sedikit, tutup cepat, istirahat, menemani anak. Bandingkan tier harga, penjualan, pilihan persiapan sore vs melewatkannya, energi/kesehatan/hubungan dan ringkasan.
4. Uji kas sedikit, stok habis, energi rendah; tetap dapat mengakhiri hari. Uji klik berulang, menjauh dari objek, pause/cancel dan fast-forward.
5. Uji pindah tab/app, layar lock dan kembali, termasuk saat dialog dan penjualan; pastikan tidak ada catch-up/stuck movement/penjualan saat pause.
6. Profil performa dalam build production pada perjalanan dan penjualan sepanjang satu hari; catat FPS dan frame-time, kondisi render dan penurunan frame (usulan ukur rentang waktu representatif, bukan hanya nilai puncak). Target stabil 30 FPS, 60 FPS jika sanggup. Pilih perangkat/metode penilaian stabilitas bersama pemilik; jangan menjamin seluruh perangkat.
7. Jika perlu optimasi, ukur dahulu: mesh/material sederhana, minim draw call, shadow/effect ringan, resolusi render adaptif bila diperlukan, minim alokasi per frame, UI update saat state berubah. Tidak perlu WASM, worker atau engine lain tanpa bottleneck terukur.
8. Catat apakah ritme menyenangkan, waktu menunggu berlebihan, pilihan bermakna dan konsekuensi dipahami. Emulasi desktop hanya smoke test, tidak menjadi gate mobile.

Kriteria manual hanya lulus bila diuji coding agent atau pemilik. Catat screenshot/log bila tersedia. Jangan menyatakan performa, kualitas gameplay, atau kesiapan rilis dari build/test otomatis saja.

## 9. Penyimpanan dan PWA (roadmap setelah prototipe)

Tahap 1: state TypeScript dalam memori browser; reload/keluar/mulai ulang menghapus sesi. Jelaskan kepada tester; jangan memberikan tombol save palsu. Auto-pause tidak sama dengan persistent save.

Tahap 2: usulan IndexedDB untuk autosave lokal, schema version, snapshot atomik, load/save tervalidasi. Save berkala dan akhir hari/aksi penting; upaya save ketika background bukan satu-satunya cara. Jangan menimpa data ada jika load gagal atau mengklaim save sukses sebelum transaksi selesai. Backup ekspor/impor manual (usulan JSON berversi): validasi schema, rentang data, kompatibilitas dan snapshot sebelum mengganti state; pengguna konfirmasi penggantian, kegagalan mempertahankan progres lama. Uji backup dari perangkat/browser lain. Data terikat ke origin/browser, dapat terhapus oleh pengguna atau browser; tidak ada cloud sync, akun atau backend. Kebijakan tab ganda, retensi, retry/interval save, migrasi schema dan format detail dirancang dan diuji pada Tahap 2.

Tahap 2 (usulan penempatan, supaya MVP tetap kecil): PWA dengan manifest, ikon, service worker dan cache aset/versioned app shell yang diperlukan. Hosting HTTPS; cache lokal semua resource yang diperlukan (hindari CDN runtime yang menghambat offline). Tampilkan status offline-ready hanya setelah preload/cache diverifikasi. Uji instalasi di Android/browser target, reload/mulai ulang tanpa koneksi setelah cache siap, upgrade versi tanpa merusak save atau mencampur aset versi berbeda. Jangan memaksa update di tengah sesi. Browser dan OS memiliki variasi dukungan instalasi; uji nyata. Tidak ada progres offline ketika aplikasi tidak aktif; bermain offline aktif sama seperti online.

Tahap 2–3: aturan game over ekonomi/kesehatan, peringatan dan kesempatan pemulihan, snapshot checkpoint lokal. Tahap 3 mengintegrasikan checkpoint setiap awal tahun ajaran, beberapa snapshot dan rollback. Hasil pendidikan/karier buruk bukan game over. Save biasa berbeda dari checkpoint; jangan membiarkan load biasa diam-diam melewati game over. Audit sebelumnya mengusulkan hanya checkpoint pemulihan atau game baru; cara menyimpan status gagal dan kebijakan impor backup masih perlu dikonfirmasi sebelum Tahap 2. Usulan: dalam perjalanan aktif yang berstatus game over, UI resume/load biasa hanya menawarkan checkpoint pemulihan atau game baru. Impor backup tetap merupakan fitur pemulihan/pemindahan data terpisah dengan konfirmasi penggantian progres; jangan menggabungkan kedua state, menghilangkan status game over yang tercatat di backup, atau menduplikasi uang/stok/checkpoint. Tanyakan apakah backup yang dibuat sebelum game over boleh mengganti perjalanan yang telah gagal; jangan menetapkan jawabannya sendiri. Karena penyimpanan lokal/offline, tidak ada jaminan anti-rollback mutlak oleh pemilik perangkat. Uji perilaku sesuai kebijakan yang dipilih, termasuk impor invalid tanpa perubahan state. Tidak ada utang, uang gratis, pekerjaan sampingan atau pegawai.

## 10. Deliverable dan definition of done

Coding agent menyerahkan:
- Project source TypeScript + Babylon.js, build statis dist/ yang dapat diuji di browser mobile, README dengan langkah setup/run/test dan versi tools yang benar-benar digunakan.
- Konfigurasi balancing dengan angka sementara dan teks Indonesia yang terpisah.
- Test otomatis, TEST_REPORT berisi milestone, hasil aktual, test yang belum dijalankan, bug/keterbatasan dan asumsi.
- Git history incremental untuk milestone yang sudah teruji.
- Build prototipe satu hari yang dapat dimainkan secara lokal/preview privat pada browser Android, bukan game penuh/rilis publik. Sertakan hasil pengujian mobile/performa, atau tandai gate belum diverifikasi.

Definition of done: M1–M7 dan seluruh test relevan lulus setelah integrasi akhir (termasuk playtest manual yang memang diverifikasi), seluruh scope Tahap 1 GDD tercakup, tidak ada error penghambat dan tidak ada fitur luar scope. Jika tes manual tertunda, tandai prototipe belum terverifikasi; jangan menyebutnya siap rilis. Berhenti untuk review dan keputusan tahap berikutnya.

## 11. Instruksi awal untuk coding agent

> Baca GDD_Mama_Web_v0.6.md dan Technical_Implementation_Plan_Mama_Web_v0.4.md secara utuh. Prioritaskan Tahap 1. Periksa project serta Node/npm/Git dan akses browser/perangkat Android; laporkan blocker, buat rencana M1–M7. Mulai hanya dari M1: setup Babylon.js + TypeScript (usulan Vite), peta seamless tiga lokasi dengan placeholder, kamera elevated mengikuti mama dan kontrol touch landscape. Pisahkan core TypeScript dari engine sejak awal. Verifikasi typecheck, build, tes relevan dan gate manual mobile; jika perangkat tidak tersedia, berikan langkah bagi pemilik untuk menguji. Jangan lanjut melewati milestone yang belum lulus; commit perubahan teruji. Catat asumsi/fixture. Jangan menambah utang, pegawai, multiplayer, pekerjaan sampingan, pendidikan penuh, game over/checkpoint, save persisten, PWA offline, backend, monetisasi atau publikasi umum pada Tahap 1. Setelah prototype teruji, berhenti untuk review pemilik.

## 12. Referensi teknis

Referensi untuk memeriksa API dan batas browser/engine; jangan menganggap semua fitur atau versi sudah dipilih.

- Babylon.js: [paket ES module dan dukungan TypeScript](https://github.com/BabylonJS/Babylon.js/blob/master/packages/public/%40babylonjs/core/readme.md).
- MDN: [Page Visibility API](https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API).
- MDN: [PWA installability](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable), [offline operation](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Offline_and_background_operation).
- Tooling Vite/Vitest dan IndexedDB masih usulan; periksa dokumentasi resmi dan kompatibilitas ketika mengimplementasikan.

## 13. Keputusan terbuka

- Durasi hari nyata, laju percepatan, angka balancing dan batas kesehatan/energi/hubungan.
- Cara detail menangani waktu idle/batas hari, jumlah dialog, kapan harga dapat berubah, desain ringkasan dan tata letak HUD.
- Ukuran/posisi peta, sudut/jarak kamera, ukuran kontrol dan visual akhir; model Android/browser target serta metode ukur FPS. Mobile wajib; desktop rendah prioritas.
- Versi Node/npm/Babylon.js dan tooling test yang tersedia; format commit dan remote Git jika nanti diperlukan; provider static hosting belum ditentukan.
- IndexedDB, format backup dan kebijakan impor setelah game over, cache/update PWA, game over, checkpoint dan pendidikan: rincian yang sudah ditandai terbuka pada GDD; tidak perlu diselesaikan sebelum menguji Tahap 1.

Semua di atas tidak menghalangi dimulainya prototipe. Gunakan asumsi sementara yang tercatat dan minta persetujuan sebelum mengubah keputusan desain yang telah dikunci.

## Riwayat revisi

- **v0.1:** Rencana teknis berdasarkan 14 keputusan Grill Me.
- **v0.2:** Mengoreksi aturan biaya memasak agar bahan tidak dibayar dua kali, menetapkan jumlah penjualan sebagai minimum permintaan dan stok, serta memisahkan gate dan pengujian yang baru relevan setelah milestone dependensi tersedia. Keputusan desain, teknologi, dan roadmap GDD v0.4 tetap sama.

- **v0.3:** Mengganti Roblox/Rojo/Luau dan arsitektur server dengan Babylon.js + TypeScript, mobile landscape, kamera fixed-angle follow, touch controls, desa seamless, HUD minimal, target 30 FPS, lifecycle pause, core murni terpisah, local save/backup dan distribusi PWA setelah prototipe. Mempertahankan urutan M1–M7, formula transaksi, test dependensi dan scope satu hari. Pilihan Vite/Vitest, WebGL, IndexedDB dan rincian implementasi adalah usulan, bukan keputusan tambahan yang sudah disetujui.

- **v0.4:** Koreksi audit GDD v0.6: tooling Vite tetap usulan, save persisten/PWA tetap target produk dengan usulan roadmap Tahap 2, persiapan sore memiliki spesifikasi minimum dan pengujian, perubahan kesehatan diuji eksplisit, T13 mengikuti dependensi milestone, serta kebijakan pemulihan/impor setelah game over ditandai terbuka dengan guard integritas data. Tidak mengubah keputusan mobile-first, urutan M1–M7 atau formula ekonomi.
