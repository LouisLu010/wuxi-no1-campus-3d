import { WebGLRenderer, Vector2, Vector3, PerspectiveCamera, Scene, Mesh, BufferGeometry,
  BufferAttribute, DataArrayTexture, TextureLoader, LinearFilter, LinearMipmapLinearFilter,
  RepeatWrapping, DoubleSide, BackSide, SphereGeometry, ShaderMaterial, GLSL3 } from 'three'
import { daylight,evening } from './model/geometry.js'
import { vertex,fragment,skyVertex,skyFragment } from './shaders.js'

const base=import.meta.env.BASE_URL
const TAU=Math.PI*2
function modelData(progress){
  return new Promise((resolve,reject)=>{
    const worker=new Worker(new URL('./model.worker.js',import.meta.url),{type:'module'})
    worker.onmessage=({data})=>{
      if(data.model){resolve(data.model);worker.terminate()}
      else if(data.error){reject(new Error(data.error));worker.terminate()}
      else progress(data.progress)
    }
    worker.onerror=event=>{reject(new Error(event.message||'Model worker failed'));worker.terminate()}
    worker.postMessage('build')
  })
}
const load=async(name)=>{
  const t=await new TextureLoader().loadAsync(base+name)
  t.flipY=false
  return t
}
async function surfaces(){
  const texture=await load('surfaces.webp')
  const img=texture.image
  const canvas=document.createElement('canvas')
  const n=img.width,layers=img.height/n
  canvas.width=n;canvas.height=n
  const ctx=canvas.getContext('2d',{willReadFrequently:true})
  const rgba=new Uint8Array(n*n*4*layers)
  for(let j=0;j<layers;j++){
    ctx.clearRect(0,0,n,n);ctx.drawImage(img,0,n*j,n,n,0,0,n,n)
    const pixels=ctx.getImageData(0,0,n,n).data
    // Mipmap transparent leaf pixels to neutral green instead of black.
    if(j===10||j===11)for(let k=0;k<pixels.length;k+=4)if(pixels[k+3]<3) pixels[k]=pixels[k+1]=pixels[k+2]=155
    rgba.set(pixels,j*n*n*4)
  }
  texture.dispose()
  const t=new DataArrayTexture(rgba,n,n,layers)
  t.generateMipmaps=true;t.minFilter=LinearMipmapLinearFilter
  t.magFilter=LinearFilter;t.wrapS=t.wrapT=RepeatWrapping;t.needsUpdate=true
  return t
}
function batch(data,material){
  const {pos,no,color,uv,light,count,name,lod}=data
  const geometry=new BufferGeometry()
  geometry.setAttribute('position',new BufferAttribute(pos,3))
  geometry.setAttribute('normal',new BufferAttribute(no,3,true))
  geometry.setAttribute('paint',new BufferAttribute(color,4,true))
  geometry.setAttribute('uv',new BufferAttribute(uv,2))
  geometry.setAttribute('lightCoord',new BufferAttribute(light,2))
  const indices=new Uint16Array(count*6)
  for(let i=0;i<count;i++){
    const j=i*4,k=i*6
    indices[k]=j; indices[k+1]=j+1; indices[k+2]=j+2
    indices[k+3]=j;indices[k+4]=j+2;indices[k+5]=j+3
  }
  geometry.setIndex(new BufferAttribute(indices,1))
  geometry.computeBoundingSphere()
  const m=new Mesh(geometry,material)
  m.name=name;m.userData.lod=lod
  m.matrixAutoUpdate=false;m.updateMatrix()
  return m
}
export async function createCampus({canvas,low,progress}){
  const opts={alpha:false,antialias:!low,powerPreference:'high-performance',preserveDrawingBuffer:false,stencil:false}
  const gl=canvas.getContext('webgl2',opts)
  if(!gl||gl.getParameter(gl.MAX_TEXTURE_SIZE)<4096)throw Error('WebGL2 with a 4K texture size is required')
  const renderer=new WebGLRenderer({canvas,context:gl,...opts})
  let shaderError=''
  renderer.debug.onShaderError=(ctx,program,vs,fs)=>{
    shaderError=[ctx.getProgramInfoLog(program),ctx.getShaderInfoLog(vs),ctx.getShaderInfoLog(fs)].join(' ')
    console.error(shaderError)
  }
  const scene=new Scene()
  const camera=new PerspectiveCamera(37,1,.33,2100)
  const [model,surf,light,type]=await Promise.all([modelData(progress),surfaces(),load('light.webp'),load('type.png')])
  const {size,height,chunks}=model
  if(light.image.width!==size||light.image.height!==height)throw new Error('Stale light map. Rebuild with tools/bake.sh')
  light.generateMipmaps=false;light.minFilter=light.magFilter=LinearFilter
  type.anisotropy=8
  surf.anisotropy=low?1:4
  const uniforms={
    atlasSize:{value:new Vector2(size,height)},surf:{value:surf}, lightMap:{value:light}, signMap:{value:type},
    sunDay:{value:new Vector3(...daylight).normalize()},sunLate:{value:new Vector3(...evening).normalize()},
    dusk:{value:0},night:{value:0},timeSec:{value:0},focus:{value:260}
  }
  const material=new ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,glslVersion:GLSL3,uniforms,side:DoubleSide})
  const batches=chunks.map(c=>batch(c,material))
  scene.add(...batches)
  const sky=new Mesh(new SphereGeometry(1,28,16),new ShaderMaterial({
    vertexShader:skyVertex,fragmentShader:skyFragment,glslVersion:GLSL3,uniforms,side:BackSide,depthWrite:false
  }))
  sky.renderOrder=999;sky.frustumCulled=false;scene.add(sky)
  const v=new Vector3()
  let width=0,heightView=0,oldRatio=0
  function resize(quality,moving=false){
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(w===0||h===0)return
    const budget=quality==='lite'?(moving?390000:880000):quality==='high'?3800000:moving?1390000:2490000
    const ratio=Math.min(devicePixelRatio||1,quality==='lite'?1.15:2,Math.sqrt(budget/(w*h)))
    if(width===w&&heightView===h&&oldRatio===ratio)return
    width=w;heightView=h;oldRatio=ratio
    renderer.setPixelRatio(ratio)
    renderer.setSize(w,h,false)
    camera.fov=width/heightView<.82?45:width/heightView<1.21?41:37
    camera.aspect=w/h;camera.updateProjectionMatrix()
  }
  function draw(pose,lighting,quality,time,moving=false) {
    resize(quality,moving)
    const [x,y,z,yaw,pitch,r]=pose
    const d=r*Math.cos(pitch)
    camera.position.set(x+d*Math.sin(yaw),y+r*Math.sin(pitch),z+d*Math.cos(yaw))
    camera.near=Math.min(1.9,Math.max(.105,r*.005))
    camera.lookAt(x,y,z)
    camera.updateProjectionMatrix()
    uniforms.focus.value=r
    uniforms.dusk.value=lighting[0];uniforms.night.value=lighting[1];uniforms.timeSec.value=time
    for(const m of batches)m.visible=!(quality==='lite'&&moving&&m.userData.lod===1)
    renderer.render(scene,camera)
    if(shaderError)throw Error(shaderError)
  }
  function project(point){
    v.set(...point).project(camera)
    if(v.z>1||v.z< -1)return null
    return [(v.x*.5+.5)*width,(.5-v.y*.5)*heightView]
  }
  return {draw,project,stats:()=>({faces:model.faces,draws:renderer.info.render.calls,triangles:renderer.info.render.triangles})}
}
