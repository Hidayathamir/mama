export const texts = {
  home: ['Rumah', 'Ini rumah Mama.'],
  stall: ['Warung', 'Warung nasi kuning Mama.'],
  market: ['Pasar', 'Kios sayur di pasar.'],
  idle: 'Lihat',
  pause: 'Jeda',
  resume: 'Lanjut',
  cancel: 'Batal',
  inspect: (minutes:number) => `Amati · ${minutes} menit`,
  done: (minutes:number) => `Waktu berlalu ${minutes} menit.`,
  invalid: 'Lokasi tidak sesuai.',
  limit: 'Batas waktu uji. Muat ulang untuk memulai lagi.',
  rotate: 'Putar perangkat ke posisi mendatar.',
  error: 'Tampilan 3D tidak tersedia. Periksa dukungan WebGL.'
}
