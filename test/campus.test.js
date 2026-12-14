import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, existsSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { faceBuffer } from '../tools/face-data.mjs'
import { build } from '../src/model/index.js'
import { places, durations, tourStops, entryView } from '../src/places.js'
import { eye, makeFlight, sampleFlight, aboveGround } from '../src/navigation.js'

function pixels(image) {
  const format=image.toString('ascii',12,16)
  if(format==='VP8X')return [image.readUIntLE(24,3)+1,image.readUIntLE(27,3)+1]
  assert.equal(format,'VP8 ')
  return [image.readUInt16LE(26)&16383,image.readUInt16LE(28)&16383]
}

test('ten navigable views, both orientations and a street level entrance',()=>{
  assert.equal(new Set(places.map(p=>p.id)).size,10)
  assert.equal(places[entryView].id,'gate')
  assert.equal(durations.length,tourStops.length)
  for(const n of tourStops)assert.ok(places[n])
  for(const [index,p] of places.entries()){
    for(const prefix of ['','p']){
      const file='public/views/'+prefix+index+'.webp'
      assert.ok(existsSync(file),file)
      const image=readFileSync(file)
      assert.equal(image.subarray(8,12).toString(),'WEBP')
      assert.ok(image.length>15000)
      assert.deepEqual(pixels(image),prefix?[828,1792]:[1920,1080])
    }
    for(const pose of [p.mobile,p.pose]){
      assert.equal(pose.length,6)
      assert.ok(pose.every(Number.isFinite))
      assert.ok(Math.abs(pose[4])<Math.PI/2&&pose[5]>0)
      assert.ok(eye(pose)[1]>=1.34,p.id)
      assert.deepEqual(aboveGround(pose.slice()),pose)
      if(index===entryView)assert.ok(eye(pose)[1]<2.4)
    }
  }
})

test('camera tracks remain above ground and the west gate transit fits the aperture',()=>{
  for(const orientation of ['pose','mobile']){
    for(const [i,p] of places.entries())for(const [j,q] of places.entries()){
      if(i===j)continue
      const through=i===1&&j===2||i===2&&j===1
      const plan=makeFlight(p[orientation],q[orientation],through)
      const arrival=eye(q[orientation])
      let touched=false
      for(let k=0;k<=120;k++){
        const pos=eye(sampleFlight(plan,k/120))
        assert.ok(pos.every(Number.isFinite))
        assert.ok(pos[1]>=1.3399,orientation+' '+i+' -> '+j)
        if(through&&Math.abs(pos[2]-116)<1.88){
          touched=true
          assert.ok(Math.abs(pos[0])<2.96&&pos[1]<4.9)
        }
        if(k===120)assert.ok(Math.hypot(...pos.map((x,a)=>x-arrival[a]))<1e-6)
      }
      if(through)assert.equal(touched,true)
    }
  }
})

test('procedural geometry matches the baked atlas, pane fields and GPU index limits',()=>{
  const m=build(), meta=JSON.parse(readFileSync('public/bake.json','utf8'))
  for(const key of ['size','height','faces'])assert.equal(m[key],meta[key])
  assert.ok(m.height<=4096)
  assert.ok(existsSync('public/reflections.webp')&&existsSync('public/sky.webp'))
  assert.deepEqual(pixels(readFileSync('public/light.webp')),[meta.size,meta.height])
  assert.deepEqual(pixels(readFileSync('public/reflections.webp')),[64*56,Math.ceil(meta.panes/64)*36])
  const digest=createHash('sha256')
  let glass=0
  for(const c of m.chunks){
    assert.ok(c.count*4<=65536)
    assert.equal(c.count*12,c.pos.length)
    assert.ok(c.pos.every(Number.isFinite))
    digest.update(faceBuffer(c))
    for(let f=0;f<c.count;f++)if(c.color[16*f+3]===6)glass++
  }
  assert.equal(meta.hash,digest.digest('hex'),'Geometry changed. Run bash tools/bake.sh 3.')
  assert.equal(meta.panes,glass)
  assert.ok(glass>0&&glass<=65535)
  assert.ok(Math.ceil(glass/64)*36<=4096)
})
