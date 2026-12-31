import test from 'node:test'
import assert from 'node:assert/strict'
import { evenings } from '../src/config/conversations.ts'
import { childDialogue, enroll, finishYear, newEducation, schoolLabel, schoolOptions,
  studyDay, validEducation, type Education } from '../src/core/education.ts'

function checkpoint(start:Education) {
  let s = start
  while (!s.pending && !s.ending) {
    for (let day=0;day<10;day++) s = studyDay(s,true,true,true)
    s = finishYear(s)
  }
  return s
}

test('choices pause progression and every stage has a free route',()=>{
  let s = newEducation(12)
  assert.throws(()=>enroll(s,false))
  for (const year of [6,9,12]) {
    s = checkpoint(s)
    assert.equal(s.year,year)
    assert.ok(validEducation(JSON.parse(JSON.stringify(s))))
    assert.deepEqual(studyDay(finishYear(s),true,true,true),s)
    const [basic,advanced] = schoolOptions(s)
    assert.ok(basic.available && basic.cost===0 && advanced.cost>0)
    if (!advanced.available) assert.throws(()=>enroll(s,true))
    s = enroll(s,false)
    assert.equal(schoolLabel(s),basic.label)
    assert.equal(s.year,year+1)
  }
  s = checkpoint(s)
  assert.ok(validEducation(s) && s.year===16 && s.ending)
  assert.equal(childDialogue(s),s.ending)
  assert.deepEqual(finishYear(s),s)
  assert.deepEqual(schoolOptions(s),[])
})

test('paired seeds: better facilities improve each transition with overlapping outcomes',()=>{
  const gains = [0,0,0], both = [0,0,0], neither = [0,0,0]
  const jobs = new Set<string>()
  let denied = 0
  function success(s:Education) {
    if (!s.ending) return schoolOptions(s)[1].available
    jobs.add(s.ending.split('. ').at(-1)!)
    return /BUMN|kantor/.test(s.ending)
  }
  for (let seed=0;seed<512;seed++) {
    let s = checkpoint(newEducation(seed))
    if (!success(s)) denied++
    for (let i=0;i<3;i++) {
      const basic = checkpoint(enroll(s,false))
      if (success(s)) {
        const advanced = checkpoint(enroll(s,true))
        assert.ok(advanced.result>basic.result)
        if (success(basic)) {
          assert.ok(success(advanced))
          both[i]++
        } else if (success(advanced)) gains[i]++
        else neither[i]++
      } else assert.throws(()=>enroll(s,true))
      s = basic
    }
  }
  assert.ok(denied>0 && denied<512)
  assert.ok([...gains,...both,...neither].every(count=>count>0))
  assert.equal(jobs.size,4)
})

test('effort varies under equal support; daily support and past results carry forward',()=>{
  const first = Object.freeze(newEducation(1))
  const day = studyDay(first,true,true,true)
  assert.deepEqual(studyDay(first,true,true,true),day)
  assert.ok(Array.from({length:32},(_,seed)=>studyDay(newEducation(seed),true,true,true))
    .some(other=>other.motivated!==day.motivated))
  for (const flags of [[false,true,true],[true,false,true],[true,true,false]]) {
    const weaker = studyDay(first,flags[0],flags[1],flags[2])
    assert.ok(weaker.points<day.points)
    assert.ok(finishYear(finishYear(weaker)).result<finishYear(finishYear(day)).result)
  }
})

test('reject malformed saves',()=>{
  for (const bad of [{year:17},{pending:true},{advanced:true},{days:-1},{points:1},
    {ending:'selesai'},{seed:NaN},{opportunity:'100%'},{result:101}])
    assert.equal(validEducation({...newEducation(0),...bad}),false)
})

test('the evening line changes every day and fits the age and the mood',()=>{
  const all = evenings.flatMap(({good,hard,fresh})=>[...good,...hard,fresh])
  assert.equal(new Set(all).size,all.length)
  const seen = new Set<string>()
  for (let year=1;year<=16;year++) for (const motivated of [true,false]) {
    const lines = [0,1,2,3,4].map(days=>childDialogue({...newEducation(3),year,days,motivated}))
    assert.equal(new Set(lines).size,motivated ? 5 : lines.length)
    for (const line of lines) { assert.ok(all.includes(line)); seen.add(line) }
  }
  assert.equal(seen.size,all.length)
})
