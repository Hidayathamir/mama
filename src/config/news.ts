// News from the village, on one evening of each later school year.
// Costs divide by 4000, because spending is counted in units of ingredients.
export type Effect = {cost?:number, reputation?:number, bond?:number, health?:number}
type Choice = {label:string, result:string, effect:Effect}
export type News = {
  year:number, title:string, text:string, yes:Choice, no:Choice,
  // An order asks for portions the next morning.
  order?:number, memory?:string,
  // Only for a Mama with her own warung.
  own?:boolean
}
export const orderRules = {price:10_000, until:600, missed:-2}

const order = (year:number, portions:number, title:string, text:string):News=>({
  year,title,text,order:portions,own:true,
  yes:{label:`Terima ${portions} porsi`,result:'Pesanan dicatat. Serahkan di Warung besok sebelum pukul 10:00.',effect:{}},
  no:{label:'Tolak dengan sopan',result:'Mereka mengerti dan mencari warung lain.',effect:{}}
})

export const news:readonly News[] = [
  {year:5,title:'Nenek sakit',text:'Nenek batuk sejak minggu lalu, tetapi tetap berjualan.',
    yes:{label:'Antar Nenek berobat',result:'Nenek tersenyum. “Kamu sudah seperti anakku.”',effect:{cost:20_000,reputation:1}},
    no:{label:'Kirim salam dan doa',result:'Tetangga lain mengantar Nenek berobat.',effect:{reputation:-1}},
    memory:'Nenek masih sering bercerita waktu Mama mengantarnya berobat.'},
  order(6,8,'Pesanan arisan','Ibu-ibu arisan ingin nasi kuning Mama untuk besok pagi.'),
  {year:7,title:'Atap bocor',text:'Hujan semalam masuk ke kamar. Kasur Mama basah.',
    yes:{label:'Panggil tukang',result:'Atap rapat lagi. Malam ini semua tidur nyenyak.',effect:{cost:32_000}},
    no:{label:'Tampung dengan ember',result:'Mama terjaga semalaman mengganti ember.',effect:{health:-10}}},
  {year:8,title:'Tetangga kebanjiran',text:'Dua keluarga mengungsi di balai desa. Mereka belum makan.',
    yes:{label:'Kirim nasi untuk mereka',result:'Satu desa tahu siapa yang datang pertama.',effect:{cost:28_000,reputation:2}},
    no:{label:'Fokus pada keluarga sendiri',result:'Bantuan datang dari desa sebelah.',effect:{reputation:-1}},
    memory:'Waktu banjir, Mama memasak untuk orang yang bahkan tidak Mama kenal.'},
  order(9,10,'Pesanan khitanan','Keluarga Pak RT mengadakan syukuran khitanan besok pagi.'),
  {year:10,title:'Karyawisata sekolah',text:'Semua teman sekelas ikut karyawisata. Anak pura-pura tidak tertarik.',
    yes:{label:'Bayar karyawisatanya',result:'“Beneran, Ma? Aku boleh ikut?”',effect:{cost:60_000,bond:15}},
    no:{label:'Jelaskan bahwa uangnya belum ada',result:'“Iya, Ma. Aku memang tidak ingin ikut.”',effect:{bond:-10}},
    memory:'Aku masih menyimpan foto karyawisata itu, Ma.'},
  {year:11,title:'Uang kas hilang',text:'Uang di kaleng berkurang. Anak menunduk dan tidak mau bicara.',
    yes:{label:'Dengarkan alasannya dulu',result:'“Temanku tidak bisa bayar ujian, Ma. Maaf.” Mama mengikhlaskan uangnya.',effect:{cost:24_000,bond:15}},
    no:{label:'Marahi dan minta dikembalikan',result:'Uangnya kembali. Anak masuk kamar tanpa bicara.',effect:{bond:-15}},
    memory:'Waktu uang kaleng hilang, Mama mendengarkan aku dulu. Aku tidak pernah lupa.'},
  order(12,12,'Pesanan kelulusan','Sekolah memesan sarapan untuk para guru besok pagi.'),
  {year:13,own:true,title:'Nenek berpamitan',text:'Nenek akan pindah ke rumah cucunya. Besok ia berangkat.',
    yes:{label:'Buat selamatan untuk Nenek',result:'Semua datang. Nenek menitipkan resep kuenya untuk Mama.',effect:{cost:48_000,reputation:2}},
    no:{label:'Titip salam lewat tetangga',result:'Nenek berangkat pagi-pagi. Warungnya terasa sepi.',effect:{reputation:-1}},
    memory:'Resep kue Nenek sekarang aku yang simpan.'},
  {year:14,own:true,title:'Warung baru di seberang',text:'Warung baru buka dengan cat cerah dan harga murah.',
    yes:{label:'Percantik warung Mama',result:'Pelanggan lama kembali. “Rasanya tetap beda.”',effect:{cost:60_000,reputation:1}},
    no:{label:'Percaya pada rasa masakan',result:'Beberapa pelanggan mencoba warung sebelah.',effect:{reputation:-2}}},
  order(15,14,'Pesanan kampus','Panitia seminar di kampus anak memesan sarapan. Anak yang mengusulkan.'),
  {year:16,title:'Tawaran jauh dari rumah',text:'Anak mendapat panggilan wawancara di kota lain. Ia takut meninggalkan Mama.',
    yes:{label:'Belikan tiket dan dukung dia',result:'“Aku pulang tiap Lebaran, Ma. Janji.”',effect:{cost:80_000,bond:15}},
    no:{label:'Minta dia tetap dekat',result:'“Iya, Ma.” Suratnya dilipat dan disimpan.',effect:{bond:-15}},
    memory:'Tiket pertama ke kota itu dari Mama.'}
]
