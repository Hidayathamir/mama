import { test } from 'node:test'
import assert from 'node:assert/strict'
import { clock, hours, sales, spawn } from '../src/config/balance.ts'
import { daylight } from '../src/core/daylight.ts'
import { mostVisitors, visitors } from '../src/core/visitors.ts'
import { Session, type Choice } from '../src/core/session.ts'
import { furniture, scenery } from '../src/scenery.ts'

test('the light follows the clock smoothly and never gets too dark to play',()=>{
  assert.deepEqual(daylight(720),{sun:[1,1,1],shade:[.43,.34,.3],lamps:0})
  assert.equal(daylight(clock.startMinute).lamps,1)
  assert.equal(daylight(clock.lastMinute).lamps,1)
  for (let minute=0;minute<1440;minute++) {
    const a = daylight(minute), b = daylight(minute+1)
    const values = (light:typeof a)=>[...light.sun,...light.shade,light.lamps]
    values(a).forEach((value,i)=>{
      assert.ok(value>=0 && value<=1,`minute ${minute}`)
      assert.ok(Math.abs(value-values(b)[i])<.02,`jump at ${minute}`)
    })
    assert.ok(Math.max(...a.sun)>=.8)
  }
})

test('decoration keeps the road free, so nothing solid looks walkable',()=>{
  let count = 0
  const shape = ((_color:string,x:number,y:number,z:number,w:number,h:number,d:number)=>{
    count++
    assert.ok([x,y,z,w,h,d].every(Number.isFinite) && w>0 && h>0 && d>0)
    const onRoad = Math.abs(x)-w/2<12.4 && z+d/2>-2 && z-d/2<1
    if (onRoad) assert.ok(y+h/2<.1 || y-h/2>2.4,`${x},${y},${z}`)
    return {rotation:{x:0,set() {}}}
  }) as any
  scenery(shape)
  assert.ok(count>100)
  // Bought things stand beside the road too.
  for (const draw of Object.values(furniture(shape))) {
    const before = count
    draw()
    assert.ok(count>before+4)
  }
})

test('customers stand at the stall only while there is something to sell',()=>{
  const at = {market:-8,home:0,stall:8}
  for (const cakes of [true,false]) {
    const s = new Session(3,cakes,true)
    s.stock.ingredients = 6
    const act = (site:keyof typeof at,action:Choice)=>{
      s.position = {x:at[site],z:0}
      assert.equal(s.choose(s.open(site)!,action),'done')
    }
    assert.equal(visitors(s),0)
    act('home',{task:'cook',quantity:6})
    assert.equal(visitors(s),0)
    act('stall',cakes ? 'deliver' : 'open')
    assert.ok(visitors(s)>=1 && visitors(s)<=mostVisitors)
    const minute = s.minute
    s.minute = sales.peakStart
    assert.equal(visitors(s),mostVisitors)
    s.minute = hours.close
    assert.equal(visitors(s),0)
    s.minute = minute
    s.position = spawn
    // Nenek sells alone. Mama's own stall waits for her.
    assert.equal(visitors(s)>0,cakes)
    act('stall',cakes ? 'collect' : 'close')
    assert.equal(visitors(s),0)
  }
})
