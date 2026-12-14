import { build } from './model/index.js'
self.onmessage=()=>{
  try {
    const model=build(progress=>self.postMessage({progress}))
    const buffers=model.chunks.flatMap(c=>[c.pos,c.no,c.uv,c.color,c.light].map(a=>a.buffer))
    self.postMessage({model},buffers)
    self.close()
  }catch(e){self.postMessage({error:String(e)})}
}
