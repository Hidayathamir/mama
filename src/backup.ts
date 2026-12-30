import type { Session } from './core/session.ts'
import { exportBackup, importBackup } from './core/backup.ts'

export function mountBackup(container:HTMLElement, session:Session, replace:(s:Session)=>Promise<void>) {
  const download = document.createElement('button')
  const upload = document.createElement('button')
  const input = document.createElement('input')
  const status = document.createElement('span')
  status.setAttribute('role','status')
  download.type = upload.type = 'button'
  download.textContent = 'Ekspor cadangan'
  upload.textContent = 'Impor cadangan'
  input.type = 'file'
  input.accept = '.json,application/json'
  input.hidden = true
  container.append(download,upload,input,status)

  download.onclick = () => {
    const link = document.createElement('a')
    link.href = URL.createObjectURL(new Blob([exportBackup(session)],{type:'application/json'}))
    link.download = `mama-${session.story ? 'cerita' : session.batch ? 'kue' : 'warung'}-${Date.now()}.json`
    link.click()
    setTimeout(()=>URL.revokeObjectURL(link.href),60000)
  }
  upload.onclick = () => input.click()
  input.onchange = async () => {
    const file = input.files?.[0]
    input.value = ''
    if (!file || upload.disabled) return
    upload.disabled = download.disabled = true
    status.textContent = ''
    let replacing = false
    try {
      if (file.size>1_000_000) throw new Error('Backup too large')
      const restored = importBackup(await file.text(),session)
      if (!container.checkVisibility()) return
      if (!confirm(`Ganti permainan ini dengan cadangan hari ${restored.snapshot().day}? Semua kemajuan setelah cadangan dibuat akan hilang.`)) return
      replacing = true
      await replace(restored)
    } catch {
      status.textContent = replacing
        ? 'Impor gagal. Simpanan lama tetap ada.'
        : 'Cadangan tidak valid atau jenis usaha berbeda.'
    } finally {
      upload.disabled = download.disabled = false
    }
  }
}
