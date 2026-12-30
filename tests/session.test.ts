import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Session } from '../src/core/session.ts'
import { clock, spawn } from '../src/config/balance.ts'

test('T04: menu freezes movement and time; inspect costs time once', () => {
  const s = new Session()
  const menu = s.open('home')!
  s.tick(8000,{x:1,z:0})
  assert.deepEqual(s.position,spawn)
  assert.equal(s.minute,180)
  assert.equal(s.choose(menu,'inspect'),'done')
  assert.equal(s.choose(menu,'inspect'),'invalid')
  assert.equal(s.minute,185)
  assert.equal(s.choose(s.open('home')!,'cancel'),'cancelled')
  s.tick(700,spawn)
  assert.equal(s.minute,186)
})

test('T05: fast and normal time agree across fractional frames', () => {
  const a = new Session(), b = new Session()
  a.tick(350,spawn)
  a.toggleSpeed()
  for (let i=0;i<100;i++) a.tick(17,spawn)
  b.tick(7150,spawn)
  assert.equal(a.minute,190)
  assert.equal(a.minute,b.minute)
  a.toggleSpeed()
  a.tick(550,spawn)
  assert.equal(a.minute,191)
  a.toggleSpeed()
  a.open('home')
  assert.equal(a.rate,1)
})

test('T10: reject wrong site, foreign session, stale menu and changed distance', () => {
  const a = new Session(), b = new Session()
  assert.equal(a.open('market'),undefined)
  const old = a.open('home')!
  a.choose(old,'cancel')
  const current = a.open('home')!
  assert.equal(a.choose(old,'inspect'),'invalid')
  assert.equal(a.choose(b.open('home')!,'inspect'),'invalid')
  a.position = {x:4,z:0}
  assert.equal(a.choose(current,'inspect'),'invalid')
  assert.equal(a.minute,180)
  assert.equal(a.menu,current)
})

test('T13: interruptions cannot clear another pause or trigger actions', () => {
  const s = new Session()
  const menu = s.open('home')!
  s.interrupt('hidden',true)
  s.interrupt('portrait',true)
  s.interrupt('hidden',false)
  assert.equal(s.choose(menu,'inspect'),'invalid')
  s.interrupt('portrait',false)
  s.tick(7000,spawn)
  assert.equal(s.minute,180)
  s.choose(menu,'cancel')
  s.togglePause()
  s.interrupt('blur',true)
  s.interrupt('blur',false)
  s.tick(7000,spawn)
  assert.equal(s.minute,180)
  s.togglePause()
  s.tick(700,spawn)
  assert.equal(s.minute,181)
})

test('test clock stops before midnight without a partial charge', () => {
  const s = new Session()
  s.tick((clock.lastMinute-181)*clock.msPerMinute,spawn)
  const menu = s.open('home')!
  assert.equal(s.choose(menu,'inspect'),'limit')
  assert.equal(s.minute,1438)
  s.choose(menu,'cancel')
  s.tick(5000,spawn)
  assert.equal(s.minute,1439)
})
