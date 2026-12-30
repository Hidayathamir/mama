import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Session } from '../src/core/session.ts'
import { recoveryRules } from '../src/core/recovery.ts'
import { exportBackup, importBackup } from '../src/core/backup.ts'

for (const cakes of [false,true]) {
  test(`backup transfers the entire ${cakes ? 'cake' : 'stall'} session without merging`,()=>{
    const source = new Session(3,cakes)
    source.manual = true
    const target = new Session(7,cakes)
    const before = target.snapshot()
    const data = exportBackup(source)
    assert.deepEqual(importBackup(data,target).snapshot(),source.snapshot())
    assert.deepEqual(target.snapshot(),before)
    assert.throws(()=>importBackup(data,new Session(7,!cakes)))
  })
}

test('invalid imports leave the current session intact',()=>{
  const current = new Session()
  const before = current.snapshot()
  for (const text of ['{','null',JSON.stringify({...before,version:before.version+1}),
    JSON.stringify({...before,stock:{...before.stock,cash:-1}})]) {
    assert.throws(()=>importBackup(text,current))
    assert.deepEqual(current.snapshot(),before)
  }
})

test('a failed backup stays failed; an earlier backup replaces the failed run',()=>{
  const session = new Session()
  const earlier = exportBackup(session)
  session.wellness.health = 0
  for (let day=1;day<=recoveryRules.grace+1;day++) {
    session.choose(session.open('home')!,'sleep')
    if (day<=recoveryRules.grace) assert.ok(session.continueDay(day))
  }
  const failed = session.snapshot()
  const restored = importBackup(JSON.stringify(failed),new Session())
  assert.equal(restored.continueDay(failed.day),false)
  assert.deepEqual(restored.snapshot(),failed)
  assert.equal(exportBackup(importBackup(earlier,restored)),earlier)
  assert.throws(()=>importBackup(JSON.stringify({...failed,finished:false}),restored))
  assert.throws(()=>importBackup(JSON.stringify({...failed,checkpoints:[failed]}),restored))
})
