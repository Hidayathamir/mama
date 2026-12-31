import { evenings } from '../config/conversations.ts'
export type Education = {
  year:number, pending:boolean, ending:string|null, report:string, opportunity:string,
  seed:number, advanced:boolean, days:number, points:number, result:number, motivated:boolean
}

const levels = ['SD','SMP','SMA','Perguruan tinggi']
const thresholds = [6,9,12]
// Playtest values, set against measured family funds at each transition.
const costs = [100000,200000,300000]
const chances = ['Rendah','Sedang','Tinggi']

// Separate draws keep the child's circumstances stable across school choices.
export function draw(seed:number, stream:number) {
  let x = seed + Math.imul(stream,0x9e3779b9)
  x = Math.imul(x ^ (x >>> 16),0x7feb352d)
  x = Math.imul(x ^ (x >>> 15),0x846ca68b)
  return ((x ^ (x >>> 16)) >>> 0) / 2**32
}

export function newEducation(seed:number):Education {
  return {seed:seed>>>0, year:1, pending:false, ending:null, advanced:false,
    days:0, points:0, result:50, motivated:false, report:'Belum ada rapor.', opportunity:'Sedang'}
}

export function studyDay(s:Education, attention:boolean, close:boolean, paid:boolean, special=false, help=0):Education {
  if (s.pending || s.ending) return s
  const drive = 0.1 + 0.6*draw(s.seed,0) + (attention ? 0.15 : 0) + (close ? 0.1 : 0) + help +
    // A big day stays with the child, but the child still decides.
    (special ? attention ? 0.35 : -0.35 : 0)
  const motivated = draw(s.seed,100 + 16*s.days + s.year) < drive
  const points = (motivated ? 60 : 10) + (paid ? 15 : 0) + (attention ? 5 : 0) + (close ? 5 : 0)
  return {...s, motivated, days:s.days+1, points:s.points+points}
}

function probability(s:Education) {
  return 0.05 + 0.009*s.result
}

function career(s:Education) {
  const path = s.advanced ? 'Kesempatan magang di kampus' : 'Pengalaman belajar bersama teman'
  const effort = s.result >= 60 ? 'Aku rajin berlatih' : 'Aku masih belajar mengatur waktu'
  const job = draw(s.seed,32) < probability(s)
    ? (draw(s.seed,33) < 0.5 ? 'Aku diterima di BUMN.' : 'Aku mulai bekerja di kantor penerbit.')
    : (draw(s.seed,33) < 0.5 ? 'Aku membuka jasa desain bersama teman.' : 'Aku masih mencari kerja dan menyiapkan lamaran.')
  return `Ma, aku sudah lulus kuliah! ${path} membantuku. ${effort}. ${job}`
}

export function finishYear(s:Education):Education {
  if (s.pending || s.ending) return s
  const daily = s.days ? s.points/s.days : 25
  const result = Math.round(0.4*s.result + 0.6*(daily + (s.advanced ? 15 : 0)))
  const opportunity = chances[result < 40 ? 0 : result < 65 ? 1 : 2]
  const progress = result < 40 ? 'Perlu pendampingan' : result < 65 ? 'Cukup baik' : 'Sangat baik'
  const next = {...s, result, opportunity, days:0, points:0,
    report:`Rapor tahun ke-${s.year}: ${progress}.`, pending:thresholds.includes(s.year)}
  if (s.year === 16) return {...next, ending:career(next)}
  return next.pending ? next : {...next, year:s.year+1}
}

export function schoolLabel(s:Education) {
  const level = levels[thresholds.filter(year=>year<s.year).length]
  return s.advanced ? `${level} unggulan` : level
}

export function schoolOptions(s:Education) {
  if (!s.pending) return []
  const index = thresholds.indexOf(s.year)
  const label = levels[index+1]
  return [
    {label, cost:0, advanced:false, available:true},
    {label:`${label} unggulan`, cost:costs[index], advanced:true,
      available:draw(s.seed,s.year)<probability(s)}
  ]
}

export function enroll(s:Education, advanced:boolean):Education {
  if (!schoolOptions(s).some(option=>option.advanced===advanced && option.available))
    throw new Error('Pilihan sekolah tidak tersedia.')
  return {...s, advanced, pending:false, year:s.year+1}
}

export function childDialogue(s:Education):string {
  if (s.ending) return s.ending
  if (s.pending) return 'Ma, kita lihat pilihan sekolah bareng, yuk.'
  const {good,hard,fresh} = evenings[thresholds.filter(year=>year<s.year).length]
  if (!s.days) return fresh
  // Consecutive days never repeat a line.
  const lines = s.motivated ? good : hard
  return lines[(s.year+s.days)%lines.length]
}

export function validEducation(value:unknown):value is Education {
  if (!value || typeof value !== 'object') return false
  const s = value as Education
  const integer = (n:number,min:number,max:number)=>Number.isSafeInteger(n) && n>=min && n<=max
  return integer(s.seed,0,0xffffffff) && integer(s.year,1,16) &&
    typeof s.pending==='boolean' && (!s.pending || thresholds.includes(s.year)) &&
    typeof s.advanced==='boolean' && (!s.advanced || s.year>6) &&
    typeof s.motivated==='boolean' && integer(s.result,0,100) &&
    integer(s.days,0,Number.MAX_SAFE_INTEGER) && integer(s.points,10*s.days,85*s.days) &&
    typeof s.report==='string' && s.report.length>0 && chances.includes(s.opportunity) &&
    (s.ending===null || (s.year===16 && s.ending===career(s))) &&
    (!(s.pending || s.ending) || s.days===0)
}
