import './story.css'
import { family } from './config/balance.ts'
import { morningLines } from './config/conversations.ts'
import { rupiah, texts } from './config/texts.ts'
import { unpaid } from './household.ts'
import { nextGoal, reputation } from './events.ts'
import { offered } from './core/events.ts'
import { childDialogue, schoolLabel, schoolOptions } from './core/education.ts'
import { costs } from './core/household.ts'
import { failure } from './core/recovery.ts'
import { canSimulate, simulate, type Priority } from './core/routine.ts'
import type { Session } from './core/session.ts'
import { kindness, newsOf } from './core/news.ts'
import { isSpecial, memories, milestone, openingReserve, workingReserve, openingYear, schoolDays, trustedAt } from './core/story.ts'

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
  // The ending says these words itself.
  if (!state.ending) line(panel,`Anak: “${childDialogue(state)}”`,'q')
  line(panel,`Usaha: ${stage(s)}`)
  return panel
}

// How the family is doing: nothing here needs an action.
export function familyNews(s:Session, state:string) {
  const details = document.createElement('details')
  details.id = 'family'
  const title = document.createElement('summary')
  title.textContent = s.story ? 'Keluarga & usaha' : 'Kabar Mama'
  details.append(title)
  line(details,state)
  line(details,reputation(s.events))
  if (s.story) details.append(school(s,s.story))
  return details
}

export function showStory(s:Session, refresh:()=>void, busy:()=>boolean) {
  document.querySelector('#story')?.remove()
  const article = document.querySelector('#summary article')!
  // School news comes first. The complete daily table stays one tap away.
  let details = article.querySelector<HTMLDetailsElement>('#day-details')
  if (s.story && !details) {
    details = document.createElement('details')
    details.id = 'day-details'
    line(details,'Rincian hari ini','summary')
    const list = article.querySelector('dl')!
    list.before(details)
    details.append(list)
  }
  if (details) details.open = false
  const tomorrow = document.querySelector<HTMLElement>('#tomorrow')!
  const next = document.querySelector<HTMLButtonElement>('#continue')!
  const story = s.story
  const failed = !!failure(s.risk)
  const state = story?.education
  tomorrow.hidden = !failed && !!(state?.pending || state?.ending || s.news)
  next.hidden = failed || tomorrow.hidden
  // The answer is the only thing to do, so its buttons get all the room.
  document.querySelector<HTMLElement>('#summary .actions')!.hidden = !!s.news
  if (!story || !state) return

  const panel = school(s,story)
  panel.id = 'story'
  article.querySelector('#heading')!.after(panel)
  const day = s.summary!
  if (story.summary) line(panel,story.summary).id = 'routine-result'
  // A decision or its result comes before the numbers.
  const card = document.createElement('div')
  card.className = 'news'
  if (s.news) {
    const {title,text,yes,no} = s.news
    line(card,title,'h3')
    line(card,text)
    if (s.news.order) line(card,`Perlu ${s.news.order} bahan. Mama punya ${s.stock.ingredients}. Pasar buka pagi-pagi.`)
    const answers = document.createElement('div')
    answers.className = 'answers'
    card.append(answers)
    for (const [id,choice,agree] of [['news-yes',yes,true],['news-no',no,false]] as const) {
      const cost = choice.effect.cost ?? 0
      const button = action(`${choice.label}${cost ? ` · ${rupiah(cost)}` : ''}`,!agree || s.canHelp,()=>s.answerNews(agree)!==null)
      button.id = id
      answers.append(button)
    }
    if (!s.canHelp) line(card,`Uang belum cukup. Modal ${rupiah(workingReserve)} harus tersisa.`).id = 'news-short'
  } else {
    const last = story.answers.at(-1), item = last && newsOf(last.year)
    if (item && last && s.dayNumber===(last.year-1)*schoolDays+4) {
      line(card,(last.yes ? item.yes : item.no).result).id = 'news-result'
      if (s.story?.order==='open') line(card,texts.orderNotice(s.orderSize))
    }
  }
  if (card.childElementCount && !failed) panel.prepend(card)
  if (s.news) return
  const change = day.cash-day.start.cash
  line(panel,`Hari ini: terjual ${day.sold} dari ${day.produced} · Kas ${change<0 ? '−' : '+'}${rupiah(Math.abs(change))}${day.tips ? ` · Tip ${rupiah(day.tips)}` : ''}`).id = 'day-result'
  const news = s.reputationNews!
  if (news.change || news.dear) line(panel,[news.dear ? texts.dear : '',news.change ? texts.reputation(news.change) : ''].filter(Boolean).join(' ')).id = 'reputation-news'
  if (!failed && !state.ending && isSpecial(s.dayNumber+1)) {
    // Plan tomorrow around this, so it must be seen without a scroll.
    const notice = line(panel,texts.bigTomorrow(milestone(s.dayNumber+1).name,family.special.minutes/60))
    notice.id = 'big-day'
    panel.querySelector('h3')!.after(notice)
  }
  // The own warung comes first. Small things bought too early can delay it for years.
  const missing = s.businessCost+openingReserve-s.funds
  const goal = !failed && !state.ending && (s.batch && !story.opening
    ? missing>0 ? `Rencana Mama: warung sendiri · kurang ${rupiah(missing)}.` : ''
    : nextGoal(s.events,s.dayNumber+1,offered(s.events,s.dayNumber+1,true,true),s.stock.cash))
  if (goal) line(panel,goal).id = 'next-goal'
  if (!day.ingredients && !state.ending) line(panel,'Bahan habis. Belanja sore hari supaya besok bisa memasak sejak 03.00.').id = 'tip'
  for (const warning of unpaid(s)) line(panel,warning).className = 'unpaid'
  if (s.dayNumber%schoolDays===0 || state.pending || state.ending) {
    if (state.report) line(panel,state.report)
    line(panel,`Peluang: ${state.opportunity}`)
  }
  if (failed) return
  if (state.ending) {
    // The child speaks first. The numbers of the last day come after.
    const ending = document.createElement('div')
    ending.className = 'ending'
    line(ending,'Lulus kuliah · Awal karier','h3')
    line(ending,`“${state.ending}”`).id = 'career'
    const capital = s.events.items.includes('capital') ? ['Modal dari Mama sudah kupakai. Usahaku buka minggu depan!'] : []
    for (const memory of [...memories(story.moments),...kindness(story.answers),...capital]) line(ending,`“${memory}”`).className = 'memory'
    panel.prepend(ending)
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
    const next = costs(s.dayNumber+1,true)
    line(panel,`Mulai besok: kebutuhan ${rupiah(next.routine)} per hari, sekolah ${rupiah(next.education)} tiap ${schoolDays} hari. Sisakan dana untuk hari sepi.`).id = 'next-costs'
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
      `Syarat: tahun ke-${openingYear}, reputasi ${trustedAt}, hasil titipan sudah diambil, dan dana ${rupiah(s.businessCost+openingReserve)}.`)
  }
  if (!canSimulate(s)) {
    line(panel,isSpecial(s.dayNumber+1) ? 'Mama memutuskan sendiri pada hari penting anak.'
      : s.story?.order==='open' ? 'Mama menyiapkan pesanan besok sendiri.'
      : 'Percepatan tersedia saat usaha stabil dan kondisi keluarga aman.')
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

// Use the current calendar day. The summary may already hold the next year.
export function conversation(s:Session) {
  const year = s.story ? Math.ceil(s.dayNumber/schoolDays) : 1
  const [question,together,warm,dismissed,patient] = s.special ? milestone(s.dayNumber).lines : morningLines(s.dayNumber,year)
  return {
    question:`“${question}”`,
    replies:{...texts.replies,together},
    answers:{
      together:`“${warm}” · Hubungan meningkat ↑`,
      prepare:`“${dismissed}” · Hubungan menurun ↓`,
      explain:`“${patient}” · ${s.special ? 'Hubungan menurun ↓' : 'Hubungan tetap'}`
    }
  }
}
