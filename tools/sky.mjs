// Convert the open radiance files to a pair of aligned upper-hemisphere LUTs.
// This is an offline step. Neither the public website nor npm build fetch textures.
// Public-domain sources and download paths: see README.
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js'
import { FloatType } from 'three'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { spawnSync } from 'node:child_process'

const W=4096,H=W/4
const loader=new HDRLoader().setDataType(FloatType)
const buffer=new Uint8Array(W*H*6)
for (const [i,id,md5,azimuth,exposure,white] of [
  [0,'kloofendal_48d_partly_cloudy_puresky','816340c969d2e60d659051d13ac3c4dc',36,1.18,[.96,1.02,1.06]],
  [1,'kloppenheim_06_puresky','63e9826c43b973f8b6ecb07cb6a89227',-24,.72,[1.21,.88,.74]]
]) {
  const source=readFileSync('.tmp/'+id+'_4k.hdr')
  if(createHash('md5').update(source).digest('hex')!==md5)throw Error('Unexpected file: '+id)
  const {width,height,data}=loader.parse(source.buffer)
  if(width!==W||height!==2*H)throw Error('Expected a 4K equirectangular panorama')
  let peak=0,peakX=0
  for(let t=0;t<W*H;t++)if(data[t*4+1]>peak){peakX=t%W;peak=data[t*4+1]}
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){
    const u=(peakX+Math.round(W*azimuth/360)+W-x)%W
    for(let j=0;j<3;j++){
      const v=data[(y*W+u)*4+j]*exposure*white[j]
      // Compress highlights, leaving the direct light for the shader.
      const l=(v*(2.51*v+.03))/(v*(2.43*v+.59)+.14)
      buffer[((y+i*H)*W+x)*3+j]=Math.min(255,Math.round(255*Math.pow(l,.48)))
    }
  }
}
const result=spawnSync('ffmpeg',['-y','-loglevel','error','-f','rawvideo','-s',W+'x'+2*H,
  '-pix_fmt','rgb24','-i','pipe:0','-frames:v','1','-q:v','89','-compression_level','5','public/sky.webp'],{input:buffer})
if(result.status!==0)throw Error(result.stderr?.toString()||'ffmpeg not found')
