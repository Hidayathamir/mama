import { Session } from './session.ts'

export function exportBackup(session:Session) {
  return JSON.stringify(session.snapshot())
}

export function importBackup(text:string, current:Session) {
  const raw = JSON.parse(text)
  if (raw?.version!==6 && raw?.version!==current.snapshot().version) throw new Error('Unsupported backup')
  const restored = Session.restore(raw)
  if (!!restored.story!==!!current.story || (!current.story && !!restored.batch !== !!current.batch))
    throw new Error('Wrong business')
  return restored
}
