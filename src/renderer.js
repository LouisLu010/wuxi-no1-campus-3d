import { WebGLRenderer, WebGLRenderTarget, Vector2, Vector3, PerspectiveCamera, Scene, Mesh, BufferGeometry,
  BufferAttribute, DataArrayTexture, TextureLoader, LinearFilter, LinearMipmapLinearFilter,
  RepeatWrapping, DoubleSide, BackSide, SphereGeometry, ShaderMaterial, GLSL3 } from 'three'
import { daylight,evening } from './model/geometry.js'
import { vertex,fragment,skyVertex,skyFragment } from './shaders.js'

import { media } from './media.js'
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
  const t=await new TextureLoader().loadAsync(media(name))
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
function batch(data,material,probe){
  const {pos,no,color,uv,light,count,name,lod}=data
  const geometry=new BufferGeometry()
  geometry.setAttribute('position',new BufferAttribute(pos,3))
  geometry.setAttribute('normal',new BufferAttribute(no,3,true))
  // The baker visits glass faces in this same stable traversal order.
  const fields=new Uint16Array(count*4)
  for(let f=0;f<count;f++)if(color[f*16+3]===6)fields.fill(probe.next++,f*4,f*4+4)
  geometry.setAttribute('field',new BufferAttribute(fields,1))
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
  const [model,surf,light,type,skyMap,reflections]=await Promise.all([
    modelData(progress),surfaces(),load('light.webp'),load('type.png'),load('sky.webp'),load('reflections.webp')
  ])
  const {size,height,chunks}=model
  if(light.image.width!==size||light.image.height!==height)throw new Error('Stale light map. Rebuild with tools/bake.sh')
  light.generateMipmaps=false;light.minFilter=light.magFilter=LinearFilter
  reflections.generateMipmaps=false
  reflections.magFilter=reflections.minFilter=LinearFilter
  skyMap.wrapS=RepeatWrapping
  type.anisotropy=8
  surf.anisotropy=low?1:4
  const uniforms={
    dome:{value:skyMap},fieldMap:{value:reflections},fieldSize:{value:new Vector2(reflections.image.width,reflections.image.height)},
    mirror:{value:null},mirrorY:{value:-100},waterPlane:{value:-100},screenSize:{value:new Vector2()},
    atlasSize:{value:new Vector2(size,height)},surf:{value:surf}, lightMap:{value:light}, signMap:{value:type},
    sunDay:{value:new Vector3(...daylight).normalize()},sunLate:{value:new Vector3(...evening).normalize()},
    dusk:{value:0},night:{value:0},timeSec:{value:0},focus:{value:260}
  }
  const material=new ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,glslVersion:GLSL3,uniforms,side:DoubleSide})
  const probe={next:0}
  const batches=chunks.map(c=>batch(c,material,probe))
  if(Math.ceil(probe.next/64)*36!==reflections.image.height)throw Error('Stale reflection fields')
  scene.add(...batches)
  const sky=new Mesh(new SphereGeometry(1,28,16),new ShaderMaterial({
    vertexShader:skyVertex,fragmentShader:skyFragment,glslVersion:GLSL3,uniforms,side:BackSide,depthWrite:false
  }))
  sky.renderOrder=999;sky.frustumCulled=false;scene.add(sky)
  const v=new Vector3()
  let width=0,heightView=0,oldRatio=0,baseFov=37,reflectionTarget
  function resize(quality,moving=false){
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(w===0||h===0)return
    const budget=quality==='lite'?(moving?319000:1500000):quality==='high'?3800000:moving?1390000:2490000
    const ratio=Math.min(Math.max(devicePixelRatio||1,!moving&&quality==='auto'?1.24:1),quality==='lite'?(moving?1.15:1.88):2,Math.sqrt(budget/(w*h)))
    if(width===w&&heightView===h&&oldRatio===ratio)return
    width=w;heightView=h;oldRatio=ratio
    renderer.setPixelRatio(ratio)
    renderer.setSize(w,h,false)
    uniforms.screenSize.value.set(canvas.width,canvas.height)
    // A wider vertical field on narrow phones preserves façade proportions.
    const aspect=w/h
    baseFov=aspect<.82?Math.min(61,Math.max(45,2*Math.atan(.238/aspect)*180/Math.PI)):aspect<1.21?41:37
    camera.aspect=w/h;camera.updateProjectionMatrix()
  }
  function draw(pose,lighting,quality,time,moving=false) {
    resize(quality,moving)
    const [x,y,z,yaw,pitch,r]=pose
    // At the gate a phone stands on the pedestrian path, not in the canal.
    // Zoom the lens continuously instead of stepping the preset at the end.
    const shift=Math.min(1,Math.hypot(x,z-116)/22)
    const gateLens=Math.min(73,Math.max(baseFov,2*Math.atan(.342/camera.aspect)*180/Math.PI))
    camera.fov=baseFov+(gateLens-baseFov)*(1-shift*shift*(3-2*shift))
    const d=r*Math.cos(pitch)
    camera.position.set(x+d*Math.sin(yaw),y+r*Math.sin(pitch),z+d*Math.cos(yaw))
    camera.near=Math.min(1.9,Math.max(.105,r*.005))
    camera.lookAt(x,y,z)
    camera.updateProjectionMatrix()
    uniforms.focus.value=r
    uniforms.dusk.value=lighting[0];uniforms.night.value=lighting[1];uniforms.timeSec.value=time
    for(const m of batches)m.visible=!(quality==='lite'&&moving&&m.userData.lod===1)
    // Reflect only a nearby visible water plane. Draw the actual geometry
    // across that plane, clipping away the underwater half in the shader.
    const pond=camera.position.distanceToSquared(new Vector3(87.6,.49,77))<2700
    const canal=pose[2]>136&&camera.position.y>2&&camera.position.y<115
    const surface=pond?.492:canal?-1.37:-100
    uniforms.waterPlane.value=-100
    if(surface>-90&&camera.position.y>surface+.14){
      const scale=Math.min(.7,Math.sqrt((moving?93000:low?153000:509000)/(canvas.width*canvas.height)))
      const rw=Math.ceil(canvas.width*scale),rh=Math.ceil(canvas.height*scale)
      if(!reflectionTarget)reflectionTarget=new WebGLRenderTarget(rw,rh)
      else reflectionTarget.setSize(rw,rh)
      uniforms.mirrorY.value=surface;uniforms.mirror.value=null
      renderer.setRenderTarget(reflectionTarget)
      renderer.render(scene,camera)
      renderer.setRenderTarget(null)
      uniforms.mirrorY.value=-100;uniforms.waterPlane.value=surface
      uniforms.mirror.value=reflectionTarget.texture
    }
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
