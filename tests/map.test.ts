import { test } from 'node:test'
import assert from 'node:assert/strict'
import { move, nearby } from '../src/core/map.ts'
import { spawn, speed } from '../src/config/balance.ts'

test('walk between all three entrances at 30 and 60 FPS', () => {
  for (const fps of [30, 60]) {
    let p = spawn
    for (const [x, id] of [[0,'home'],[-8,'market'],[8,'stall'],[0,'home']] as const) {
      const dx = x - p.x
      for (let i = 0; i < Math.round(Math.abs(dx)*fps/speed); i++)
        p = move(p, {x: Math.sign(dx), z: 0}, 1/fps)
      assert.equal(nearby(p)?.id, id)
    }
  }
})

test('diagonal speed is capped and analog movement scales', () => {
  const p = move(spawn, {x:1,z:-1}, .05)
  assert.ok(Math.abs(Math.hypot(p.x,p.z)-speed*.05)<1e-8)
  assert.equal(move(spawn,{x:.5,z:0},.05).x, speed*.025)
  assert.equal(nearby({x:0,z:-4}), undefined)
})

test('buildings and village edges block movement', () => {
  for (const [x,z,limit] of [[1,0,12],[-1,0,-12],[0,-1,-5],[0,1,1]]) {
    let p = spawn
    for(let i=0;i<200;i++) p = move(p,{x,z},.05)
    assert.ok(Math.abs((x ? p.x : p.z)-limit)<.21)
  }
})

test('Mama cannot enter the gaps, and an older position there returns to the road',()=>{
  for (const x of [-4.5,4,11.5]) {
    let p = {x,z:0}
    for (let i=0;i<200;i++) p = move(p,{x:0,z:1},.05)
    assert.ok(p.z>.9 && p.z<=1,`${p.z}`)
  }
  const back = move({x:4,z:3},{x:0,z:-1},.05)
  assert.ok(back.z<=1)
  assert.ok(move(back,{x:1,z:0},.05).x>back.x)
})
