import './story.css'
import { rupiah, texts } from './config/texts.ts'
import { childDialogue, schoolLabel, schoolOptions } from './core/education.ts'
import { failure } from './core/recovery.ts'
import { canSimulate, simulate, type Priority } from './core/routine.ts'
import type { Session } from './core/session.ts'
import { workingReserve, openingYear, schoolDays, trustedAt } from './core/story.ts'

function stage(s:Session) {
  if (s.batch) return s.story?.opening ? 'Warung Mama dibuka besok' : 'Menitipkan kue di warung Nenek'
  if (s.events.reputation<trustedAt) return 'Warung baru · Penitip belum percaya'
  return s.events.reputation>=4 && s.events.stove ? 'Warung berkembang' : 'Warung mulai dikenal'
}

function line(parent:HTMLElement, text:string, tag='div') {
  const node = document.createElement(tag)
  node.textContent = text
  parent.append(node)
  return node
}

function school(s:Session, story:NonNullable<Session['story']>) {
  const state = story.education
  const panel = document.createElement('div')
  panel.className = 'school'
  line(panel,`Tahun ${state.year} dari 16 · ${schoolLabel(state)}`,'h3')
  line(panel,`Anak: “${childDialogue(state)}”`,'q')
  line(panel,`Usaha: ${stage(s)}`)
  return panel
}

export function showSchool(s:Session) {
  const orders = document.querySelector('#orders')!
  orders.querySelector('.school')?.remove()
  if (s.story) orders.append(school(s,s.story))
}

export function showStory(s:Session, refresh:()=>void, busy:()=>boolean) {
  document.querySelector('#story')?.remove()
  const tomorrow = document.querySelector<HTMLElement>('#tomorrow')!
  const next = document.querySelector<HTMLButtonElement>('#continue')!
  const story = s.story
  const failed = !!failure(s.risk)
  const state = story?.education
  tomorrow.hidden = !failed && !!(state?.pending || state?.ending)
  next.hidden = failed || tomorrow.hidden
  if (!story || !state) return

  const panel = school(s,story)
  panel.id = 'story'
  tomorrow.before(panel)
  if (story.summary) line(panel,story.summary).id = 'routine-result'
  if (s.dayNumber%schoolDays===0 || state.pending || state.ending) {
    if (state.report) line(panel,state.report)
    line(panel,`Peluang: ${state.opportunity}`)
  }
  if (failed) return
  if (state.ending) {
    line(panel,'Lulus kuliah · Awal karier','h3')
    line(panel,state.ending).id = 'career'
    return
  }

  function action(text:string, enabled:boolean, run:()=>boolean) {
    const button = document.createElement('button')
    button.textContent = text
    button.disabled = !enabled
    button.onclick = ()=>{
      if (!busy() && run()) refresh()
    }
    panel.append(button)
    return button
  }

  line(panel,`Kas ${rupiah(s.stock.cash)} · Tabungan ${rupiah(s.household.savings)}. Jika kas kurang, semua tabungan ditarik. Modal ${rupiah(workingReserve)} harus tersisa.`)
  if (state.pending) {
    line(panel,'Pilih jenjang berikutnya','h3')
    for (const option of schoolOptions(state)) {
      const affordable = (!option.cost || s.funds>=option.cost+workingReserve)
      const reason = !option.available ? ' · Belum diterima' : !affordable ? ' · Dana kurang' : ''
      action(`${option.label} · ${option.cost ? rupiah(option.cost) : 'Gratis'}${reason}`,option.available && affordable,
        ()=>s.enroll(option.advanced)).id = option.advanced ? 'enroll-advanced' : 'enroll-basic'
    }
    return
  }
  if (s.batch && !story.opening) {
    action(`Buka warung sendiri · ${rupiah(s.businessCost)}`,s.canOpenBusiness,()=>s.openBusiness()).id = 'open-business'
    if (!s.canOpenBusiness) line(panel,
      `Syarat: tahun ke-${openingYear}, reputasi ${trustedAt}, hasil titipan sudah diambil, dan dana ${rupiah(s.businessCost+workingReserve)}.`)
  }
  if (!canSimulate(s)) {
    line(panel,'Percepatan tersedia saat usaha stabil dan kondisi keluarga aman.')
    return
  }
  const label = line(panel,'Prioritas rutinitas','label')
  const select = document.createElement('select')
  const priorities:Record<Priority,string> = {family:'Keluarga',savings:'Tabungan',health:'Kesehatan'}
  for (const [key,name] of Object.entries(priorities)) select.add(new Option(name,key))
  select.value = story.priority
  label.append(select)
  action('Percepat hari rutin',true,()=>{
    story.summary = simulate(s,select.value as Priority)
    return true
  }).id = 'fast-days'
}

const older = [
  {
    question:'“Ma, tugas SMP-ku banyak. Mama ada waktu sebentar?”',
    replies:{together:'Duduk bersama dan dengarkan ceritanya',prepare:texts.replies.prepare,explain:texts.replies.explain},
    answers:{together:'“Lega, Ma. Aku coba lagi.” · Hubungan meningkat ↑',
      prepare:'“Oh… nanti saja, Ma.” · Hubungan menurun ↓',explain:'“Iya, Ma. Aku kerjakan dulu.” · Hubungan tetap'}
  },
  {
    question:'“Ma, teman-teman sudah membahas kuliah. Aku masih bingung.”',
    replies:{together:'Bicarakan rencana dan perasaannya',prepare:texts.replies.prepare,explain:texts.replies.explain},
    answers:{together:'“Aku jadi berani mencoba, Ma.” · Hubungan meningkat ↑',
      prepare:'“Ya sudah, aku pikirkan sendiri.” · Hubungan menurun ↓',explain:'“Istirahat, Ma. Nanti kita bahas.” · Hubungan tetap'}
  },
  {
    question:'“Ma, hari ini aku presentasi di kampus. Doakan, ya?”',
    replies:{together:'Sarapan bersama dan beri semangat',prepare:texts.replies.prepare,explain:texts.replies.explain},
    answers:{together:'“Terima kasih, Ma. Aku siap.” · Hubungan meningkat ↑',
      prepare:'“Iya… aku berangkat dulu.” · Hubungan menurun ↓',explain:'“Jaga kesehatan, Ma.” · Hubungan tetap'}
  }
]

// Use the current calendar day. The summary may already hold the next year.
export function conversation(s:Session):{question:string,replies:typeof texts.replies,answers:typeof texts.answers} {
  const year = s.story ? Math.ceil(s.dayNumber/schoolDays) : 1
  return year<=6 ? texts : older[year<=9 ? 0 : year<=12 ? 1 : 2]
}
