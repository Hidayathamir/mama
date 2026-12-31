// One opening line, the caring reply, then the child's answer to each choice.
type Lines = readonly [question:string, together:string, warm:string, dismissed:string, patient:string]

export const conversations:Record<'sd'|'smp'|'sma'|'kuliah',readonly Lines[]> = {
  sd:[
    ['Ma, aku menggambar rumah kita. Mama mau lihat?','Duduk bersama dan lihat gambarnya','Ini Mama di depan rumah!','Oh… aku simpan dulu gambarnya.','Iya, Ma. Aku gambar lagi.'],
    ['Ma, gigiku goyang! Coba lihat.','Lihat giginya dan temani dia','Aku berani, kan, Ma?','Ya sudah, aku tunggu saja.','Aku hati-hati makannya, Ma.'],
    ['Ma, aku belum hafal perkalian tujuh.','Berlatih bersama sambil bernyanyi','Tujuh kali tujuh, empat puluh sembilan!','Nanti aku ditanya Bu Guru, Ma…','Aku coba hafalkan sendiri dulu.'],
    ['Ma, sepatuku sempit. Boleh kita lihat?','Periksa sepatunya bersama','Ternyata talinya terlalu kencang!','Tidak apa-apa, aku pakai saja.','Aku longgarkan talinya dulu, Ma.'],
    ['Ma, temanku tidak mau bermain denganku kemarin.','Peluk dan dengarkan ceritanya','Nanti aku ajak dia bicara, Ma.','Tidak jadi cerita, Ma.','Iya, nanti sore aku cerita, ya.'],
    ['Ma, bau masakannya enak. Aku boleh bantu?','Ajak dia membungkus bersama','Bungkusanku rapi, kan, Ma?','Aku cuma mau bantu, Ma…','Aku rapikan mejanya saja, Ma.'],
    ['Ma, hari ini aku disuruh membaca di depan kelas.','Dengarkan dia berlatih membaca','Sekarang aku tidak gugup lagi!','Aku latihan sendiri saja…','Aku latihan pelan-pelan, Ma.'],
    ['Ma, kenapa Mama bangun waktu masih gelap?','Ceritakan pekerjaan Mama','Nanti aku juga mau rajin seperti Mama.','Oh. Mama sibuk terus, ya.','Mama tidur lagi sebentar, ya.']
  ],
  smp:[
    ['Ma, tugas SMP-ku banyak. Mama ada waktu sebentar?','Duduk bersama dan dengarkan ceritanya','Lega, Ma. Aku coba lagi.','Oh… nanti saja, Ma.','Iya, Ma. Aku kerjakan dulu.'],
    ['Ma, aku ingin ikut lomba, tapi takut kalah.','Bicarakan rasa takutnya','Aku daftar hari ini, Ma!','Mungkin memang tidak usah ikut.','Aku pikir-pikir dulu, Ma.'],
    ['Ma, teman-teman punya ponsel baru. Aku belum.','Bicarakan keuangan dengan jujur','Aku mengerti, Ma. Yang ini masih bagus.','Lupakan saja, Ma.','Tidak buru-buru, kok, Ma.'],
    ['Ma, kemarin nilaiku turun. Jangan marah, ya.','Lihat bersama soal yang sulit','Ternyata aku salah baca soalnya.','Aku tahu Mama kecewa.','Aku perbaiki minggu ini, Ma.'],
    ['Ma, temanku membeli nasi kuning Mama dan suka sekali.','Tanya pendapat dan ide temannya','Katanya sambalnya paling enak!','Kukira Mama akan senang.','Nanti kuceritakan lagi, Ma.'],
    ['Ma, aku pulang agak sore. Ada kerja kelompok.','Tanya rencana dan teman-temannya','Nanti aku kabari Mama, ya.','Mama tidak tanya di mana?','Mama istirahat, aku tidak lama.']
  ],
  sma:[
    ['Ma, teman-teman sudah membahas kuliah. Aku masih bingung.','Bicarakan rencana dan perasaannya','Aku jadi berani mencoba, Ma.','Ya sudah, aku pikirkan sendiri.','Istirahat, Ma. Nanti kita bahas.'],
    ['Ma, kalau kuliah itu mahal, aku kerja dulu saja?','Hitung pilihannya bersama','Berarti masih ada jalan, ya, Ma.','Jadi memang tidak bisa, ya.','Aku cari informasinya dulu, Ma.'],
    ['Ma, semalam aku belajar sampai larut.','Siapkan sarapan dan temani dia','Rasanya tidak sendirian, Ma.','Aku berangkat tanpa sarapan, ya.','Kita sama-sama butuh tidur, Ma.'],
    ['Ma, aku mau bantu di warung hari Minggu.','Atur waktu bantu dan belajarnya','Pagi di warung, sore belajar. Setuju!','Aku cuma ingin meringankan Mama.','Minggu ini Mama yang istirahat.'],
    ['Ma, guru bilang tulisanku bagus.','Minta dia membacakannya','Tulisan itu tentang Mama.','Bukan hal penting, kok.','Nanti malam aku bacakan, Ma.'],
    ['Ma, tadi tangan Mama kena wajan, ya?','Tunjukkan dan tenangkan dia','Aku ambilkan salepnya, Ma.','Mama selalu bilang tidak apa-apa.','Duduk dulu, Ma. Jangan dipaksa.']
  ],
  kuliah:[
    ['Ma, hari ini aku presentasi di kampus. Doakan, ya?','Sarapan bersama dan beri semangat','Terima kasih, Ma. Aku siap.','Iya… aku berangkat dulu.','Jaga kesehatan, Ma.'],
    ['Ma, aku melamar jadi asisten dosen.','Dengarkan rencana kerjanya','Kalau diterima, aku traktir Mama.','Nanti saja kalau sudah pasti.','Pengumumannya masih lama, Ma.'],
    ['Ma, aku mulai ragu dengan jurusanku.','Dengarkan tanpa menghakimi','Aku coba satu semester lagi, Ma.','Seharusnya aku tidak cerita.','Aku bicara dengan dosen dulu, Ma.'],
    ['Ma, skripsiku dicoret-coret lagi.','Temani dia merapikan catatan','Satu bab lagi, Ma!','Mama tidak perlu tahu semuanya.','Aku perbaiki pelan-pelan, Ma.'],
    ['Ma, sejak kecil aku melihat Mama bangun jam tiga.','Kenang perjalanan kalian bersama','Sekarang giliranku berjuang, Ma.','Aku hanya ingin berterima kasih.','Hari ini tidur lebih lama, ya, Ma.'],
    ['Ma, ada bursa kerja di kampus minggu depan.','Pilih baju dan latih wawancara','Mama pewawancara paling galak!','Aku siapkan sendiri saja.','Aku susun lamarannya dulu, Ma.']
  ]
}

export function morningLines(day:number,year:number):Lines {
  const lines = conversations[year<=6 ? 'sd' : year<=9 ? 'smp' : year<=12 ? 'sma' : 'kuliah']
  return lines[(day-1)%lines.length]
}

// One big day for each school year. Mama hears about it the evening before.
type Milestone = {name:string, lines:Lines}
const big = (name:string, ...lines:Lines):Milestone=>({name,lines})
export const milestones:readonly Milestone[] = [
  big('lomba menggambar','Ma, hari ini aku lomba menggambar. Mama ikut, kan?','Temani dia sampai lomba selesai','Aku menggambar Mama di depan warung!','Aku berangkat sama Bu Guru saja, ya…','Mama tidur dulu. Nanti kuceritakan.'),
  big('pentas tari sekolah','Ma, aku menari di pentas sekolah pagi ini!','Duduk di baris depan','Aku melihat Mama tepuk tangan paling keras!','Teman-teman ditonton mamanya, Ma.','Aku menari untuk Mama di rumah saja nanti.'),
  big('imunisasi di sekolah','Ma, hari ini disuntik di sekolah. Aku takut.','Pegang tangannya di sekolah','Cuma sebentar sakitnya, karena ada Mama.','Aku pejamkan mata saja nanti.','Aku coba berani sendiri, Ma.'),
  big('karnaval kemerdekaan','Ma, karnaval hari ini! Aku jadi petani.','Rapikan kostumnya dan jalan bersama','Mama lihat? Orang-orang melambaikan tangan!','Topiku miring, tidak ada yang betulkan…','Nanti aku lewat depan rumah, ya, Ma.'),
  big('pertandingan bola antar-SD','Ma, aku jadi penjaga gawang hari ini!','Menonton dari pinggir lapangan','Bola terakhir kutangkap waktu Mama teriak!','Aku cari Mama di pinggir lapangan tadi.','Doakan dari rumah, ya, Ma.'),
  big('perpisahan SD','Ma, hari ini perpisahan. Aku membaca puisi untuk orang tua.','Datang dan dengarkan puisinya','Puisinya untuk Mama. Mama menangis, ya?','Puisinya kubaca untuk kursi kosong, Ma.','Puisinya kusimpan untuk Mama.'),
  big('lomba sains','Ma, aku mewakili kelas di lomba sains.','Antar dan tunggu sampai selesai','Tanganku berhenti gemetar waktu lihat Mama.','Tidak apa-apa. Yang lain diantar, sih.','Mama istirahat. Aku berangkat sama teman.'),
  big('pembagian rapor yang berat','Ma, rapor harus diambil orang tua. Nilaiku kurang bagus.','Ambil rapornya dan bicara dengan guru','Kukira Mama akan marah. Terima kasih, Ma.','Bu Guru tanya kenapa Mama tidak datang.','Aku minta waktu lain ke Bu Guru, Ma.'),
  big('kelulusan SMP','Ma, hari ini kelulusan SMP. Satu kursi untuk Mama.','Duduk di kursi itu','Aku mau foto berdua sama Mama!','Kursinya dipakai orang lain akhirnya.','Nanti kita foto di rumah saja, Ma.'),
  big('pentas teater SMA','Ma, aku dapat peran utama. Tampilnya pagi ini.','Menonton sampai tirai ditutup','Waktu lampu nyala, aku langsung lihat Mama.','Peranku tentang anak yang menunggu, Ma. Lucu, ya.','Temanku rekam. Nanti kita tonton.'),
  big('final lomba debat','Ma, tim debatku masuk final. Mama belum pernah lihat aku debat.','Menonton finalnya dari awal','Aku cari Mama dulu sebelum bicara. Terus tenang.','Kursi keluarga cuma aku yang kosong, Ma.','Nanti aku debat sama Mama di rumah, ya.'),
  big('ujian masuk kuliah','Ma, hari ini ujian masuk kuliah. Aku tidak bisa makan.','Antar dan tunggu di luar gedung','Waktu keluar, Mama orang pertama yang kulihat.','Aku naik angkot sendiri, Ma. Doakan.','Aku sudah besar. Mama istirahat saja.'),
  big('pindahan ke kos','Ma, hari ini aku pindah ke kos. Bantu aku, ya?','Angkat barang dan rapikan kamarnya','Kamarnya jadi bau masakan Mama.','Kardusnya banyak, tapi bisa kok sendiri.','Yang berat biar temanku, Ma.'),
  big('pameran karya pertamaku','Ma, karyaku dipamerkan di kampus hari ini.','Datang dan lihat pamerannya','Judulnya “Jam Tiga Pagi”. Tentang Mama.','Ada satu karya tentang Mama, padahal.','Nanti kukirim fotonya, Ma.'),
  big('sidang skripsi','Ma, sidang skripsiku pagi ini. Aku gugup sekali.','Tunggu di depan ruang sidang','Lulus, Ma! Kita lulus!','Aku lulus, Ma. Tadi sepi sekali di luar.','Aku telepon begitu selesai, ya, Ma.'),
  big('wisuda','Ma, hari ini wisudaku. Mama pakai baju yang mana?','Datang ke wisudanya','Topi ini untuk Mama. Pakai, Ma.','Di foto wisudaku ada satu tempat kosong.','Aku pulang pakai toga, ya. Tunggu di rumah.')
]

// What the child says in the evening: after a good day, after a hard day,
// and on the first evening of a school year.
type Evening = {good:readonly string[], hard:readonly string[], fresh:string}
export const evenings:readonly Evening[] = [
  {good:['Ma, tadi aku berhasil mengerjakan soal yang sulit!','Ma, gambarku ditempel di dinding kelas!',
    'Ma, tadi aku membantu teman membaca.','Ma, Bu Guru bilang tulisanku makin rapi.','Ma, bekalku habis. Temanku minta sedikit!'],
  hard:['Aku susah fokus hari ini, Ma. Boleh cerita sebentar?','Ma, tadi aku salah terus waktu berhitung.',
    'Ma, aku mengantuk di kelas tadi.','Ma, besok temani aku sebentar, ya?'],
  fresh:'Ma, aku penasaran pelajaran tahun ini apa saja.'},
  {good:['Ma, kelompokku selesai paling awal!','Ma, tadi aku berani bertanya di kelas.',
    'Ma, nilai IPA-ku naik!','Ma, aku terpilih jadi ketua kelompok.','Ma, sambal Mama dibicarakan teman-teman lagi.'],
  hard:['Aku tertinggal pelajaran tadi, Ma.','Ma, tugasnya banyak sekali. Aku bingung mulai dari mana.',
    'Tadi aku lebih banyak melamun, Ma.','Tidak apa-apa, Ma. Aku cuma capek.'],
  fresh:'Ma, buku tahun ini tebal-tebal. Doakan aku, ya.'},
  {good:['Ma, latihan ujianku hampir benar semua!','Ma, guruku menyarankan jurusan yang aku suka.',
    'Ma, tadi aku mengajari adik kelas.','Ma, esaiku dibacakan di depan kelas.','Ma, aku mulai yakin dengan pilihanku.'],
  hard:['Ma, aku takut nilainya tidak cukup.','Aku belajar, Ma, tapi tidak ada yang masuk.',
    'Ma, teman-teman sudah jauh di depan.','Aku butuh teman bicara, Ma.'],
  fresh:'Ma, tahun ini aku mau lebih serius.'},
  {good:['Ma, dosenku memuji tugasku!','Ma, presentasiku lancar. Tanganku tidak gemetar.',
    'Ma, aku diajak ikut penelitian kecil.','Ma, tadi aku bercerita tentang warung Mama di kelas.','Ma, satu bab selesai hari ini!'],
  hard:['Ma, revisiku banyak sekali.','Aku hampir terlambat mengumpulkan tugas, Ma.',
    'Ma, kadang aku ragu bisa selesai.','Aku rindu sarapan bersama Mama.'],
  fresh:'Ma, semester baru. Jadwalku padat, tapi aku siap.'}
]
export const praise = ['Enak!','Mantap, Bu!','Besok lagi, ya!','Harum sekali!','Pas di lidah!','Terima kasih, Bu!']
