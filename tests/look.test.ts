import { test } from 'node:test'
import assert from 'node:assert/strict'
import { childHeight, childLook } from '../src/core/look.ts'

const years = Array.from({length:16},(_,n)=>n+1)

test('the child grows every school year but stays shorter than Mama',()=>{
  for (const year of years) {
    if (year>1) assert.ok(childHeight(year)>childHeight(year-1))
    const parts = childLook(year)
    const top = Math.max(...parts.map(([,,y,,,h])=>y+h/2))
    const foot = Math.min(...parts.map(([,,y,,,h])=>y-h/2))
    assert.ok(Math.abs(top-childHeight(year))<.12 && top<2.28,`year ${year}: ${top}`)
    assert.ok(Math.abs(foot)<.02,`year ${year}: ${foot}`)
    for (const [color,x,,z,w,h,d] of parts) {
      assert.match(color,/^#[0-9a-f]{6}$/)
      assert.ok(w>0 && h>0 && d>0)
      // Stay clear of the door and inside the step.
      assert.ok(Math.abs(x)+w/2<.55 && Math.abs(z)+d/2<.45,`year ${year}`)
    }
  }
})

test('clothes change with each school level and only then',()=>{
  const clothes = years.map(year=>childLook(year).map(part=>part[0]).join())
  const changes = years.filter(year=>year>1 && clothes[year-1]!==clothes[year-2])
  assert.deepEqual(changes,[7,10,13])
})
