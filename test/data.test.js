import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {archive,fixtures} from '../data/fixtures.js'
import {floorData} from '../blueprint.js'
import {sources} from '../data/sources.js'

const data=name=>JSON.parse(readFileSync(new URL('../data/'+name,import.meta.url)))
test('The city snapshot includes a college. Only K–12 schools are indexed.',()=>{
  const {features}=data('schools.geojson'), directory=data('directory.json')
  assert.equal(features.length,31)
  assert.deepEqual(features.filter(f=>!directory[f.id]).map(f=>f.properties.Type),['COMMUNITY COLLEGE'])
  assert.equal(Object.keys(directory).length,30)
  assert.equal(Object.values(directory).filter(s=>s.reports.length).length,20)
  const reports=Object.values(directory).flatMap(s=>s.reports)
  assert.equal(reports.length,83)
  for(const entry of reports) assert.equal(new URL(entry.url).hostname,'resources.finalsite.net')
  assert.deepEqual(directory[8].reports.map(r=>r.url),[sources.plan,sources.june,sources.oct,sources.jan,sources.archive])
})
test('Each recent room has a footprint and its own distinct ID',()=>{
  assert.equal(archive.length,20)
  for(const f of fixtures) {
    assert.equal(floorData(f.floor).rooms.filter(r=>r[0]===f.room).length,1)
    assert.ok(!archive.find(p=>p.id===f.id))
  }
})
