import { Session } from './session.ts'

export function exportBackup(session:Session) {
  return JSON.stringify(session.snapshot())
}

export function importBackup(text:string, current:Session) {
  const raw = JSON.parse(text)
  // Portable backups start with the current schema. Older local saves
  // migrate on load before their first export.
  if (raw?.version!==current.snapshot().version) throw new Error('Unsupported backup')
  const restored = Session.restore(raw)
  if (!!restored.batch !== !!current.batch) throw new Error('Wrong business')
  return restored
}
