import { rupiah } from '../config/texts.ts'
import { brighter, capacity, ending, most, rules, type Choice, type Trial } from './rules.ts'

export const intro = {
  title:'Tiga hari',
  lines:['“Ma, sepatuku robek. Tiga hari lagi upacara.”',
    `Sepatu baru: ${rupiah(rules.goal)}. Uang Mama: ${rupiah(rules.money)}.`],
  start:'Cari uangnya'
}
export const names = ['Hari 1 dari 3','Hari 2 dari 3','Hari 3 dari 3']
type Card = {title:string, lines:string[], options?:{value:Choice, label:string, note:string}[]}

export function cookCard(t:Trial):Card {
  const limit = most(t)<capacity(t) ? `Uang Mama cukup untuk ${most(t)} kue.` : `Tenaga Mama cukup untuk ${capacity(t)} kue.`
  if (t.day===1) return {title:'Berapa kue yang Mama buat?',lines:[
    'Nenek: “Kemarin 6 orang membeli kue.”',
    `Modal ${rupiah(rules.cost)}, dijual ${rupiah(rules.price)}. Kue sisa tidak laku besok.`,limit]}
  if (t.day===2) return {title:'Langit gelap. Berapa kue hari ini?',lines:[
    'Ayam tidak mau keluar kandang. Angin bau hujan.',
    `Nenek: “Kalau hujan, paling ${rules.buyers.rain} orang. Kalau cerah, bisa ${rules.buyers.clear}.”`,limit]}
  const help = [
    t.helped ? 'Anak bangun pagi: “Mama sudah bantu aku. Sekarang aku bantu Mama.”' : '',
    t.prepared ? 'Bahan sudah siap sejak kemarin.' : ''
  ].filter(Boolean).join(' ')
  return {title:'Hari pasar! Berapa kue hari ini?',lines:[
    `Nenek: “Sekitar ${rules.buyers.market} orang akan lewat.”${t.studied ? '' : ' Anak ujian hari ini, dan ia gugup.'}`,
    ...(help ? [help] : []),limit]}
}

export function questionCard(t:Trial):Card {
  switch (t.question) {
    case 'child': return {title:'“Ma, tali sepatuku putus lagi. Bisa bantu?”',
      lines:[`Mama membawa ${t.cooked} kue. Pembeli pertama sudah di warung Nenek.`],options:[
        {value:'help',label:'Bantu anak dulu',note:`Sekitar ${rules.childCosts} pembeli pergi`},
        {value:'sell',label:'Berangkat jualan',note:'Anak mengurusnya sendiri'}]}
    case 'leftover': return {title:`Jam 9. Masih ada ${t.left} kue.`,
      lines:[brighter(t) ? 'Di barat, langit mulai terang.' : 'Awan makin tebal. Jalan makin sepi.'],options:[
        {value:'cheap',label:'Jual murah sekarang',note:`${rupiah(rules.cheap)} per kue, pasti laku`},
        {value:'wait',label:'Tunggu pembeli',note:`${rupiah(rules.price)} per kue, kalau laku`},
        {value:'home',label:'Bawa pulang untuk anak',note:'Tidak dapat uang'}]}
    case 'evening': return {title:'Sore ini Mama hanya sempat satu hal.',
      lines:['Besok hari pasar, dan anak ada ujian. “Ma, aku takut berhitung.”'],options:[
        {value:'study',label:'Temani anak belajar',note:'Besok kue lebih sedikit'},
        {value:'prepare',label:'Siapkan bahan kue',note:`Besok bisa membuat ${rules.prepared} kue lebih banyak`}]}
    case 'exam': return {title:'“Ma, perutku sakit. Antar aku ujian, ya?”',
      lines:[`Ia belum siap. Mama membawa ${t.cooked} kue, dan pembeli sudah antre.`],options:[
        {value:'go',label:'Antar ke sekolah',note:`Sekitar ${rules.examCosts} pembeli pergi`},
        {value:'sell',label:'Tetap jualan',note:'Anak berangkat sendiri'}]}
    default: return {title:`${t.cooked} kue. Dijual berapa?`,
      lines:[`${t.studied ? 'Anak berangkat sambil tersenyum: “Aku siap, Ma.” ' : ''}Sekitar ${rules.buyers.market-t.passed} orang ${t.passed ? 'masih' : 'akan'} lewat.`,
        `Nenek: “Kalau ${rupiah(rules.high)}, sekitar ${rules.highCosts} orang batal membeli.”`],options:[
        {value:'normal',label:rupiah(rules.price),note:'Harga biasa'},
        {value:'high',label:rupiah(rules.high),note:'Lebih sedikit pembeli'}]}
  }
}

const child = (t:Trial)=>
  t.day===1 ? t.helped ? 'Anak: “Talinya kuat sekarang, Ma!”' : 'Anak pulang dengan sepatu diikat karet. Ia tidak bercerita.'
  : t.day===2 ? t.studied ? 'Anak: “Oh, begitu caranya! Besok aku bisa, Ma.”' : 'Lampu kamar anak menyala sampai malam. Ia belajar sendiri.'
  : t.studied ? 'Anak: “Ma! Soalnya sama seperti yang kita latih!”'
  : t.attended ? 'Anak: “Waktu Mama melambaikan tangan, aku tidak takut lagi.”' : 'Anak pulang dan langsung masuk kamar.'

// Say what happened and why, so the next guess can be better.
export function resultCard(t:Trial):Card {
  const change = t.money-t.before
  const why = [
    t.raining ? `Hujan: hanya ${t.buyers} orang datang pagi ini.` : t.day===2 ? `Ternyata cerah! ${t.buyers} orang datang.` : '',
    t.passed ? `${t.passed} pembeli pergi waktu Mama bersama anak.` : '',
    t.missed ? `${t.missed} orang pulang tanpa kue.` : '',
    t.wasted ? `${t.wasted} kue tidak laku. Modal ${rupiah(t.wasted*rules.cost)} hilang.` : '',
    t.cooked && !t.missed && !t.wasted && t.sold===t.cooked && t.day!==2 ? 'Jumlahnya pas!' : ''
  ].filter(Boolean).join(' ')
  return {title:`Terjual ${t.sold} dari ${t.cooked} · ${change<0 ? '−' : '+'}${rupiah(Math.abs(change))}`,
    lines:[why || 'Hari ini tenang.',child(t)]}
}

export function endCard(t:Trial):Card {
  const {shoes} = ending(t), short = rupiah(Math.max(0,rules.goal-t.money))
  const mood = t.bond>=1 ? 'warm' : t.bond===0 ? 'quiet' : 'distant'
  const lines = shoes ? {
    warm:'“Ma, ini terlalu bagus!” Ia memeluk Mama lama sekali sebelum berangkat upacara.',
    quiet:'“Terima kasih, Ma.” Ia tersenyum, lalu berlari menyusul temannya.',
    distant:'“Terima kasih, Ma.” Ia memakainya sendiri, tanpa melihat Mama.'
  } : {
    warm:'Mama menjahit sepatu lamanya. “Tidak apa-apa. Aku tahu Mama selalu ada.”',
    quiet:'Mama menjahit sepatu lamanya. Ia memakainya tanpa mengeluh.',
    distant:'Ia berangkat dengan sepatu robek. Mama ingin memanggilnya, tetapi ia sudah jauh.'
  }
  return {title:shoes ? '👟 Sepatu baru!' : `Kurang ${short}.`,lines:[lines[mood],
    `Uang Mama: ${rupiah(t.money)}. ${shoes && mood==='warm' ? 'Mama mendapat keduanya.' : 'Apa yang akan Mama pilih kalau bisa mengulang?'}`]}
}
