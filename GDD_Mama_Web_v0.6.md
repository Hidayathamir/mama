# Game Design Document — Mama

**Versi:** 0.6 — mobile web, koreksi audit konsistensi  
**Judul sementara:** Mama  
**Platform:** Mobile web (Babylon.js + TypeScript), landscape; distribusi akhir sebagai PWA offline-capable  
**Format:** simulasi kehidupan 3D sederhana, single-player  
**Status:** konsep inti disepakati; nilai balancing dan rincian implementasi masih perlu diuji.

Dokumen ini merangkum brainstorming pemilik konsep dan ChatGPT, termasuk revisi v0.1–v0.5 dan keputusan sesi Grill Me yang dikonfirmasi pemilik konsep. Jika aturan versi lama bertentangan dengan v0.6, gunakan v0.6. Perubahan utama dari v0.4 adalah platform dan pengalaman mobile; v0.6 memperjelas ruang lingkup dan konsistensi implementasi tanpa mengubah mekanik inti. Ini bukan instruksi untuk langsung mengimplementasikan seluruh game. Mulai dari prototipe satu hari dan lakukan review sebelum memperluas cakupan.

## 1. Visi dan identitas game

Pemain berperan sebagai seorang ibu yang menjadi tulang punggung keluarga. Ia merintis usaha kecil, memenuhi kebutuhan sehari-hari, menjaga kesehatan dan membesarkan anak hingga mandiri. Cerita terinspirasi perjuangan nyata mama pemilik konsep, tetapi tokoh, lokasi, dialog dan kejadian boleh fiktif.

**Dilema utama:** mama bekerja untuk masa depan anaknya, tetapi jika terlalu fokus bekerja, ia bisa kehilangan waktu, energi dan kesempatan memberi dukungan yang juga dibutuhkan anaknya. Sebaliknya, terlalu sedikit bekerja dapat membatasi pendapatan dan pilihan pendidikan keluarga.

Pemain tidak dituntut memaksimalkan semua aspek sekaligus. Tujuannya adalah mengambil keputusan berdasarkan kondisi saat itu, menerima konsekuensi, beradaptasi dan tetap berjuang. Warung terbesar bukan otomatis ending terbaik.

Inspirasi umum: rutinitas dunia hidup dan kontrol karakter langsung dari genre life simulation (seperti Harvest Moon), serta umpan balik konsekuensi pilihan seperti Detroit: Become Human. Semua dunia, karakter, aset, antarmuka, cerita dan implementasi game ini harus orisinal atau menggunakan aset dengan izin yang sesuai.

Prinsip desain yang disepakati:
- Hanya mama yang dikendalikan pemain; anak merupakan NPC otonom.
- Mama menjalankan usaha sendiri sepanjang permainan, tanpa perekrutan pegawai.
- Tidak ada utang atau pekerjaan sampingan. Game over dapat terjadi karena ekonomi atau kesehatan kritis yang tidak berhasil dipulihkan, setelah peringatan dan kesempatan pemulihan. Pemain boleh kembali ke checkpoint; hasil pendidikan atau hubungan yang buruk bukan game over. Game over tidak perlu menggambarkan kematian; bentuk narasinya masih terbuka.
- Keputusan memiliki konsekuensi langsung dan kumulatif; peluang bukan kepastian.
- Tidak semua keputusan harus menimbulkan kerugian. Pengelolaan yang baik dapat menghasilkan kemajuan yang sehat.
- Fokus pada perjuangan ibu, bukan sekadar simulator warung, mengejar kekayaan, atau menghakimi orang tua.

## 2. Perjalanan cerita dan fase usaha

Timeline berikut adalah acuan dari kisah asli, bukan jadwal keberhasilan yang dijamin. Cerita dimulai ketika anak kelas 1 SD dan mencakup sekitar 16 tahun pendidikan jika kuliah berlangsung empat tahun.

| Fase | Acuan cerita | Gameplay yang dibuka |
|---|---|---|
| 1 — Merintis melalui titipan | Anak kelas 1 SD | Mama membuat kue sendiri dengan bahan dan modalnya, lalu menitipkannya di warung Nenek (sebutan untuk pedagang lain, bukan nenek kandung). Nenek menjual nasi kuning dan kue titipan dari berbagai pembuat. Mama menerima bagian dari penjualan kuenya. |
| 2 — Membuka warung sendiri | Sekitar kelas 3 SD | Mama merintis warung nasi kuning kecil di tanah milik orang lain yang disewa secara sah, dekat jalan. Awalnya pelanggan sedikit dan belum banyak orang mau menitipkan kue di warung baru tersebut. |
| 3 — Usaha berkembang | Sekitar kelas 7 dan seterusnya | Pelanggan mulai bertambah, pemasukan berpotensi lebih stabil, kepercayaan penitip meningkat, peralatan dan proses produksi makin efisien. Warung dapat membesar secara wajar, tetap warung sederhana, bukan restoran besar. |
| 4 — Perjuangan jangka panjang | SMP, SMA, kuliah | Menjaga keberlangsungan usaha, mengatasi perubahan biaya dan kapasitas diri, mendukung pendidikan anak, serta mempertahankan hubungan keluarga sampai anak lulus dan memasuki dunia kerja. |

Pengelompokan empat fase di atas adalah usulan struktur naratif untuk memudahkan pengembangan; fase 3 dan 4 dapat berjalan bersamaan. Tidak perlu membuat empat level atau bab terpisah secara kaku. Kemajuan usaha bergantung pada pilihan pemain, modal, reputasi, permintaan, tenaga dan kesehatan. Jangan otomatis menetapkan warung sukses gara-gara anak mencapai kelas tertentu. Milestone cerita membuka konteks dan peluang, sementara kondisi aktual dapat berbeda.

## 3. Core gameplay: satu hari kehidupan mama

Pemain menggerakkan mama secara langsung dalam dunia 3D kecil: rumah, dapur, pasar, warung dan lokasi relevan. Memasak, belanja dan berjualan menggunakan interaksi kontekstual/menu sederhana, bukan minigame rumit. Misalnya pemain mendatangi dapur, memilih jumlah produksi, lalu tindakan mengonsumsi waktu, bahan dan energi.

Rutinitas bukan daftar tugas wajib. Pemain boleh tidak membuka warung, tidak pergi ke pasar, mengurangi produksi, beristirahat atau memilih waktu bersama anak. Pilihan tersebut membawa konsekuensi yang masuk akal terhadap kebutuhan keluarga, stok, uang, kesehatan dan hubungan.

### Penjualan otomatis

Pembeli datang dan bertransaksi secara otomatis selama mama menjaga warung yang buka dan memiliki stok. Pemain tidak perlu melayani setiap pembeli secara manual. Fokus keputusan: jumlah produksi, ketersediaan stok, tingkat harga, perubahan permintaan dan kapan menutup warung. Sesekali pelanggan dapat memicu interaksi atau kejadian khusus. Tidak ada pegawai atau penjualan otomatis ketika warung ditutup.

Ketika tidak ada keputusan langsung (misalnya menunggu pembeli), pemain dapat mempercepat waktu; kembali ke kecepatan normal saat muncul interaksi penting atau kondisi kritis. Detail durasi dan kecepatan waktu diuji melalui prototipe.

### Jadwal harian acuan

Jadwal dasar berikut mengikuti rutinitas nyata pada fase warung. Jam bersifat acuan, bukan kewajiban kaku; keputusan pemain dapat mengubah jumlah produksi, waktu kerja, istirahat dan aktivitas keluarga.

| Waktu dalam game | Rutinitas dasar | Keputusan pemain |
|---|---|---|
| 03.00–06.00 | Bangun, memasak nasi kuning, menyiapkan dagangan, membawa barang ke warung | Menentukan jumlah dan menu, memakai stok yang tersedia, mengatur tenaga. |
| 06.00–12.00 | Membuka warung, menerima titipan bila tersedia, berjualan dan melayani pembeli | Mengatur penjualan, merespons pelanggan dan keadaan hari itu, memilih kapan tutup. |
| 12.00–14.00 | Pulang, makan, istirahat/tidur siang sekitar satu sampai dua jam | Menentukan durasi istirahat atau melakukan kebutuhan mendesak. |
| 14.00–sore | Belanja ke pasar dan membawa pulang bahan untuk produksi berikutnya; menyelesaikan transaksi titipan sesuai kesepakatan | Memilih bahan dan jumlah berdasarkan harga, modal, stok, perkiraan permintaan dan keterbatasan waktu/tenaga. |
| Sore–21.00 | Menyiapkan ayam, sambal, bumbu, mi, bawang goreng dan bahan lain; urusan rumah serta keluarga | Membagi sisa waktu antara persiapan jualan, menemani anak, atau menjaga kesehatan. |
| Sekitar 21.00 | Tidur dan memulihkan tenaga | Mengakhiri hari dan melihat ringkasan; pada versi dengan save persisten, progres disimpan. Prototipe hanya menyelesaikan sesi dalam memori. |

Aktivitas pasar juga perlu memperlihatkan beban fisik mama: dalam cerita asli, mama dapat membawa beras sekitar 25–50 kg, karung tepung, bawang dan bahan lainnya. Pekerjaan berat ini merupakan bagian dari perjuangan di balik jam buka warung. Tidak perlu membuat simulasi fisika atau mewajibkan pemain memainkan setiap gerakan mengangkat barang. **Usulan gameplay untuk diuji:** pembelian dan pengangkutan bahan menggunakan waktu dan energi; jumlah/berat barang dapat memengaruhi beban. Rumus dan detailnya belum disepakati, sehingga tidak wajib untuk prototipe.

Fase awal menggunakan alur yang lebih sederhana: membuat kue sendiri, mengantar titipan ke Nenek, mengambil hasil penjualan, memenuhi kebutuhan dan menyiapkan hari berikutnya. Jadwal persis fase awal belum ditentukan.

Setiap aktivitas harus punya alasan gameplay. Hindari memaksa pemain mengulang gerakan, perjalanan atau klik hanya demi menambah durasi. Hari berikutnya membawa konsekuensi pilihan hari sebelumnya. Pada versi dengan save persisten, pemain dapat berhenti dan melanjutkan di sesi lain; prototipe satu hari belum mendukung kelanjutan lintas sesi.

## 4. Mekanik utama: konsekuensi berantai

Sumber daya inti: uang, waktu, energi, kesehatan dan hubungan mama–anak. Stok, reputasi pelanggan/penitip serta perkembangan anak adalah parameter pendukung.

HUD permanen minimal hanya menampilkan hari/jam, uang dan energi. Detail kesehatan dan hubungan dapat dilihat melalui menu; peringatan kesehatan dan perubahan hubungan muncul secara kontekstual. Hubungan ditampilkan secara kualitatif, misalnya renggang / baik / dekat, bukan angka atau persentase. Nilai internal boleh digunakan untuk simulasi tetapi tidak harus terlihat oleh pemain. Feedback keputusan tetap menunjukkan perubahan naik/turun yang relevan.

Satu pilihan dapat berdampak pada beberapa parameter sekaligus:

| Pilihan | Dampak langsung | Dampak kumulatif/potensial |
|---|---|---|
| Menambah persiapan dan produksi | Waktu, modal dan energi terpakai; kapasitas naik | Potensi pemasukan naik, tapi risiko dagangan sendiri tersisa dan kelelahan meningkat. |
| Menemani anak sampai larut | Hubungan dapat naik, waktu tidur berkurang | Dukungan emosional/motivasi dapat membaik; kurang tidur berulang meningkatkan risiko sakit. |
| Menutup warung lebih awal | Kesempatan penjualan hari itu berkurang | Memberi kesempatan memulihkan energi dan menjaga kesehatan. |
| Menolak permintaan anak karena harus bekerja | Waktu persiapan usaha bertambah | Anak mungkin kecewa, terutama bila pola ini berulang; tidak selalu menurunkan hubungan. |
| Menjelaskan bahwa mama kelelahan lalu beristirahat | Waktu bersama anak terbatas; istirahat bertambah | Anak mungkin memahami berdasarkan kondisi dan riwayat hubungan. |
| Merencanakan produksi dengan baik | Stok dan waktu digunakan lebih efisien | Beban dapat berkurang tanpa harus selalu mengorbankan hubungan atau pemasukan. |

Sesudah keputusan, tampilkan feedback orisinal yang singkat dan bermakna, misalnya:
- Hubungan dengan anak meningkat ↑
- Energi menurun ↓
- Waktu persiapan bertambah ↑
- Risiko kelelahan meningkat

Bedakan perubahan yang benar-benar terjadi dari perkiraan kemungkinan. Dampak masa depan tidak perlu ditampilkan sebagai angka pasti. Gunakan konteks, pilihan sebelumnya dan kondisi saat ini untuk menentukan respons.

Berikan tanda awal sebelum konsekuensi berat, misalnya mama lebih lambat, kesulitan menyelesaikan persiapan, atau anak menjadi lebih jarang mengajak bicara. Sediakan kesempatan memperbaiki hubungan, mengurangi beban dan kembali pulih. Hindari pilihan dominan yang selalu terbaik, hukuman otomatis atas setiap tindakan bekerja atau kerugian acak tanpa penjelasan.

## 5. Ekonomi keluarga dan perkembangan warung

### Dua sistem titip jual yang berbeda

**Fase awal — mama sebagai pembuat kue:** mama membeli bahan, membuat kue sendiri, lalu menitipkan hasilnya kepada Nenek. Mama menerima bagian penjualan. Pembuatan kue memiliki modal dan risiko kue tidak terjual. Jangan memperlakukan fase ini sebagai komisi tanpa modal.

**Fase warung sendiri — mama sebagai penerima titipan:** pembuat kue membawa produknya tanpa mama membeli stok tersebut terlebih dahulu. Alur transaksi yang diceritakan pemilik konsep:

1. Pagi, sekitar jam 06.00, pembuat kue mengantarkan satu nampan atau sejumlah kue; mama mencatat jumlah yang dititipkan.
2. Saat warung buka, mama menjual kue titipan kepada pembeli dan mencatat jumlah terjual.
3. Sore, pembuat kue datang kembali. Mama mencocokkan jumlah awal, jumlah terjual dan sisa, lalu membayarkan bagian pembuat.
4. Kue yang tidak habis dikembalikan kepada pembuat tanpa kerugian modal pembelian bagi mama. Mama hanya memperoleh komisi dari kue yang benar-benar terjual.

Jam penyelesaian bersifat acuan dan tidak berarti warung harus kembali buka untuk pelanggan setelah jam 12.00. Lokasi, durasi, format pencatatan, dan interaksi penyelesaian sore masih merupakan detail implementasi terbuka.

Contoh asli untuk menjelaskan mekanik (bukan angka balancing final): Rp5.000 untuk empat kue; Rp4.000 bagian pembuat dan Rp1.000 komisi mama. Jumlah yang terjual menjadi dasar perhitungan. Jangan menganggap seluruh uang penjualan titipan sebagai laba atau uang bebas pakai. Catat bagian pembuat terpisah dari kas yang tersedia bagi keluarga.

Untuk nasi kuning dan produk buatan sendiri, biaya bahan dikeluarkan oleh mama sejak awal. Penjualan yang sedikit dapat menekan laba; makanan layak konsumsi yang tersisa dapat dipakai untuk kebutuhan makan keluarga, sehingga berguna walaupun tidak menghasilkan pemasukan. Jangan memberi uang fiktif dari barang yang tidak terjual.

### Harga jual

Pemain memilih tiga tingkat harga untuk nasi kuning dan kue buatan sendiri:
- Murah: cenderung menarik lebih banyak pembeli, tetapi margin per porsi lebih kecil.
- Normal: keseimbangan antara permintaan dan keuntungan.
- Mahal: margin potensial per porsi lebih besar, tetapi permintaan dapat menurun.

Harga kue titipan mengikuti kesepakatan pembuat kue, bukan bebas ditetapkan mama. Harga nominal, respons permintaan dan biaya masih menjadi parameter balancing. Tidak ada satu tingkat harga yang otomatis paling baik.

### Penggunaan uang

- Bahan baku, persediaan dan biaya operasional.
- Sewa tanah/warung, dengan kemungkinan kenaikan dari periode ke periode.
- Kebutuhan rumah tangga rutin: makan, listrik dan kebutuhan dasar lain digabungkan menjadi satu kategori pengeluaran, tidak perlu dikelola satu per satu.
- Biaya pendidikan anak dan fasilitas belajar.
- Pengembangan usaha dan peralatan yang meringankan beban.
- Biaya kesehatan dan tabungan darurat.

Biaya pendidikan, kesehatan, sewa dan modal usaha tetap terpisah karena mempunyai dampak strategis. Cara makanan sisa mengurangi kebutuhan rumah tangga rutin perlu diuji supaya manfaatnya tidak dihitung dua kali.

Mama tetap bekerja tanpa pegawai. Perkembangan usaha datang dari pengalaman, reputasi, alat yang efisien, menu yang sesuai kebutuhan pelanggan dan perencanaan produksi. Semakin terpercaya warung, semakin besar kemungkinan pelanggan tetap dan pembuat kue ingin menitipkan barang. Tidak ada kewajiban menambah fitur staf atau ekspansi restoran.

### Kesulitan ekonomi dan pemulihan

Tidak menggunakan utang. Mama hanya memperoleh pemasukan melalui usahanya sendiri, bukan pekerjaan sampingan, pekerjaan darurat di warung Nenek, atau uang gratis. Usulan pekerjaan tambahan bersama Nenek telah ditolak.

Jika modal mulai menipis, tampilkan peringatan dini. Pemain dapat menunda upgrade, mengurangi produksi, memilih pengeluaran terjangkau, menggunakan tabungan darurat atau menjual persediaan yang masih tersedia. Pada fase warung, kue titipan dapat memberi pemasukan komisi tanpa modal pembelian kue jika titipan memang tersedia. Pada fase awal mama sebagai pembuat kue, tidak ada jaminan akses ke pemasukan tanpa modal; jangan menciptakan jalur pemulihan gratis.

Jika uang dan sumber daya yang dapat digunakan untuk meneruskan usaha habis, kebutuhan dasar keluarga tidak dapat dipenuhi, dan tidak ada peluang pemulihan dalam masa yang diberikan, game over ekonomi dapat terjadi. Saldo tidak boleh menjadi negatif atau menciptakan utang tersembunyi. Kekurangan kas saja tidak langsung berarti gagal jika masih ada stok, tabungan atau pemasukan yang realistis. Aturan rinci kebutuhan dasar, aset yang dapat digunakan, masa pemulihan dan ambang game over masih untuk playtest. Lihat Bagian 6 dan 8 untuk peringatan dan checkpoint.

Prototipe satu hari belum mengimplementasikan game over; gunakan kondisi awal sementara yang memadai dan dokumentasikan asumsi.

## 6. Energi, kesehatan, risiko sakit dan kejadian

Energi menggambarkan kapasitas melakukan aktivitas harian; kesehatan berubah lebih lambat dan mencerminkan beban yang terakumulasi. Tidur dan istirahat membantu mengisi energi. Kesehatan dapat memerlukan pemulihan beberapa hari dalam simulasi.

Kerja berlebihan, kurang tidur dan kegiatan berat yang berulang dapat menurunkan produktivitas dan meningkatkan risiko sakit. Berikan tanda sebelum memburuk. Kebutuhan rumah tangga tetap berjalan saat pemasukan berhenti atau berkurang; tabungan darurat penting.

### Kondisi kesehatan

Gunakan empat kondisi sederhana, bukan simulasi medis terperinci:

| Kondisi | Dampak dalam permainan |
|---|---|
| Sehat | Aktivitas normal sesuai kapasitas energi. |
| Sakit ringan | Pemulihan melalui istirahat; kapasitas kerja dapat menurun. |
| Sakit berat | Memerlukan biaya pengobatan dan waktu pemulihan. |
| Kritis | Mama wajib berhenti berjualan sementara dan diberi kesempatan untuk memulihkan diri. Pemasukan usaha terhenti, kebutuhan keluarga tetap berjalan. |

Kesehatan kritis yang tidak berhasil dipulihkan dalam masa yang diberikan dapat memicu game over kesehatan. Kekurangan uang untuk kebutuhan atau pengobatan dapat memperburuk situasi; ekonomi dan kesehatan boleh saling memengaruhi, tetapi tidak perlu keduanya gagal bersamaan untuk memicu game over. Detail ambang, durasi, biaya dan kondisi transisi masih untuk balancing.

### Game over dan kesempatan pemulihan

Hanya dua kategori pemicu game over yang disepakati:
1. Ekonomi: keluarga tidak mampu memenuhi kebutuhan dasar dan usaha tidak dapat dilanjutkan, tanpa jalur pemulihan yang masih layak.
2. Kesehatan: kondisi kritis yang membuat mama tidak dapat meneruskan aktivitas dan tidak berhasil dipulihkan.

Game over adalah konsekuensi akumulasi keputusan, bukan satu kesalahan atau kejadian acak. Tampilkan peringatan dan masa pemulihan sebelumnya, jelaskan kondisi dan opsi yang masih tersedia, lalu evaluasi apakah keadaan kritis telah teratasi. Jangan menjamin semua kondisi dapat dipulihkan, tetapi jangan mengakhiri permainan jika pemain belum diberi kesempatan yang masuk akal. Apabila terjadi game over, pemain dapat memilih checkpoint pemulihan atau mulai permainan baru (lihat Bagian 8).

Hubungan keluarga memburuk, prestasi rendah atau karier anak yang kurang baik memengaruhi ending, bukan pemicu game over tersendiri. Nilai angka, periode tenggang, aturan pemulihan dan penyajian game over belum dikunci.

### Kejadian dan perkiraan

Contoh kejadian yang sesuai dengan brainstorming:
- Kenaikan harga beras, tepung, santan, bawang atau bahan lain.
- Kenaikan sewa tanah.
- Hujan atau jumlah pembeli menurun.
- Permintaan meningkat, peluang penjualan lebih besar tetapi kapasitas terbatas.
- Kebutuhan pendidikan yang muncul bersamaan dengan kebutuhan usaha.
- Kondisi fisik mama termasuk ketidaknyamanan saat menstruasi dapat dipertimbangkan sebagai kejadian opsional; bukan stereotip bahwa semua perempuan pasti mengalami perubahan emosi atau produktivitas. Detail mekanik belum disepakati.

Pemain dapat memperoleh perkiraan kondisi hari berikutnya, seperti cuaca atau jumlah pembeli. Perkiraan membantu merencanakan produksi dan belanja, tetapi tidak selalu akurat; hasil aktual tetap bisa berbeda. Kejadian harus memberi kesempatan beradaptasi. Jangan mengubah game menjadi simulasi medis atau sistem finansial yang rumit. Angka risiko, durasi sakit, frekuensi kejadian dan pemulihan masih untuk playtest.

## 7. Anak, hubungan, pendidikan dan ending

### Anak sebagai karakter mandiri

Pemain hanya mengendalikan mama. Anak mempunyai motivasi, kebiasaan belajar, usaha dan perkembangan sendiri. Mama mendukung melalui perhatian, waktu, komunikasi, fasilitas dan pembiayaan; pemain tidak memerintah anak belajar atau mengendalikan seluruh keputusan anak.

Hubungan yang terjaga dapat mendukung rasa aman, keterbukaan dan motivasi, tetapi tidak menjamin prestasi. Dukungan yang terbatas tidak otomatis berarti anak gagal atau kurang cerdas. Usaha anak yang kuat dapat membuka peluang meski kesempatan awal terbatas. Anak dengan fasilitas bagus tetap dapat menghadapi kesulitan jika usaha atau kondisi lain kurang mendukung.

Perlihatkan perkembangan lewat dialog, rapor, kegiatan sehari-hari, dan kejadian antarperiode. Tampilkan peluang pendidikan/pekerjaan secara kualitatif (misalnya rendah, sedang, tinggi), bukan persentase pasti atau jaminan hasil. Masukkan momen sederhana bersama anak, bukan hanya angka atau cutscene ending. Umpan balik perubahan hubungan mengikuti situasi dan riwayat, dengan kesempatan pemulihan.

### Checkpoint pendidikan dan peluang kumulatif

Lulus SD → SMP → SMA → perguruan tinggi → lulus kuliah/awal karier.

Pada setiap transisi, pilihan sekolah atau kampus memiliki kebutuhan biaya serta kesempatan yang berbeda. Akses finansial, kualitas kesempatan belajar, hasil pendidikan sebelumnya, dukungan emosional/keluarga dan usaha anak bersama-sama memengaruhi peluang keberhasilan tahap berikutnya. Hasil sebelumnya menjadi salah satu masukan bagi tahap berikutnya: sistem peluang bersifat kumulatif, bukan hasil yang ditetapkan dari awal.

- Pendidikan dengan akses fasilitas lebih baik dapat meningkatkan peluang masuk jenjang berikutnya dengan kesempatan yang lebih baik.
- Sekolah yang lebih sederhana tetap dapat menghasilkan kesempatan baik, terutama jika anak berusaha kuat.
- Dukungan dan dana yang besar dapat meningkatkan peluang, tetapi tidak menghapus faktor usaha anak.
- Beasiswa/jalur alternatif adalah usulan yang dapat diuji, bukan mekanik wajib.
- Jangan menjamin anak masuk sekolah, kampus atau pekerjaan tertentu hanya berdasarkan saldo, level warung, atau satu pilihan pemain.

Aturan arah probabilitas yang disepakati (dengan faktor lain setara):

| Transisi | Pengaruh yang wajib dimodelkan |
|---|---|
| Lulus SD → masuk SMP | Kondisi ekonomi keluarga menentukan keterjangkauan pilihan; kemampuan dan usaha anak turut menentukan kesempatan masuk. |
| Lulus SMP → masuk SMA | Kesempatan belajar yang lebih baik di SMP meningkatkan probabilitas memperoleh kesempatan SMA yang lebih baik; SMP sederhana tidak meniadakan peluang tersebut. |
| Lulus SMA → masuk perguruan tinggi | Kesempatan belajar yang lebih baik di SMA meningkatkan probabilitas mencapai pilihan perguruan tinggi yang lebih baik; jalur lain tetap mungkin. |
| Lulus kuliah → awal karier | Kesempatan pendidikan yang lebih baik di perguruan tinggi meningkatkan probabilitas memperoleh pekerjaan dengan kesempatan yang lebih baik; usaha anak dan faktor lain tetap berpengaruh. |

Kualitas kesempatan pendidikan sebelumnya harus menjadi masukan nyata dalam simulasi, bukan sekadar label dekoratif. Jangan menggunakan aturan deterministik seperti sekolah sederhana selalu menghasilkan pekerjaan sederhana, atau sekolah bagus selalu menjamin karier bagus. Usaha anak dan dukungan mama dapat mengubah probabilitas; tidak satu pun menjamin hasil.

Contoh uji desain: dua anak dengan usaha berbeda dapat memperoleh hasil berbeda meskipun dukungan finansialnya sama; dua kondisi pendidikan berbeda tetap mempunyai jalur keberhasilan yang tumpang tindih. Dengan faktor lain yang sama, kesempatan belajar sebelumnya yang lebih baik harus meningkatkan peluang ke tahap berikutnya. Formula, bobot, probabilitas dan ambang akhir belum diputuskan.

### Ending

Tujuan naratif adalah perjuangan mama membesarkan dan membiayai anak sampai lulus kuliah. Ending/epilog **harus memperlihatkan hasil awal dunia kerja anak**, termasuk pekerjaan yang diperoleh atau kondisi pencarian kerja bila belum mendapat pekerjaan (contoh kategori dari diskusi: pekerjaan kantoran, BUMN atau jalur lain; tidak ada jaminan diterima di tempat tertentu). Pemain perlu melihat bagaimana kesempatan yang mama bantu buka dan usaha anak sendiri menghasilkan perjalanan pendidikan serta karier. Kondisi keluarga, kesehatan mama, hubungan dan usaha juga dapat ditampilkan sebagai konteks perjalanan. Tidak ada satu ending wajib; selama permainan dapat dilanjutkan, hasil pendidikan, hubungan atau pekerjaan yang kurang baik menghasilkan variasi ending dan bukan game over. Game over hanya mengikuti pemicu ekonomi/kesehatan di Bagian 6. Jalur yang berbeda mencerminkan konsekuensi perjalanan, bukan penilaian mutlak terhadap nilai seseorang. Sekolah sederhana, pekerjaan nonkantoran atau keterbatasan ekonomi bukan otomatis kegagalan hidup.

Detail kategori ending, jalur alternatif bila akses kuliah terbatas, penyelesaian cerita, dan format/waktu penyajian epilog masih terbuka untuk review; keberadaan hasil awal karier sebagai bagian dari ending bukan opsional.

## 8. Skala waktu, pause dan save/load

Gunakan waktu hibrida: pemain memainkan hari-hari penting secara langsung; periode rutin dapat dipercepat secara opsional bila usaha telah stabil. Jangan mewajibkan pemain menjalani ribuan hari satu per satu.

Sebelum lompatan waktu, pemain menentukan prioritas (misalnya tabungan, kualitas produksi, kesehatan dan keluarga). Simulasi menerapkan pemasukan, pengeluaran, stok, kapasitas, kesehatan dan pengaruh terhadap anak secara konsisten. Tampilkan ringkasan hasilnya dan hentikan lompatan saat keputusan penting atau kondisi berisiko memerlukan perhatian. Lompatan tidak boleh menghapus konsekuensi.

### Waktu harian

Waktu berjalan ketika mama bergerak atau melakukan aktivitas. Saat membuka menu atau membaca dialog, waktu berhenti agar pemain dapat mengambil keputusan tanpa terburu-buru. Tindakan yang dipilih tetap menggunakan waktu/energi sesuai aturannya ketika dijalankan; pause tidak menghilangkan biaya tindakan. Pemain dapat mempercepat waktu saat tidak ada keputusan, lalu kecepatan kembali normal ketika kejadian penting atau kondisi kritis muncul.

Pada versi dengan save persisten, pemain dapat berhenti, menyimpan, lalu melanjutkan di sesi lain. Prototipe satu hari hanya menyimpan state dalam memori; reload atau keluar yang mengakhiri sesi menghapus progres prototipe. Usulan yang dipertahankan: tombol pause juga menghentikan simulasi (rincian UI untuk diuji). Ketika aplikasi masuk background, layar terkunci atau pemain berpindah aplikasi, simulasi otomatis pause dan kembali berjalan ketika aplikasi aktif, selama tidak ada alasan pause lain (misalnya dialog). Jangan mengejar waktu yang terlewat saat kembali. Game yang sedang dimainkan tanpa internet tetap berjalan normal; tidak ada progres otomatis saat aplikasi tidak dimainkan. Rincian lompatan masih untuk diuji.

### Save biasa dan checkpoint pemulihan

- Save biasa mencatat progres terkini, untuk melanjutkan permainan pada sesi berikutnya.
- Checkpoint pemulihan dibuat pada setiap awal tahun ajaran anak dan berbeda dari save biasa.
- Setelah game over, pemain boleh kembali ke checkpoint sebelumnya (bukan harus mengulang 16 tahun) atau memulai permainan baru.
- Simpan beberapa checkpoint tahun ajaran terakhir agar pemain memiliki pilihan mundur lebih jauh jika checkpoint terbaru sudah sulit dipulihkan.

Checkpoint harus merepresentasikan state pada waktu tersebut, termasuk kondisi ekonomi, kesehatan, hubungan dan pendidikan. Saat memulihkan checkpoint, state setelah checkpoint tersebut tidak dipertahankan sebagai progres aktif. Ini adalah konsekuensi rollback, bukan pemasukan atau peluang gratis. Jumlah checkpoint, kebijakan retensi, UI pemilihan dan detail teknis penyimpanan belum ditentukan.

Lompatan waktu antarperiode tetap opsional dan harus berhenti ketika kondisi berisiko memerlukan keputusan, termasuk sebelum melewatkan kesempatan pemulihan game over. Lompatan tidak boleh melewatkan checkpoint tahun ajaran yang diwajibkan.

Data yang perlu disimpan: waktu/hari/fase, uang, stok, alat, energi, kesehatan, hubungan, data anak, checkpoint, reputasi, kewajiban pembayaran titipan yang belum diselesaikan, kejadian, prioritas simulasi, kondisi kritis/peringatan/masa pemulihan dan snapshot checkpoint sesuai aturan. Simpan state yang diperlukan untuk menghindari transaksi berulang atau pengulangan keputusan saat load.

Penyimpanan lokal di browser, tanpa akun/backend, dengan autosave dan ekspor/impor backup manual. Usulan teknis: IndexedDB, schema berversi, autosave berkala dan akhir hari; jangan mengandalkan save saat aplikasi ditutup. Data lokal tidak otomatis tersinkron antar perangkat/browser dan dapat hilang bila data situs dihapus atau penyimpanan dibersihkan; backup manual memberi jalur pemindahan/pemulihan. Tangani kegagalan save/load dan validasi impor tanpa menimpa progres lama jika gagal. Verifikasi keluar/masuk ulang dan pemulihan checkpoint. Save persisten, ekspor/impor, checkpoint dan interval save direncanakan setelah prototipe satu hari. Kebijakan impor backup pada kondisi game over belum dikunci: fungsi backup untuk pemulihan/pemindahan data harus dibedakan dari rollback checkpoint dalam satu perjalanan aktif; kebijakan detail dikonfirmasi sebelum implementasi Tahap 2.

## 9. Dunia, karakter dan visual

Dunia 3D low-poly bergaya sederhana, atmosfer hangat dan nuansa Indonesia. Desa kecil yang seamless (tanpa loading screen antar lokasi dalam peta), dengan lokasi utama rumah/dapur, pasar, warung Nenek, warung mama dan sekolah. Gunakan lokasi sesuai fase, tidak perlu semuanya terbuka sejak awal.

Karakter pendukung fiktif: Nenek, pembuat kue titipan, pedagang pasar, pelanggan tetap, tetangga, guru dan anak. Dialog dan kejadian fiktif boleh memperkaya gameplay namun tetap menjaga tema.

Prioritaskan visual yang konsisten, mudah dibaca, tidak berlebihan: bentuk sederhana, palet yang hangat, perubahan suasana pagi–malam, animasi seperlunya. Gunakan model placeholder selama prototipe, lalu aset low-poly berizin yang dikustomisasi atau kreasi orisinal setelah gameplay teruji; jangan menyalin tampilan, peta, karakter atau UI game referensi. Hindari dunia terbuka besar, multiplayer, manajemen pegawai, simulasi fisik memasak kompleks dan ekspansi grafis sebelum gameplay terbukti menyenangkan.

## 10. Arahan teknis dan pengalaman mobile — keputusan disepakati

- Babylon.js + TypeScript untuk game 3D single-player di browser, bukan Roblox. Mobile adalah satu-satunya prioritas wajib prototipe; desktop bersifat opsional dan rendah prioritas.
- Landscape. Kamera elevated angled top-down mengikuti mama otomatis dengan sudut tetap, terinspirasi perspektif life-sim klasik seperti Harvest Moon, tanpa rotasi kamera manual. Tidak menyalin aset atau antarmuka referensi.
- Joystick virtual kiri untuk gerakan bebas dan tombol aksi kontekstual kanan untuk interaksi dengan objek/NPC terdekat. Menu dan tombol sederhana, tanpa mini-game di prototipe.
- HUD minimal: hari/jam, uang, energi. Menu detail kesehatan/hubungan dan feedback kontekstual. Semua kontrol utama dapat digunakan dengan touch; jaga area sentuh dan keterbacaan di layar kecil.
- Target performa stabil 30 FPS pada perangkat Android kelas menengah, 60 FPS jika mampu; utamakan kelancaran dan efisiensi ketimbang kualitas grafis. Target bukan hasil pengukuran; perangkat dan metode uji masih perlu dipilih.
- Hosting statis, tanpa backend/VPS atau akun. Distribusi melalui URL dan PWA yang dapat diinstal serta dimainkan offline setelah seluruh aset yang diperlukan siap di-cache. PWA offline dan save persisten adalah target produk yang disepakati. Untuk menjaga prototipe satu hari tetap kecil, rencana saat ini menempatkan fitur tersebut setelah prototipe, pada Tahap 2. Penempatan ini adalah usulan roadmap implementasi, bukan keputusan bahwa fitur tersebut opsional pada produk akhir.
- Auto-pause/resume saat aplikasi tidak terlihat/aktif; tidak ada akumulasi waktu ketika background. Detail teknis penanganan interupsi mengikuti rencana implementasi.
- Logika simulasi TypeScript murni terpisah dari rendering/controls Babylon.js. Satu state sesi lokal sebagai sumber kebenaran; validasi tindakan, biaya, kapasitas, stok dan perubahan state. Cegah transaksi ganda dan aksi yang sudah diselesaikan.
- Usulan modul: Time, Economy, Inventory, Consignment, Health, Relationship, ChildProgression, Events, Save, UI. Jangan membangun modul yang belum diperlukan untuk tahap berjalan. Belum ada kebutuhan Rust/WASM; ukur bottleneck sebelum mempertimbangkan perubahan.
- Angka balancing dipusatkan dalam konfigurasi, dengan nama/unit yang jelas. Catat semua asumsi. Uji simulasi secara deterministik; jika menggunakan peluang, sediakan seed/kondisi terkontrol. Workflow Git dan pengujian per milestone dipertahankan dari rencana teknis sebelumnya.

## 11. Roadmap dan kriteria penerimaan

### Tahap 1 — Prototype satu hari (implementasi pertama)

**Skenario prototipe disepakati:** mulai dari satu hari pada fase warung nasi kuning agar mekanik inti bisa langsung diuji; ini bukan perubahan urutan cerita versi penuh. Gunakan satu peta seamless kecil dengan aset placeholder, kamera dan kontrol touch mobile yang disepakati di Bagian 10. Tujuan: menguji apakah satu hari dalam hidup mama sudah terasa menarik dan bermakna.

Cakupan: bangun, cek stok, memasak, jualan otomatis ketika mama menjaga warung, menutup warung, istirahat, belanja, persiapan berikutnya dan tidur. Uang serta stok sederhana, pilihan harga tiga tingkat dengan nilai uji, energi, kesehatan dasar, HUD, satu interaksi anak yang bercabang, feedback konsekuensi dan ringkasan hari. Waktu berjalan saat bergerak/beraktivitas, berhenti ketika menu/dialog terbuka, dan boleh dipercepat selama menunggu. Pemain boleh mengabaikan rutinitas.

Jangan membangun perkembangan 16 tahun, game over, checkpoint tahunan, simulasi sakit penuh atau pendidikan penuh dulu. Dalam rencana Tahap 1 saat ini, save/load persisten termasuk ekspor/impor, instalasi dan cache offline PWA, serta sistem kejadian/ramalan tidak diimplementasikan. Penempatan PWA dan save pada Tahap 2 adalah usulan roadmap untuk menjaga batas prototipe; konfirmasi bila ingin mempercepatnya. Tahap 1 berfokus pada satu sesi dalam memori browser.

Kriteria penerimaan:
- Pemain dapat menyelesaikan satu hari dari bangun hingga tidur; jadwal dasar dapat dikenali.
- Pemain dapat menggerakkan mama dan menyelesaikan aktivitas melalui interaksi kontekstual sederhana, tanpa minigame wajib.
- Pemain boleh melewati aktivitas; konsekuensinya tercermin pada state.
- Waktu berjalan saat bergerak dan aktivitas berlangsung, berhenti selama menu/dialog, dan dapat dipercepat ketika menunggu; kembali normal saat kejadian penting.
- Transaksi pembeli berjalan otomatis ketika mama menjaga warung dan ada stok, dengan pilihan harga murah/normal/mahal untuk dagangan sendiri.
- HUD permanen menampilkan hari/jam, uang dan energi; menu detail menampilkan kesehatan dan hubungan kualitatif, dengan peringatan/feedback kontekstual.
- Keputusan jumlah produksi, waktu istirahat, persiapan bahan untuk jualan berikutnya dan menemani anak menimbulkan perubahan state yang terlihat. Persiapan sore memakai interaksi sederhana, bukan minigame; untuk prototipe, dampaknya dapat dibatasi pada waktu, energi dan catatan kesiapan bahan dalam ringkasan, tanpa memainkan hari kedua. Detail model bahan masih usulan implementasi.
- Minimal satu situasi pilihan memiliki konsekuensi di lebih dari satu parameter, dengan feedback singkat yang membedakan dampak aktual dan potensi.
- Tidak bisa membeli melebihi kas, menjual melebihi stok, atau mengulang transaksi untuk memperoleh uang.
- Kondisi uang/energi terbatas pada skenario uji tidak membuat pemain terjebak; hari prototipe dapat berakhir dan dievaluasi tanpa game over penuh.
- Kontrol touch landscape, kamera mengikuti mama, dan tiga lokasi tanpa loading screen bekerja pada perangkat mobile. Pause/resume saat background tidak mengubah waktu atau state secara diam-diam.
- Uji target 30 FPS pada Android kelas menengah yang dipilih; desktop bukan gate penerimaan.
- Satu hari terasa bermakna, bukan hanya rutinitas kerja berulang; lakukan playtest sebelum memperluas cakupan.

### Tahap 2 — Core gameplay

Implementasikan fase mama pembuat kue dan penerima titipan sebagai dua model ekonomi berbeda. Ekonomi keluarga (pengeluaran rutin gabungan, biaya strategis terpisah), jam kerja, energi/kesehatan, empat kondisi kesehatan, kejadian dan perkiraan, hubungan berkelanjutan, reputasi serta upgrade, pause/save/load, dan aturan game over ekonomi/kesehatan dengan peringatan serta kesempatan pemulihan. Rencana Tahap 2 juga mencakup autosave lokal, backup ekspor/impor dan distribusi PWA offline (target produk disepakati; penempatan Tahap 2 merupakan usulan roadmap). Bangun mekanik snapshot/checkpoint; checkpoint tahun ajaran terintegrasi penuh pada Tahap 3.

Kriteria:
- Dana titipan terpisah dari pendapatan mama; stok titipan tak laku tidak mengurangi modal mama.
- Kekurangan uang memiliki peringatan dan kesempatan pemulihan melalui usaha/stok/tabungan yang tersedia, tanpa utang, pekerjaan sampingan, atau uang gratis. Game over dapat terjadi jika tidak ada jalur pemulihan yang layak.
- Kelelahan berulang berdampak kumulatif. Sakit ringan dapat pulih dengan istirahat; sakit berat memerlukan biaya pengobatan; kondisi kritis memaksa warung tutup sementara dan diberi masa pemulihan.
- Kegagalan ekonomi atau kesehatan dapat memicu game over setelah kondisi dan masa pemulihan terpenuhi; hubungan/pendidikan tidak memicu game over.
- Save/load dan ekspor/impor backup menjaga state tanpa duplikasi dan aman saat load/impor gagal. PWA dapat diinstal pada browser target yang mendukungnya dan dimainkan tanpa internet setelah cache siap; pengisian cache awal dan unduhan update memerlukan koneksi. Pemulihan checkpoint diuji dengan snapshot yang mewakili periode berbeda tanpa menduplikasi uang atau stok.

### Tahap 3 — Progression dan cerita

Implementasikan perkembangan warung, fase cerita, sistem waktu hibrida, anak mandiri, checkpoint pendidikan hingga kuliah, dan ending yang memperlihatkan hasil awal karier anak. Uji jalur kesempatan rendah dan tinggi, arah pengaruh kualitas pendidikan pada peluang tahap berikutnya dengan faktor lain setara, serta keseimbangan antara usaha anak dan dukungan mama. Verifikasi simulasi hari langsung dan lompatan waktu menggunakan aturan ekonomi/konsekuensi yang konsisten. Integrasikan checkpoint pada setiap awal tahun ajaran, simpan beberapa checkpoint dan uji pilihan kembali setelah game over; hindari siklus pemulihan yang terjebak. Uji hasil pendidikan/karier yang berbeda sebagai ending, bukan game over.

### Tahap 4 — Polishing

Perbaiki aset, UI, dialog, animasi, atmosfer Indonesia dan musik orisinal atau berizin, aksesibilitas, kontrol perangkat, performa dan onboarding. Lakukan playtest sebelum menambah fitur atau skala visual.

## 12. Keputusan terbuka / untuk playtest

| Area | Belum dikunci |
|---|---|
| Identitas | Judul final, nama dan detail tokoh/lokasi fiktif. |
| Waktu | Durasi hari dan sesi nyata, kalender, frekuensi dan aturan lompatan, tingkat percepatan, detail pause. |
| Ekonomi | Nominal tiga tingkat harga, saldo awal, pembagian komisi, menu, biaya kebutuhan rutin dan sewa, permintaan, ambang kondisi kritis ekonomi, masa pemulihan, rincian transaksi titipan sore. |
| Energi/kesehatan | Nilai, batas, peluang sakit, frekuensi kejadian, akurasi perkiraan, biaya pengobatan, durasi pemulihan, ambang game over, mekanik menstruasi bila digunakan, pengaruh jumlah/berat belanja terhadap energi dan waktu. |
| Anak | Bobot usaha dan dukungan, probabilitas sekolah/karier, kategori sekolah, beasiswa, variasi perkembangan dan definisi kesempatan pendidikan/karier. |
| Ending | Kondisi/cabang ending, jalur jika biaya kuliah tidak terjangkau, kategori hasil karier dan cara menampilkannya (hasil awal karier wajib terlihat). |
| Teknis/visual | Detail sudut/zoom kamera, ukuran joystick, perangkat Android uji, cakupan browser mobile lain, frekuensi save, jumlah/retensi checkpoint, format backup, kebijakan impor setelah game over, strategi cache/update PWA, UI peringatan/game over, gaya aset dan UI final. |

Angka dan rincian sementara boleh digunakan untuk membuat prototipe bisa dimainkan, tetapi wajib didokumentasikan sebagai asumsi. Jangan menetapkannya sebagai hasil persetujuan pemilik konsep.

## 13. Instruksi untuk AI coding agent

1. Baca GDD penuh dan jadikan bagian 1 sebagai prioritas desain. Jika terdapat konflik implementasi dengan visi, utamakan visi dan ajukan pertanyaan.
2. Mulai hanya dari Tahap 1 setelah review pemilik konsep. Buat rencana teknis kecil, struktur source, konfigurasi, dan petunjuk menjalankan prototipe Babylon.js + TypeScript di browser mobile.
3. Gunakan aset placeholder, data uji, serta mekanik minimum untuk satu hari yang bisa dimainkan. Fokus pada sistem konsekuensi berantai dan dilema antara usaha, kesehatan dan anak.
4. Jangan menambahkan utang, pegawai, pekerjaan sampingan, multiplayer, kontrol langsung atas anak, atau sistem kemajuan/monetisasi tambahan tanpa persetujuan. Game over dan checkpoint telah disepakati untuk tahap setelah prototipe; jangan mengimplementasikannya pada Tahap 1 dan jangan menambah pemicu di luar ekonomi/kesehatan.
5. Jangan menyalin aset, cerita, dunia atau antarmuka game referensi.
6. Uji semua kriteria penerimaan tahap berjalan; laporkan asumsi, keterbatasan, hasil pengujian, bug dan keputusan terbuka secara jujur.
7. Berhenti setelah prototipe dapat dimainkan dan serahkan untuk review. Jangan otomatis lanjut membangun tahap berikutnya sebelum pemilik konsep menyetujui.

## Riwayat revisi

- **v0.1:** Draft awal berdasarkan brainstorming.
- **v0.2:** Mengoreksi mama sebagai pembuat kue pada fase awal dan penerima titipan pada fase warung; memperbaiki urutan rutinitas 03.00–21.00; mempertegas dilema inti dan konsekuensi berantai; memisahkan risiko modal dan kas titipan; menambahkan kepercayaan penitip, konsumsi sisa makanan, kejadian harian, sewa, pause/resume; memperjelas jalur pendidikan kumulatif, otonomi anak, pemulihan tanpa utang, serta cakupan prototipe. Usulan dan nilai balancing yang belum disetujui tetap terbuka.

- **v0.3:** Mempertahankan konsep v0.2; mewajibkan hasil awal karier dalam ending tanpa menetapkan kategori akhir, memperjelas arah probabilitas di tiap transisi pendidikan, menambahkan konteks beban fisik belanja dan alur penyelesaian komisi pagi–sore, serta menandai skenario prototipe, pengelompokan fase naratif, dan solusi pemulihan tanpa modal sebagai usulan atau keputusan yang belum dikunci.

- **v0.4:** Mengintegrasikan keputusan Grill Me yang telah dikonfirmasi: prototipe fase warung, interaksi sederhana, kebebasan rutinitas, waktu/menu/dialog dan percepatan waktu, penjualan otomatis, perkiraan hari berikutnya, HUD dan indikator anak kualitatif, pengeluaran rutin gabungan, tiga tingkat harga, game over ekonomi/kesehatan dengan kesempatan pemulihan, penolakan pekerjaan sampingan, empat kondisi kesehatan, save biasa dan checkpoint awal tahun ajaran, pilihan checkpoint sebelumnya, serta penundaan game over/checkpoint/pendidikan hingga setelah prototipe. Aturan tanpa game over dari versi sebelumnya digantikan oleh aturan v0.4.

- **v0.5:** Mengganti platform Roblox dengan Babylon.js + TypeScript, mobile-first landscape, kamera life-sim elevated, joystick + tombol kontekstual, desa seamless, HUD minimal, target 30 FPS Android, save lokal dengan backup, PWA offline, auto-pause/resume, placeholder lalu aset low-poly berizin, serta logika simulasi terpisah dari rendering. Semua mekanik inti, kriteria ekonomi/pendidikan dan batas prototipe v0.4 dipertahankan kecuali penyesuaian pengalaman mobile yang disepakati. Penempatan save/PWA setelah prototipe mempertahankan batas lingkup lama.

- **v0.6:** Koreksi audit: membedakan sesi prototipe dalam memori dari save persisten, memperjelas status usulan roadmap save/PWA, menyelaraskan cakupan persiapan sore dengan prototipe satu hari dan menandai kebijakan impor backup setelah game over sebagai keputusan terbuka. Visi, ekonomi, hubungan, pendidikan, game over dan seluruh keputusan mobile-first tetap berlaku.
