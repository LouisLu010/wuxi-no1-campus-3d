import { Builder } from './geometry.js'
import { westGate, academic } from './axis.js'
import { library, classes, northernBlocks } from './blocks.js'
import { redHall, scholarStone } from './heritage.js'
import { athletics, gym } from './sports.js'
import { waterways, outdoors } from './landscape.js'
import { gardens } from './garden.js'
import { city } from './city.js'

export const stages=[
  westGate,academic,library,classes,redHall,scholarStone,northernBlocks,athletics,gym,
  outdoors,waterways,gardens,city
]
export function build(onProgress=()=>{}){
  const b=new Builder()
  for(const [i,stage] of stages.entries()){
    stage(b)
    onProgress((i+1)/stages.length)
  }
  return b.finish()
}
