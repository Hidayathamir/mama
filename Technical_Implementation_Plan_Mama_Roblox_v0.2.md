# Technical Implementation Plan — Mama (Roblox)

**Versi:** 0.2  
**Status:** rencana implementasi prototipe, berdasarkan sesi Grill Me teknis yang disetujui pemilik konsep; v0.2 memperjelas transaksi, penjualan otomatis, dan urutan pengujian tanpa mengubah desain game.  
**Dokumen desain:** GDD_Mama_Roblox_v0.4.md.  
**Target:** satu hari kehidupan mama pada fase warung nasi kuning, dapat dimainkan di Roblox Studio.  
**Bahasa project:** nama kode dan modul dalam Inggris; UI/dialog dalam bahasa Indonesia, mata uang rupiah.

> Prioritas: GDD menentukan perilaku game. TIP menentukan cara membangun dan menguji Tahap 1. Jika ada konflik, jangan diam-diam mengubah GDD. Jelaskan konflik dan minta keputusan. Angka serta rincian implementasi yang belum disepakati adalah usulan/test fixture, bukan balancing final.

## 1. Keputusan teknis yang sudah disepakati

| Area | Keputusan |
|---|---|
| Engine & bahasa | Roblox Studio + Luau |
| Workflow | Rojo untuk sinkronisasi source dengan Studio; AI coding agent mengelola file project |
| Riwayat perubahan | Git, commit setelah milestone selesai dan teruji |
| Arsitektur | Modular; modul hanya dibuat ketika diperlukan |
| Server/client | Server Roblox menjadi sumber kebenaran state; client menangani input, UI, kamera, animasi |
| Hosting | Infrastruktur Roblox; tidak ada VPS, backend, container atau database eksternal |
| Penyimpanan | DataStoreService untuk versi yang memerlukan save; Tahap 1 menggunakan state sementara dalam memori server |
| Balancing | Konfigurasi terpusat; teks UI/dialog terpisah dari logika |
| Dunia | Tiga lokasi utama: rumah/dapur, pasar, warung; objek placeholder dibuat lewat kode Luau |
| Karakter | Karakter Roblox dan animasi bawaan; tidak perlu custom rig |
| Interaksi | Kontrol/kamera standar + ProximityPrompt dan menu sederhana |
| Testing | Pengujian otomatis mekanik inti dan playtest manual Roblox Studio |
| Publikasi | Private, maksimal satu pemain per server apabila dipublikasikan sebagai test experience |
| Cakupan | Tidak membuat game over, checkpoint, pendidikan lengkap atau progres bertahun-tahun pada Tahap 1 |

Tidak ada keputusan untuk membeli aset, menyiapkan monetisasi, mempublikasikan game ke publik, atau mengirim source ke remote Git tertentu. Jangan lakukan tindakan tersebut tanpa persetujuan.

## 2. Lingkungan development dan workflow

### Prasyarat

Pada komputer pengembang:
- Roblox Studio yang dapat dijalankan dan akun Roblox untuk private experience jika diperlukan kemudian.
- Git.
- Rojo CLI dan plugin Rojo di Roblox Studio (pilih versi yang kompatibel; catat hasil pemeriksaan versi di README).
- AI coding agent pilihan pemilik project (misalnya OpenCode/Codex) dengan akses folder project.

Coding agent tidak wajib memiliki akses langsung ke GUI Studio. Jika tidak bisa menjalankan Studio, agent wajib memberi langkah uji dan meminta pemilik project menjalankannya; jangan mengklaim playtest berhasil hanya karena source berhasil ditulis atau dibuild.

### Inisialisasi

1. Gunakan folder project yang ditentukan pemilik. Jika folder baru dan bukan repository Git, mulai dengan `git init`. Jika sudah ada project, baca struktur, dokumentasi dan perubahan yang ada; jangan menimpa.
2. Buat project Rojo dan folder source. `rojo init` dapat digunakan pada folder baru yang sesuai, atau buat mapping sendiri. Catat versi tool yang digunakan.
3. Pastikan `rojo build -o build/Mama.rbxlx` berhasil setelah folder output tersedia.
4. Buka file place hasil build di Studio atau gunakan test place yang sesuai.
5. Jalankan `rojo serve` di folder project pada komputer yang menjalankan Studio. Hubungkan plugin Rojo ke alamat lokal yang ditampilkan CLI.
6. Tekan Play/Test di Studio. Studio menjalankan simulasi client/server, sehingga tidak perlu deploy backend terpisah.
7. Setelah milestone lulus uji yang relevan, buat commit Git terhadap perubahan milestone tersebut. Jangan lanjut jika masih ada kegagalan yang memengaruhi milestone.

Rojo serve hanya alat sinkronisasi lokal saat development, bukan server hosting game. Jangan mengekspos port sinkronisasi ke publik. Jangan otomatis mengaktifkan akses API Studio untuk DataStore atau mempublikasikan experience.

### Private experience dan Studio

Prototipe dapat dimainkan di Studio tanpa publish. Jika pemilik ingin pengalaman uji di Roblox, siapkan place/experience private dengan kapasitas satu pemain; pemilik memverifikasi konfigurasi di Studio/Creator Dashboard. Pengaturan persis bergantung versi Studio/creator tools. Jangan menganggap pengaturan private dan MaxPlayers sudah aktif sebelum diperiksa. Tidak ada publikasi umum pada tahap ini.

## 3. Struktur project (usulan awal yang fleksibel)

Nama modul berikut adalah rekomendasi implementasi, bukan kewajiban membuat semua file sekaligus. Tambahkan modul hanya ketika milestone membutuhkannya.

```text
mama-roblox/
  README.md
  .gitignore
  default.project.json
  docs/
    GDD_Mama_Roblox_v0.4.md
    Technical_Implementation_Plan_Mama_Roblox_v0.2.md
    TEST_REPORT.md
  src/
    shared/
      GameTypes.luau
      Texts.luau
      ActionIds.luau
    server/
      Main.server.luau
      config/
        BalanceConfig.luau
      services/
        SessionService.luau
        WorldService.luau
        TimeService.luau
        InteractionService.luau
        EconomyService.luau
        InventoryService.luau
        HealthService.luau
        RelationshipService.luau
        SaleService.luau
      tests/
        PrototypeTests.luau
        TestRunner.server.luau
    client/
      Main.client.luau
      ui/
        HUD.luau
        InteractionMenu.luau
        ChoiceFeedback.luau
        DaySummary.luau
  build/                         # hasil build; bukan sumber kebenaran
```

Mapping Rojo yang direkomendasikan:

```json
{
  "name": "MamaPrototype",
  "tree": {
    "$className": "DataModel",
    "ReplicatedStorage": {
      "Shared": { "$path": "src/shared" }
    },
    "ServerScriptService": {
      "Server": { "$path": "src/server" }
    },
    "StarterPlayer": {
      "StarterPlayerScripts": {
        "Client": { "$path": "src/client" }
      }
    }
  }
}
```

Gunakan `.server.luau` untuk Script server, `.client.luau` untuk LocalScript, dan `.luau` untuk ModuleScript biasa. Simpan remotes di ReplicatedStorage, dibuat terpusat oleh bootstrap server. Jangan menyimpan state otoritatif atau mekanik keamanan di Shared. WorldService membuat peta runtime di Workspace; UI dibuat oleh client dengan ScreenGui. Kode yang dikontrol Rojo tetap bersumber dari repo, bukan diedit paralel di Studio tanpa sinkronisasi balik.

Git: abaikan build output, log lokal, cache, credentials, dan file konfigurasi lokal yang sensitif. Jangan menyimpan API key, token Roblox, password, atau konfigurasi rahasia di repo. Tidak perlu secret untuk prototipe lokal.

## 4. Arsitektur dan state

### Model berpikir

```text
Input / ProximityPrompt / menu client
              |
              v
  validasi & eksekusi tindakan di server
              |
              v
   state + aturan simulasi (Luau)
              |
              v
    snapshot / hasil aksi dari server
              |
              v
     HUD, feedback, dialog, ringkasan
```

- Server mengelola satu state sesi otoritatif untuk pemain yang sedang bermain.
- Client hanya meminta aksi yang didefinisikan server, menampilkan data yang dikirim server, serta mengelola input dan visual.
- Jangan menggantungkan ekonomi pada hitbox pembeli atau animasi yang belum selesai; simulasi penjualan menentukan transaksi, NPC/animasi hanya menampilkan hasil.
- Hindari kerangka kerja besar, dependency paket yang tidak diperlukan, service locator kompleks, microservice, REST API, dan backend terpisah.
- Modul semampunya berupa fungsi Luau yang mudah diuji. Pisahkan aturan simulasi dari objek Roblox.
- Gunakan tipe Luau/validasi input di batas sistem. Gunakan integer untuk rupiah dan jumlah barang. Jangan izinkan uang/stok negatif atau stat tidak valid.
- Beri satu otoritas untuk perubahan state; transaksi pembelian, produksi dan penjualan bersifat atomik (validasi seluruh prasyarat sebelum mutasi). Tidak boleh setengah transaksi jika aksi ditolak.

### State minimum prototipe (usulan struktur)

| Kelompok | Field/isi |
|---|---|
| Sesi | playerUserId, dayIndex, phase = warung, dayFinished, revision |
| Jam | minuteOfDay, pauseState/reason, speedMode; waktu simulasi terpisah dari jam nyata |
| Uang | cashRupiah, pemasukan hari ini, pengeluaran hari ini |
| Stok | bahan/resep sederhana, nasi kuning siap jual, jumlah terjual/sisa |
| Warung | open/closed, priceTier, progres interval penjualan |
| Mama | energy, health, waktu istirahat/kerja yang relevan untuk ringkasan |
| Anak | relationshipValue (internal), apakah interaksi harian sudah dipakai, ringkasan keputusan |
| Ringkasan | saldo awal/akhir, produksi, penjualan, aktivitas, perubahan stat |

Nilai internal hubungan tidak dikirim sebagai persentase mentah. Kirim kategori dan arah perubahan. Prototipe tidak memiliki child progression, utang, model penyakit lengkap, game over atau checkpoint tahunan. Tidak ada statistik karier palsu. Jangan membuat data model Tahap 2/3 lengkap hanya untuk mengantisipasi masa depan.

### Kontrak interaksi (usulan minimum)

RemoteEvent dipakai untuk komunikasi yang sesuai; gunakan nama/struktur konsisten, bukan sejumlah besar remote yang tidak perlu. Contoh:
- `ActionRequest`: client mengirim actionId yang diizinkan, requestId, dan parameter minimal seperti jumlah porsi/priceTier.
- `ActionResult`: server merespons berhasil/gagal, feedback aktual/potensial, serta revision.
- `StateSnapshot`: server mengirim state tampilan saat masuk dan setiap perubahan yang relevan. Jam dapat diperbarui pada interval wajar; jangan mengirim snapshot besar untuk setiap frame.

Contoh aksi: OpenInteraction, CloseInteraction, BuyIngredients, CookPortions, SetPriceTier, OpenStall, CloseStall, Rest, TalkToChild, SetTimeSpeed, Sleep. Nama ini merupakan rancangan awal, bukan API wajib.

Server memvalidasi identitas pemain, sesi aktif, aksi dan parameter, tipe/jumlah yang sah, ketersediaan uang/stok, jarak ke titik interaksi, status warung, kondisi energi, status hari, serta konsumsi request yang telah diproses. Server menghitung harga dan perubahan stat sendiri. ProximityPrompt bukan otorisasi; validasi ulang di server. Lindungi dari klik ganda/spam dan permintaan stale. Gunakan respons/idempotensi sederhana sesuai kebutuhan, bukan middleware berlebihan.

## 5. Konfigurasi balancing dan teks

Semua parameter gameplay yang dapat diubah saat playtest berada di `BalanceConfig.luau` pada server, termasuk waktu, harga, jumlah stok, biaya, perubahan stat, interval permintaan, batas dan kategori hubungan. Client menerima nilai tampilan/opsi dari server. `Texts.luau` menyimpan teks UI, dialog, label, notifikasi dan pesan gagal; gunakan key yang konsisten, bukan teks yang tersebar dalam setiap service. Rupiah ditampilkan dalam format Indonesia (contoh Rp10.000); state uang integer.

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
- WorldService membangun Part/Model/SpawnLocation dan prompt dengan nama, ID, posisi serta ukuran yang konsisten. Gunakan Part ber-Anchor untuk bangunan/titik penting. Buat world sekali per server; jangan menduplikasi saat pemain respawn.
- Karakter dan kamera Roblox standar, animasi standar; NPC anak sederhana (misalnya model atau placeholder tanpa AI berjalan kompleks). Tidak perlu model final, sekolah atau karakter pendukung lengkap.
- Tidak perlu aset eksternal untuk lulus prototipe. Penjualan dapat tampil sebagai transaksi/feedback; avatar pembeli sederhana opsional jika tidak menghambat gameplay.

### 6.2 Jam simulasi

- Server memajukan waktu simulasi dengan delta waktu dan laju terkonfigurasi. Waktu hari dalam menit simulasi; 03.00 = 180.
- Waktu berjalan saat mama bergerak dan melakukan aktivitas. **Klarifikasi implementasi yang diusulkan saat audit GDD:** waktu normal juga berjalan saat karakter diam di luar menu/dialog agar menunggu pembeli tidak macet. Ini belum persetujuan eksplisit, jadi dokumentasikan sebagai asumsi prototipe.
- Menu/dialog yang sah menghentikan clock dan penjualan. Gunakan satu mekanisme pause terpusat; pastikan menu tertutup/cancel, respawn atau sesinya hilang tidak meninggalkan clock membeku.
- Aksi terpilih mengonsumsi waktu sesuai konfigurasi; jangan menagih durasi dua kali. Usulan teknis: aksi sederhana resolve melalui transaksi dan advanceTime terkontrol, tanpa animasi panjang; semua sistem berbasis waktu menerima increment yang sama.
- Fast-forward tersedia ketika menunggu/tidak ada keputusan; penjualan/efek waktu dihitung konsisten. Interaksi penting/kondisi kritis mengembalikan kecepatan normal. Jangan melompati interaksi yang harus ditangani.
- Jam bukan checklist: pemain boleh membuka/tutup di luar jadwal acuan, tidak belanja atau tidak berjualan.
- Sleep mengakhiri simulasi prototipe dan membuka ringkasan. Jaga agar pemain selalu bisa mencapai akhir hari meski energi/uang habis. Penanganan batas hari (misalnya jika tidak memilih tidur sampai larut) adalah detail uji, bukan game over. Jangan menyembunyikan biaya atau menduplikasi penjualan setelah hari selesai.

### 6.3 Ekonomi, bahan dan memasak

- Mulai dengan fixture modal dan bahan yang cukup untuk mencoba satu hari. Perlihatkan jumlah bahan dan saldo.
- Belanja: pilih jumlah di pasar, periksa saldo, kurangi kas sebesar biaya pembelian tepat sekali, dan tambah stok bahan. Gunakan waktu sesuai konfigurasi; konsumsi energi diintegrasikan pada M5.
- Memasak: pilih jumlah nasi kuning di dapur; periksa jumlah bahan, kurangi stok bahan dan tambah produk jadi sesuai resep, serta konsumsi waktu. Validasi dan konsumsi energi diintegrasikan pada M5. **Jangan mengurangi kas lagi untuk bahan yang sudah dibeli.** Tidak perlu memasak bahan secara terpisah atau minigame.
- Harga tiga tingkat (murah/normal/mahal) merupakan keputusan final; nominal belum final. Server menghitung harga. Usulan: pilih saat mengatur warung; atur kapan perubahan boleh dilakukan melalui konfigurasi sebelum playtest.
- Bukan kewajiban memasukkan kue titipan pada prototipe pertama; mekanik dua arah titipan yang sudah ditetapkan GDD dikerjakan Tahap 2. Jangan mengubah model ekonomi asli. Pengeluaran keluarga rutin penuh juga ditambahkan Tahap 2; jika prototipe memakai biaya contoh, labeli sementara.

### 6.4 Penjualan otomatis

Warung buka, mama berada di area menjaga warung, stok tersedia, waktu tidak pause, dan hari belum selesai merupakan prasyarat penjualan. Pada setiap interval permintaan, server menentukan jumlah porsi yang ingin dibeli berdasarkan permintaan dan tier harga. **Jumlah terjual = minimum(jumlah yang diminta pembeli, stok siap jual yang tersedia).** Jika permintaan nol, tidak ada penjualan. Jangan otomatis menjual semua stok pada setiap interval. Kurangi stok sebesar jumlah terjual, tambahkan kas sebesar jumlah terjual × harga per porsi, dan catat pendapatan tepat sekali. Jumlah permintaan dan harga aktual ditentukan oleh konfigurasi sementara.

- Murah cenderung meningkatkan jumlah pembeli; mahal menurunkan permintaan; tidak ada tier yang otomatis menang untuk setiap situasi.
- Stok habis atau mama pergi/memilih tutup menghentikan transaksi. Tidak ada pegawai dan tidak ada penjualan otomatis dari warung tertutup.
- Jangan menghitung satu waktu penjualan dua kali saat mode kecepatan berubah; saat mempercepat waktu, proses seluruh interval yang memang terlewati, dengan batas stok.
- Gunakan permintaan deterministik untuk uji pertama, kemudian boleh memakai seed terkontrol jika perlu variasi. Ramalan cuaca/jumlah pembeli lengkap ditunda ke Tahap 2.
- Interaksi pelanggan khusus tidak wajib untuk tahap ini; setidaknya satu kejadian pilihan anak sudah menjadi target konsekuensi.

### 6.5 Energi, kesehatan dan hubungan

- Energi berkurang ketika mama melakukan aktivitas; rest mengembalikannya menurut konfigurasi tanpa melewati batas.
- Kesehatan berubah lebih lambat dan dapat terpengaruh oleh aktivitas berlebihan/kurang istirahat. Tampilkan pengaruh melalui HUD/feedback dasar. Tidak perlu empat kondisi sakit lengkap, biaya pengobatan, atau game over di Tahap 1.
- Jam/energi memengaruhi keputusan; jangan menghilangkan semua kontrol atau mengunci pemain ketika energi rendah. Sediakan istirahat dan akhir hari.
- Satu dialog anak bercabang di rumah: misalnya menemani anak vs mempersiapkan dagangan vs menjelaskan bahwa mama perlu istirahat. Contoh dampak: menemani meningkatkan hubungan dan menghabiskan waktu/energi; persiapan jualan memakai waktu dan dapat mengecewakan anak bergantung konteks; istirahat membantu pemulihan.
- Usulan sederhana untuk mencegah farming hubungan: satu kejadian dialog utama dengan dampak stat sekali per hari. Pilihan tambahan atau riwayat beberapa hari masuk Tahap 2.
- Anak tetap NPC; tidak ada kontrol langsung pemain untuk mengatur usaha/belajar anak. Tidak ada simulasi pendidikan pada prototipe.
- Tampilkan dampak aktual vs potensi, misalnya “Hubungan meningkat ↑”, “Energi menurun ↓”, dan “Waktu persiapan berkurang”. Jangan menampilkan persentase peluang masa depan yang belum disimulasikan.

### 6.6 UI minimum

HUD: uang, energi, kesehatan, hubungan kualitatif (renggang/baik/dekat), serta jam simulasi sebagai usulan label praktis. Tidak perlu memenuhi layar dengan statistik atau panel dekoratif.
- Menu interaksi kontekstual: tindakan, biaya, waktu, jumlah input, konsekuensi yang relevan, opsi batal.
- Umpan balik keputusan yang mudah dibaca; pesan penolakan aksi (stok kurang, uang kurang, energi kurang, jarak tidak sesuai) dalam Indonesia.
- Kontrol fast-forward/normal yang jelas.
- Ringkasan akhir hari: kas awal/akhir, pendapatan, biaya, jumlah produksi/terjual/sisa, perubahan energi/kesehatan/hubungan, pilihan penting; tampilkan hasil aktual, bukan sukses/gagal hidup.
- Gunakan kontrol default dan prompt yang dapat diaktifkan di PC maupun touch sesuai dukungan Roblox. Uji keyboard/mouse di Studio; uji tampilan touch melalui emulator/Studio apabila tersedia. Belum ada target performa/final mobile UI.

## 7. Milestone pelaksanaan

Kerjakan berurutan. Tiap milestone menghasilkan sesuatu yang bisa diuji, log pengujian dan commit setelah gate milestone tersebut lulus. Jika GUI Studio tidak tersedia, lakukan pengujian yang bisa dilakukan dan minta pengguna menjalankan gate manual sebelum melanjutkan.

**Aturan dependensi:** uji hanya sistem yang sudah tersedia pada milestone berjalan. Logika pembelian/produksi pada M3 menggunakan uang, stok dan waktu; jangan membuat sistem energi/kesehatan lebih awal hanya untuk lulus uji. Pada M5, integrasikan biaya/validasi energi ke transaksi yang sudah ada dan jalankan ulang regression test. Begitu pula waktu pada M2 diuji tanpa penjualan; saat M4 sudah memiliki penjualan, uji ulang pause dan fast-forward bersama penjualan. Tes yang belum relevan diberi status tertunda sampai milestone yang sesuai, bukan gagal atau lulus. Semua tes relevan harus lulus pada M7.

| ID | Lingkup | Gate keberhasilan |
|---|---|---|
| M1 — Peta & pergerakan | Bootstrap Rojo, tiga lokasi dari kode, karakter default, spawn, prompt placeholder | Place dibuild; Play: karakter muncul, semua lokasi dapat dicapai, peta tidak duplikat, tidak ada error penghambat |
| M2 — Waktu & interaksi | Clock, pause saat menu/dialog, fast-forward, action routing/validasi, interaksi test | Waktu berjalan normal; menu pause; cancel resume; fast-forward konsisten; prompt sah dan permintaan invalid ditolak |
| M3 — Ekonomi, stok, produksi | State uang/bahan/produk, belanja, memasak, tiga harga, konfigurasi; biaya energi akan diintegrasikan pada M5 | Belanja mengurangi kas dan menambah bahan; memasak mengubah bahan menjadi produk sesuai resep tanpa mengurangi kas lagi; waktu diproses tepat sekali; saldo/stok tidak negatif; aksi ganda tidak memberi hasil ganda |
| M4 — Penjualan otomatis | Buka/tutup warung, zona jaga, interval jual, pengaruh tier harga | Jumlah terjual dibatasi permintaan dan stok; kas/stok sesuai transaksi; penjualan berhenti ketika tutup/kehabisan stok/keluar zona/pause; fast-forward konsisten |
| M5 — Energi & kesehatan | Biaya aktivitas, rest, dampak kesehatan dasar; hubungkan biaya/validasi energi ke aksi M3–M4 yang membutuhkannya | Kerja mengurangi energi, istirahat memulihkan, kesehatan tampil sesuai aturan; kehabisan energi tidak membuat kebuntuan; aksi yang ditolak tidak mengurangi kas/stok/energi/waktu; regression test transaksi dan waktu lulus |
| M6 — Hubungan & konsekuensi | NPC anak, dialog bercabang, perubahan hubungan, feedback beberapa stat | Pilihan berbeda memberi dampak berbeda; tidak ada perintah langsung untuk anak; dialog tidak dapat diulang untuk farming stat |
| M7 — HUD & ringkasan | HUD final prototipe, sleep/end-day, ringkasan kas dan pilihan, integrasi | Satu hari lengkap dapat ditamatkan dengan beberapa strategi; angka ringkasan sesuai state; seluruh kriteria GDD Tahap 1 terpenuhi |

HUD debug minimal boleh ada sejak M2; styling UI final tahap prototipe pada M7. Jangan menunda feedback dasar sampai seluruh sistem selesai. Jangan menambah modul DataStore, pendidikan, checkpoint, atau game over pada M1–M7.

Setelah M7 dan gate terakhir, **berhenti untuk playtest/review pemilik konsep**. Jangan otomatis melanjutkan Tahap 2.

## 8. Pengujian otomatis dan manual

### Pengujian otomatis

Gunakan pengujian Luau ringan (misalnya fungsi assertion dalam test runner server yang hanya aktif di Studio/test mode). Alat/framework tambahan boleh diusulkan jika benar-benar diperlukan, bukan dependency wajib. Fungsi aturan inti sebisa mungkin tidak membutuhkan UI/Workspace sehingga dapat diuji dengan state fixture, clock yang dapat diinjeksi dan aksi deterministik.

Test runner harus memisahkan state uji dan state pemain, tanpa mengubah data asli atau publish. Jangan menjalankan test runner pada pengalaman live. Dokumentasikan perintah/cara menjalankan dan hasil output.

| ID | Berlaku mulai | Skenario uji yang wajib | Hasil yang diharapkan |
|---|---|---|---|
| T01a | M3; uji ulang M5 | Belanja bahan dalam jumlah sah | Kas berkurang sesuai harga pembelian tepat sekali; stok bahan naik; waktu terpakai sekali. Pada M5, energi terpakai sesuai aturan. |
| T01b | M3; uji ulang M5 | Memasak nasi kuning dengan bahan yang sudah dibeli | Stok bahan berkurang dan stok produk bertambah sesuai resep; **kas tetap**, waktu terpakai sekali. Pada M5, energi terpakai sesuai aturan. |
| T02 | M3; uji ulang M5 | Kuantitas nol/negatif/nonangka/noninteger/di atas batas; kas atau stok bahan kurang; pada M5 juga energi kurang | Aksi ditolak tanpa mutasi state akibat aksi tersebut (kas, stok, waktu, dan energi jika sudah tersedia). |
| T03 | M3 | Request ID ganda atau event dipicu berulang | Satu transaksi sah paling banyak sekali; tidak bisa mencetak uang/stok. |
| T04 | M2; perluas M4 | Buka menu/dialog, advance clock, tutup menu | Pada M2 clock pause lalu resume, aksi terpilih menggunakan waktu tepat sekali; pada M4 penjualan juga pause lalu resume. |
| T05 | M2; perluas M4–M5 | Waktu normal vs percepatan dengan durasi simulasi yang sama | Pada M2 hasil clock sama; pada M4 jumlah/interval penjualan sama; pada M5 konsekuensi berbasis waktu yang tersedia juga konsisten dalam kondisi setara. |
| T06 | M4; perluas M7 | Warung tutup, stok kosong, keluar zona atau pause; pada M7 juga hari selesai | Tidak ada transaksi penjualan. |
| T07 | M4 | Tier murah dan mahal dengan fixture permintaan; permintaan nol, lebih kecil/besar dari stok | Respons permintaan sesuai konfigurasi tier; jumlah terjual = minimum(permintaan, stok); permintaan nol tidak menjual apa pun. Kas bertambah sejumlah porsi terjual × harga; stok turun sesuai jumlah terjual. |
| T08 | M5; perluas M7 | Energi rendah dan istirahat; pada M7 uji akhir hari | Energi tidak negatif/melewati maksimum; pemulihan tersedia; pada M7 akhir hari dapat dicapai. |
| T09 | M6 | Pilihan dialog anak yang berbeda | Perubahan hubungan/waktu/energi sesuai aturan, nilai dibatasi, feedback benar. |
| T10 | M2; uji ulang setelah fitur baru | Aksi tidak sesuai lokasi atau sesi; pada M7 juga status hari | Ditolak server; tidak ada mutasi akibat aksi tersebut. |
| T11 | M7 | Ringkasan hari | Kas akhir = kas awal + pemasukan - pengeluaran; stok/aksi konsisten; tidak ada transaksi setelah hari selesai. |
| T12 | M3; uji ulang M7 | Uji state awal dan ulang sesi | Sesi baru menggunakan fixture bersih, tanpa membawa uang/stok dari sesi sebelumnya. |

Contoh transaksi uji: jika membeli 10 unit bahan dengan biaya total Rp40.000, kas turun sebesar Rp40.000. Jika kemudian memasak 4 porsi yang masing-masing memerlukan 1 unit bahan, bahan tersisa 6 unit dan produk bertambah 4 porsi tanpa pengurangan kas. Jika pembeli meminta 2 porsi dari 4 porsi tersebut pada harga uji Rp8.000, kas naik Rp16.000 dan stok siap jual menjadi 2 porsi. Angka contoh ini hanya untuk test fixture, bukan balancing final.

Tambahkan test ketika menemukan bug. Laporkan status tiap tes: lulus, gagal, belum bisa dijalankan, atau belum relevan untuk milestone berjalan. Jalankan ulang pengujian yang berkaitan setelah integrasi sistem baru. Rojo build sukses bukan bukti bahwa semua mekanik atau test berhasil.

### Playtest manual di Roblox Studio

1. Jalankan Play, cek Output server dan client.
2. Uji jalur jualan normal dari rumah, pasar, warung, hingga tidur.
3. Uji jalur alternatif: produksi sedikit, tutup lebih cepat, istirahat dan menemani anak.
4. Bandingkan pilihan: normal vs murah/mahal, penjualan otomatis, waktu/energi/hubungan dan ringkasan.
5. Uji kondisi terbatas: kas kecil, stok habis, energi rendah; pemain selalu dapat mengakhiri prototipe.
6. Uji menunggu diam dan fast-forward; buka/tutup menu tanpa clock macet. Uji klik berulang, menjauh dari prompt, dan pause saat aksi.
7. Uji tampilan HUD, dialog pilihan, pesan error dan ringkasan; periksa ukuran/teks di layar desktop dan simulasi mobile bila tersedia.
8. Catat apakah ritme menyenangkan, pilihan terasa bermakna, waktu menunggu berlebihan, dan apakah pemain memahami konsekuensi.

Kriteria manual hanya dapat dinyatakan lulus jika benar-benar diuji oleh coding agent atau pemilik konsep. Dokumentasikan screenshot/log bila memang tersedia. Jangan menyatakan kualitas gameplay berdasarkan test otomatis saja.

## 9. Penyimpanan setelah prototipe (roadmap, bukan implementasi Tahap 1)

Tahap 1: state Luau di memori server; keluar/mulai ulang menghapus progres sesi. Jelaskan keterbatasan ini kepada tester, jangan memberikan tombol save yang berpura-pura berhasil.

Tahap 2: DataStoreService di server untuk save biasa, schema version, serialisasi, penanganan gagal load/save, uji sesi ulang. Kegagalan load tidak boleh mengakibatkan overwrite progres lama. Hindari mengaktifkan akses DataStore Studio terhadap produksi; gunakan environment/data uji terpisah. Strategi update, interval autosave, retry dan concurrency ditentukan dan diuji pada tahap itu.

Tahap 2–3: aturan game over ekonomi/kesehatan, peringatan dan kesempatan pemulihan, serta snapshot checkpoint. Tahap 3 mengintegrasikan checkpoint setiap awal tahun ajaran, beberapa snapshot dan rollback. Hasil pendidikan/karier buruk bukan game over. Saat game over, jangan membiarkan pemuatan save biasa diam-diam melewati konsekuensinya — audit GDD mengusulkan hanya checkpoint pemulihan atau game baru; cara menyimpan status gagal dan detail bypass masih perlu dikonfirmasi sebelum Tahap 2. Tidak ada utang, uang gratis, pekerjaan sampingan atau pegawai. Tidak ada progres offline otomatis sebagai usulan yang masih terbuka.

## 10. Deliverable dan definition of done

Coding agent menyerahkan:
- Project source Luau + mapping Rojo, build yang dapat dibuka Studio, README dengan langkah setup/run/test dan versi tools yang benar-benar digunakan.
- Konfigurasi balancing dengan angka sementara dan teks Indonesia yang terpisah.
- Test otomatis, TEST_REPORT berisi milestone, hasil aktual, test yang belum dijalankan, bug/keterbatasan dan asumsi.
- Git history incremental untuk milestone yang sudah teruji.
- Build prototipe satu hari yang dapat dimainkan sebagai private test, bukan game penuh atau rilis publik.

Definition of done: M1–M7 dan seluruh test relevan lulus setelah integrasi akhir (termasuk playtest manual yang memang diverifikasi), seluruh scope Tahap 1 GDD tercakup, tidak ada error penghambat dan tidak ada fitur luar scope. Jika tes manual tertunda, tandai prototipe belum terverifikasi; jangan menyebutnya siap rilis. Berhenti untuk review dan keputusan tahap berikutnya.

## 11. Instruksi awal untuk coding agent

> Baca GDD_Mama_Roblox_v0.4.md dan Technical_Implementation_Plan_Mama_Roblox_v0.2.md secara utuh. Prioritaskan Tahap 1. Periksa folder project dan ketersediaan Roblox Studio/Rojo/Git, laporkan blocker, lalu buat rencana singkat M1–M7. Mulai hanya dari M1: struktur project, mapping Rojo, peta tiga lokasi dari kode, spawn dan kontrol bawaan. Verifikasi build dan tes yang tersedia, dokumentasikan cara tes manual di Studio jika diperlukan. Jangan lanjut melewati milestone yang belum lulus; commit perubahan yang telah diuji. Catat semua asumsi dan nilai sementara. Jangan membuat utang, pegawai, multiplayer, pekerjaan sampingan, sistem pendidikan, game over/checkpoint, DataStore produksi, monetisasi atau publikasi umum pada Tahap 1. Saat prototipe siap dan teruji, berhenti untuk review pemilik konsep.

## 12. Referensi resmi teknis

Dipakai untuk memverifikasi workflow dan batas engine; versi tool aktual harus dicek pada komputer pengembang. Tautan tidak berarti fitur di luar cakupan perlu diimplementasikan.

- Rojo v7: [Creating a New Game](https://rojo.space/docs/v7/getting-started/new-game/), [Project Format](https://rojo.space/docs/v7/project-format/), [Sync Details](https://rojo.space/docs/v7/sync-details/).
- Roblox Creator Hub: [Client-server runtime](https://create.roblox.com/docs/projects/client-server), [Studio testing modes](https://create.roblox.com/docs/studio/testing-modes), [RemoteEvent](https://create.roblox.com/docs/reference/engine/classes/RemoteEvent), [Securing the client-server boundary](https://create.roblox.com/docs/scripting/security/client-server-boundary), [Data stores](https://create.roblox.com/docs/cloud-services/data-stores).

## 13. Keputusan terbuka

- Durasi hari nyata, laju percepatan, angka balancing dan batas kesehatan/energi/hubungan.
- Cara detail menangani waktu idle/batas hari, jumlah dialog, kapan harga dapat berubah, desain ringkasan dan tata letak HUD.
- Ukuran/posisi peta dan visual akhir, kualitas serta target pengujian lintas perangkat.
- Versi Rojo/Luau dan tooling test yang tersedia pada komputer pemilik; format commit dan remote Git jika nanti diperlukan.
- DataStore, game over, checkpoint dan pendidikan: rincian yang sudah ditandai terbuka pada GDD; tidak perlu diselesaikan sebelum menguji Tahap 1.

Semua di atas tidak menghalangi dimulainya prototipe. Gunakan asumsi sementara yang tercatat dan minta persetujuan sebelum mengubah keputusan desain yang telah dikunci.

## Riwayat revisi

- **v0.1:** Rencana teknis berdasarkan 14 keputusan Grill Me.
- **v0.2:** Mengoreksi aturan biaya memasak agar bahan tidak dibayar dua kali, menetapkan jumlah penjualan sebagai minimum permintaan dan stok, serta memisahkan gate dan pengujian yang baru relevan setelah milestone dependensi tersedia. Keputusan desain, teknologi, dan roadmap GDD v0.4 tetap sama.
