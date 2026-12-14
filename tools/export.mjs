import { mkdirSync, writeFileSync, openSync, closeSync, writeSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { build } from '../src/model/index.js'
import { daylight, evening } from '../src/model/geometry.js'

import { faceBuffer } from './face-data.mjs'

const t = performance.now()
const model=build()
const {size,height,used,faces,chunks}=model
console.log({size,height,used,faces,triangles:faces*2,batches:chunks.length,ms:Math.round(performance.now()-t)})
if (height>size) throw Error('Enlarge the atlas or reduce its density.')
mkdirSync('.tmp',{recursive:true})
const f=openSync('.tmp/faces.bin','w')
writeSync(f,new Uint32Array([size,height,faces]))
writeSync(f,new Float32Array([...daylight,...evening]))
const swatches=new Uint8Array(faces*3)
let faceID=0,panes=0
const digest=createHash('sha256')
for(const chunk of chunks) {
  const data=faceBuffer(chunk)
  for(let f=0;f<chunk.count;f++){
    const k=f*16
    if(chunk.color[k+3]===6)panes++
    swatches.set(chunk.color.subarray(k,k+3),faceID++*3)
  }
  digest.update(data)
  writeSync(f,data)
}
writeSync(f,swatches)
closeSync(f)
writeFileSync('.tmp/bake.json',JSON.stringify({size,height,faces,panes,hash:digest.digest('hex')},null,2)+'\n')
