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
