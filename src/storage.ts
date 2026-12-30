import { Session } from './core/session.ts'
import { validateSnapshot, type Snapshot } from './core/snapshot.ts'

export class SaveConflict extends Error {}

function openDatabase() {
  return new Promise<IDBDatabase>((resolve,reject)=>{
    const request = indexedDB.open('mama',1)
    request.onupgradeneeded = ()=>request.result.createObjectStore('saves')
    request.onerror = ()=>reject(request.error)
    request.onblocked = ()=>reject(new Error('Storage blocked'))
    request.onsuccess = ()=>{
      const db = request.result
      db.onversionchange = ()=>db.close()
      resolve(db)
    }
  })
}

type RecordData = {revision:number, data:Snapshot}

// Compare and write in one transaction so a stale tab cannot replace newer progress.
function transact(db:IDBDatabase, key:string, expected?:number, data?:Snapshot) {
  return new Promise<RecordData|undefined>((resolve,reject)=>{
    const tx = db.transaction('saves',data?'readwrite':'readonly')
    const store = tx.objectStore('saves')
    const request = store.get(key)
    let record:RecordData|undefined
    let problem:unknown
    tx.oncomplete = ()=>resolve(record)
    tx.onabort = ()=>reject(problem ?? tx.error ?? new Error('Save aborted'))
    request.onsuccess = ()=>{
      try {
        record = request.result
        if (record!==undefined) {
          if (!record || !Number.isSafeInteger(record.revision) || record.revision<1)
            throw new Error('Invalid revision')
          const existing = validateSnapshot(record.data)
          if ((existing.story ? 'story' : existing.batch ? 'cakes' : 'current')!==key) throw new Error('Wrong scenario')
        }
        if (!data) return
        const revision = record?.revision ?? 0
        if (expected!==revision) throw new SaveConflict()
        record = {revision:revision+1,data:validateSnapshot(data)}
        store.put(record,key)
      } catch (error) {
        problem = error
        tx.abort()
      }
    }
  })
}

export async function loadGame(cakeBusiness:boolean,story=false) {
  const key = story ? 'story' : cakeBusiness ? 'cakes' : 'current'
  const db = await openDatabase()
  const record = await transact(db,key)
  let revision = record?.revision ?? 0
  let queue = Promise.resolve()
  const restored = record ? Session.restore(record.data) : null
  function save(session:Session) {
    const data = session.snapshot()
    const write = queue.then(async ()=>{
      if (!!data.story!==story || (!story && !!data.batch!==cakeBusiness)) throw new Error('Wrong scenario')
      const next = await transact(db,key,revision,data)
      revision = next!.revision
    })
    queue = write.catch(()=>{})
    return write
  }
  return {restored,save}
}
