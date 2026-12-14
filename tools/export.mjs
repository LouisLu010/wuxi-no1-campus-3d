import { mkdirSync, writeFileSync, openSync, closeSync, writeSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { build } from '../src/model/index.js'
import { daylight, evening } from '../src/model/geometry.js'

const t = performance.now()
const model=build()
const {size,height,used,faces,chunks}=model
console.log({size,height,used,faces,triangles:faces*2,batches:chunks.length,ms:Math.round(performance.now()-t)})
if (height>size) throw Error('Enlarge the atlas or reduce its density.')
mkdirSync('.tmp',{recursive:true})
const f=openSync('.tmp/faces.bin','w')
writeSync(f,new Uint32Array([size,height,faces]))
writeSync(f,new Float32Array([...daylight,...evening]))
const digest=createHash('sha256')
for(const chunk of chunks) {
  const {pos,no,light,color,count}=chunk
  const data=new Float32Array(count*20)
  for(let i=0;i<count;i++){
    const k=i*20,j=i*12,l=i*8
    data.set(pos.subarray(j,j+12),k)
    for(let a=0;a<3;a++)data[k+12+a]=no[j+a]/127
    data[k+15]=color[i*16+3]
    data[k+16]=light[l]
    data[k+17]=light[l+1]
    const flip=light[l+2]===light[l]&&light[l+3]!==light[l+1]
    data[k+18]=(light[l+4]-light[l])*(flip?-1:1)
    data[k+19]=light[l+5]-light[l+1]
  }
  if(!data.every(Number.isFinite))throw Error('Malformed geometry '+chunk.name)
  digest.update(data)
  writeSync(f,data)
}
closeSync(f)
writeFileSync('.tmp/bake.json',JSON.stringify({size,height,faces,hash:digest.digest('hex')},null,2)+'\n')
