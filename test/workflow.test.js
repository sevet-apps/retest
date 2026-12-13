import test from 'node:test'
import assert from 'node:assert/strict'
import {fixtures,room9,candidates,archive} from '../data/fixtures.js'
import {compare,loadTasks,updateTask,exportRecord} from '../workflow.js'

const store = () => ({ getItem(){return this.value}, setItem(_,s){this.value=s} })
test('Room 9 is not an alias for the 2016 point',()=>{
  assert.equal(archive.find(f=>f.room===9).id,'CDF-P-18')
  assert.equal(room9.id,'LFES-028-CDF')
  assert.deepEqual(room9.tests.map(t=>[t.date,t.sample,t.page,t.ppb]),[
    ['2024-06-05','371665',1,'4'],['2024-10-09','389596',3,'23'],['2025-01-16','WA-11001-2790-006DW',2,'<1']
  ])
  assert.equal(room9.page,4)
  assert.equal(compare(room9.id,'WA-11001-2790-005DW').owner.room,16)
})
test('Each follow-up requires the right sample and a separate confirmation',()=>{
  const storage=store()
  for (const f of fixtures.filter(f=>f.needsTask)){
    const run=(action,id)=>updateTask(storage,f.id,action,id)
    run('create')
    const get=()=>loadTasks(storage).find(t=>t.fixture===f.id)
    assert.equal(get().room,f.name)
    for (const s of candidates.filter(row=>row.fixture!==f.id)) assert.throws(()=>run('attach',s.sample),/rejected/)
    assert.equal(get().sample,undefined)
    assert.throws(()=>run('attach',f.tests[1].sample))
    const sample=f.tests[2].sample
    assert.throws(()=>run('confirm',sample))
    run('attach',sample)
    assert.throws(()=>exportRecord(get()))
    run('detach')
    assert.throws(()=>run('confirm',sample))
    run('attach',sample)
    run('confirm',sample)
    assert.throws(()=>run('detach'))
    const csv=exportRecord(get())
    assert.ok(csv.includes('"<1"') && csv.includes('Returned to service') && csv.includes(sample))
    assert.equal(csv.trim().split('\r\n').length,4)
    assert.throws(()=>exportRecord({...get(),sample:'unknown'}))
  }
  assert.equal(loadTasks(storage).length,4)
  updateTask(storage,room9.id,'reset')
  assert.equal(loadTasks(storage).length,3)
})
