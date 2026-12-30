import { failure, warning, type Risk } from './core/recovery.ts'
import type { Session } from './core/session.ts'
import { mountBackup } from './backup.ts'

export function backupPanel(session:Session, replace:(s:Session)=>Promise<void>) {
  const panel = document.createElement('div')
  panel.id = 'recovery'
  panel.hidden = true
  document.body.append(panel)
  mountBackup(panel,session,replace)
  return (ended:boolean)=>{
    if (panel.hidden===!(session.manual || ended)) return
    panel.hidden = !(session.manual || ended)
    const parent = ended ? document.querySelector('#summary article')! : document.body
    parent.append(panel)
  }
}

export function showRecovery(risk:Risk, mornings:number[], restore:(day:number)=>Promise<void>, schoolDays=0) {
  const article = document.querySelector('#summary article')!
  article.querySelector('#checkpoints')?.remove()
  const tomorrow = article.querySelector<HTMLElement>('#tomorrow')!
  const reason = failure(risk)
  article.querySelector<HTMLButtonElement>('#continue')!.hidden = !!reason
  if (!reason) {
    if (warning(risk)) tomorrow.textContent += ` · ${warning(risk)}`
    return
  }
  tomorrow.textContent = reason==='health'
    ? 'Permainan berakhir. Kondisi kritis belum pulih.'
    : 'Permainan berakhir. Kebutuhan keluarga tidak terpenuhi dan modal habis.'
  const options = document.createElement('div')
  options.id = 'checkpoints'
  for (const day of [...mornings].reverse()) {
    const button = document.createElement('button')
    const label = schoolDays ? `awal tahun ajaran ke-${(day-1)/schoolDays+1}` : `hari ${day}`
    button.textContent = `Kembali ke ${label}`
    button.onclick = async ()=>{
      if (!confirm(`Kembali ke ${schoolDays ? label : `pagi hari ${day}`}? Progres setelahnya akan hilang.`)) return
      try {
        await restore(day)
      } catch {
        tomorrow.textContent = 'Gagal memulihkan progres. Coba lagi.'
      }
    }
    options.append(button)
  }
  tomorrow.after(options)
}
