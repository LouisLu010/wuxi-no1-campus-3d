import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { build } from '../src/model/index.js'
import { places, durations, tourStops } from '../src/places.js'

test('ten navigable views and fallback images',()=>{
  assert.equal(new Set(places.map(p=>p.id)).size,10)
  assert.equal(durations.length,tourStops.length)
  for(const n of tourStops)assert.ok(places[n])
  for(const [index,p] of places.entries()){
    assert.ok(existsSync('public/views/'+index+'.webp'))
    for(const pose of [p.mobile,p.pose]){
      assert.equal(pose.length,6)
      assert.ok(pose.every(Number.isFinite))
      assert.ok(pose[4]>0&&pose[5]>0)
    }
  }
})
test('procedural geometry matches the baked atlas and GPU index limits',()=>{
  const m=build(), meta=JSON.parse(readFileSync('public/bake.json','utf8'))
  for(const key of ['size','height','faces'])assert.equal(m[key],meta[key])
  assert.ok(m.height<=4096)
  for(const c of m.chunks){
    assert.ok(c.count*4<=65536)
    assert.equal(c.count*12,c.pos.length)
    assert.ok(c.pos.every(Number.isFinite))
  }
})
