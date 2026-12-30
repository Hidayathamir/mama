import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Session } from '../src/core/session.ts'
import { exportBackup, importBackup } from '../src/core/backup.ts'

for (const cakes of [false,true]) {
  test(`offline ${cakes ? 'cakes' : 'stall'}: recover a morning and replay without duplicate settlements`, () => {
    const session = new Session(3,cakes)
    function advance(game:Session, day:number) {
      assert.equal(game.choose(game.open('home')!,'sleep'),'done')
      assert.equal(game.continueDay(day),true)
    }
    advance(session,1)
    const morning = exportBackup(session)
    advance(session,2)
    const reopened = Session.restore(session.snapshot())
    assert.throws(() => importBackup(morning.slice(0,-1),reopened))
    assert.deepEqual(reopened.snapshot(),session.snapshot())
    const recovered = importBackup(morning,reopened)
    assert.equal(exportBackup(recovered),morning)
    advance(recovered,2)
    assert.deepEqual(recovered.snapshot(),session.snapshot())
  })
}
