// Local east is -Z. Looking in through the west gate, north is to the left (-X).
// All dimensions are visual estimates in metre-like model units. Nothing is georeferenced.
export const PI = Math.PI, TAU = PI * 2, R = PI / 2
export const { sin, cos, hypot, min, max, abs, floor, sqrt } = Math
export const kinds = {
  s: 0, b: 1, t: 2, p: 3, g: 4, a: 5, w: 6, k: 7, r: 8, h: 9,
  l: 10, f: 11, v: 12, u: 13, e: 14, c: 15, n: 16, d: 17, m: 18, j: 19, o: 20, i: 21,
  // s limestone, b brick, t tile, p paving, g lawn, a asphalt, w glass, k bark,
  // r rock, h hedge, l leaves, f flowering twigs, v placard, u water, e lamp,
  // c skyline façades, n metal, d pigments, m road markings, j weather-exposed granite, o stratified limestone, i distant wooded terrain.
}
export const unit = [3.6,3.2,2.8,4.8,6,5,1,3,2,2,1,1,1,8,1,1,1,3,1,4,2,17]
export const atlasSize = 4096
export const density = 6.85
// Sun azimuth/elevation are matched to the dome samples in tools/sky.mjs.
export const daylight = [.5878,1.1106,.8090], evening = [-.4067,.186,.91355]
export const normalized = (a) => { const h=hypot(...a)||1; return a.map(x=>x/h) }
export function generator(seed) {
  return () => { seed = (Math.imul(seed,1664525) + 1013904223) >>> 0; return seed / 4294967296 }
}
export function tint(col, k) {
  const v=parseInt(col.slice(1),16)
  let c=col[0]
  for (const n of [v>>16,(v>>8)&255,v&255]) c+=min(255,max(0,Math.round(n*k))).toString(16).padStart(2,'0')
  return c
}
export const mix = (lo,hi,t) => lo+(hi-lo)*t
export const sub = (a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
export const cross = (a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
export const dist = (a,b)=>hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])
export function normal(a,b,c) {return normalized(cross(sub(b,a),sub(c,a)))}
export const rot = (x,z,angle) => [x*cos(angle)+z*sin(angle),z*cos(angle)-x*sin(angle)]

class Chunk {
  constructor(name, lod) {
    this.name=name; this.lod=lod
    this.count=0
    this.grow(1024)
  }
  grow(n) {
    for(const [name,Type,d] of [['pos',Float32Array,12],['no',Int8Array,12],['color',Uint8Array,16],['uv',Float32Array,8],['light',Uint16Array,8]]) {
      const a=new Type(n*d)
      if(this[name])a.set(this[name])
      this[name]=a
    }
    this.cap=n
  }
  done() {
    const {name,lod,count}=this, out={name,lod,count}
    for(const [k,d] of [['pos',12],['no',12],['color',16],['uv',8],['light',8]])out[k]=this[k].slice(0,d*count)
    return out
  }
}

// A deterministic shelf allocator. One shared atlas is generated from exactly the
// same faces in Node and in the client. Thin objects sample a single irradiance texel.
class Atlas {
  constructor(){this.rows=new Map(); this.y=0; this.n=0}
  alloc(w,h) {
    const swap=h>w
    if(swap) [w,h]=[h,w]
    const quantum=h<=4?1:h<=16?2:h<=64?4:h<=128?8:h<=256?16:32
    const rounded=Math.ceil(h/quantum)*quantum
    let row=this.rows.get(rounded)
    if(!row||row.x+w>atlasSize) {
      row={x:0,y:this.y}
      this.rows.set(rounded,row)
      this.y+=rounded
    }
    const x=row.x
    row.x+=w
    this.n+=w*h
    return [x,row.y,swap]
  }
}

export class Builder {
  constructor(seed=1911) {
    this.rng=generator(seed)
    this.atlas=new Atlas()
    this.chunks=[]
    this.tr=[0,0,0,1,0]
    this.factor=1
    this.name='campus';this.lod=0
    this.cur=null;this.faces=0
    this.palette=new Map()
    this.occ=[]
  }
  rnd(a=0,b=1){return mix(a,b,this.rng())}
  pick(list){return list[floor(this.rng()*list.length)]}
  flush(){
    if(this.cur?.count) this.chunks.push(this.cur.done())
    this.cur=null
  }
  section(name,lod=0,factor=1) {
    this.flush()
    this.name=name;this.lod=lod;this.factor=factor
  }
  world(x,y,z) {
    const [tx,ty,tz,c,s]=this.tr
    return [tx+c*x+s*z,ty+y,tz+c*z-s*x]
  }
  vector(x,y,z){
    const [,,,c,s]=this.tr
    return [c*x+s*z,y,c*z-s*x]
  }
  at(x,z,angle,fn,y=0) {
    const old=this.tr
    const [tx,ty,tz]=this.world(x,y,z)
    const c=cos(angle),s=sin(angle)
    this.tr=[tx,ty,tz,c*old[3]-s*old[4],s*old[3]+c*old[4]]
    fn()
    this.tr=old
  }
  // Light-map coordinates are stored at texel centres. A negative quality marks
  // intentionally unlit/context geometry. A zero quality uses one texel per face.
  q(a,b,c,d,col,quality=0,uv=null,norm=null) {
    if(!this.cur||this.cur.count>=14990) {
      this.flush()
      this.cur=new Chunk(this.name,this.lod)
    }
    const buf=this.cur
    if(buf.count===buf.cap)buf.grow(buf.cap*2)
    const f=buf.count++
    this.faces++
    let mat=this.palette.get(col)
    if(!mat) {
      const cc=parseInt(col.slice(1),16),k=kinds[col[0]]
      if(k==null||col.length!==7||!Number.isInteger(cc))throw new Error('Unknown material '+col)
      mat=[cc>>16,cc>>8&255,cc&255,k]; this.palette.set(col,mat)
    }
    const kind=mat[3]
    const wide=dist(a,b), high=dist(a,d)
    let x=0,y=0,w=0,h=0,swap=false
    if(quality>=0 && this.factor>=0) {
      if(quality>0 && min(wide,high)>.28) {
        const t=density*quality*this.factor
        w=min(1800,max(1,Math.ceil(wide*t)))
        h=min(1800,max(1,Math.ceil(high*t)))
      }
      ;[x,y,swap]=this.atlas.alloc(w+1,h+1)
      x++;y++
    }
    const n=norm||normal(a,b,c)
    const same=typeof n[0]==='number'
    const N=same?this.vector(...n):null
    const s=unit[kind]
    const pts=[a,b,c,d]
    for(let i=0;i<4;i++) {
      const id=f*4+i,u=i===1||i===2?1:0,v=i>1?1:0
      buf.pos.set(this.world(...pts[i]),id*3)
      const vn=N||this.vector(...n[i])
      for(let j=0;j<3;j++)buf.no[id*3+j]=Math.round(127*vn[j])
      buf.color.set(mat,id*4)
      buf.uv[id*2]=uv?uv[2*i]:u*wide/s
      buf.uv[id*2+1]=uv?uv[2*i+1]:v*high/s
      buf.light[id*2]=x+(swap?v*h:u*w)
      buf.light[id*2+1]=y+(swap?u*w:v*h)
    }
  }
  // Top-facing horizontal rectangle.
  tile(x,y,z,w,d,col,quality=1,uv) {
    const l=x-w/2,r=x+w/2,b=z-d/2,f=z+d/2
    this.q([l,y,f],[r,y,f],[r,y,b],[l,y,b],col,quality,uv)
  }
  face(x,y,z,w,h,col,quality=1,uv) {
    const l=x-w/2,r=x+w/2
    this.q([l,y,z],[r,y,z],[r,y+h,z],[l,y+h,z],col,quality,uv)
  }
  // All box elevations are measured at the bottom edge. Hidden bottoms can be omitted.
  box(x,y,z,w,h,d,col,quality=0,bottom=false) {
    const l=x-w/2,r=x+w/2,b=z-d/2,f=z+d/2,t=y+h
    const A=[l,y,f],B=[r,y,f],C=[r,t,f],D=[l,t,f],E=[l,y,b],F=[r,y,b],G=[r,t,b],H=[l,t,b]
    this.q(A,B,C,D,col,quality)
    this.q(F,E,H,G,col,quality)
    this.q(E,A,D,H,col,quality)
    this.q(B,F,G,C,col,quality)
    this.q(D,C,G,H,col,quality)
    if(bottom)this.q(E,F,B,A,col,quality)
  }
  // Wood, metal and stone shafts, including beams with arbitrary inclination.
  pole(a,b,r,col,sides=6,r2=r,cap=false) {
    const v=normalized(sub(b,a)), u=normalized(cross(v,abs(v[1])>.94?[0,0,1]:[0,1,0])),w=cross(v,u)
    const off=(p,dx,k)=>[p[0]+k*dx[0],p[1]+k*dx[1],p[2]+k*dx[2]]
    const dir=i=>u.map((q,j)=>q*cos(TAU*i/sides)+w[j]*sin(TAU*i/sides))
    for(let i=0;i<sides;i++){
      const n=dir(i),m=dir(i+1)
      const p=off(a,n,r),q=off(a,m,r),s=off(b,n,r2),t=off(b,m,r2)
      this.q(p,q,t,s,col,0,null,[n,m,m,n])
      if(cap)this.q(s,t,b,b,col)
    }
  }
  cyl(x,y,z,r,h,col,sides=16,r2=r,q=0,cap=true) {
    const p=i=>[sin((i-.5)*TAU/sides),cos((i-.5)*TAU/sides)]
    for(let i=0;i<sides;i++){
      const [a,b]=p(i),[c,d]=p(i+1)
      const A=[x+r*a,y,z+r*b],B=[x+r*c,y,z+r*d],C=[x+r2*c,y+h,z+r2*d],D=[x+r2*a,y+h,z+r2*b]
      this.q(A,B,C,D,col,q)
      if(cap&&r2>.01)this.q(D,C,[x,y+h,z],[x,y+h,z],col,0)
    }
  }
  ring(x,y,z,r0,r1,col,n=48,start=0,end=TAU,quality=0) {
    for(let i=0;i<n;i++) {
      const a=mix(start,end,i/n),b=mix(start,end,(i+1)/n)
      const p=(ang,r)=>[x+sin(ang)*r,y,z+cos(ang)*r]
      this.q(p(a,r1),p(b,r1),p(b,r0),p(a,r0),col,quality,
        [r1*a/3,0,r1*b/3,0,r1*b/3,(r1-r0)/3,r1*a/3,(r1-r0)/3])
    }
  }
  path(x,z,x2,z2,y,w,col,q=0) {
    const dx=x2-x,dz=z2-z,d=hypot(dx,dz)||1
    const u=dz/d*w*.5,v=-dx/d*w*.5
    this.q([x-u,y,z-v],[x2-u,y,z2-v],[x2+u,y,z2+v],[x+u,y,z+v],col,q)
  }
  finish(){
    this.flush()
    return {chunks:this.chunks,occluders:new Float32Array(this.occ),faces:this.faces,
      height:this.atlas.y,used:this.atlas.n,size:atlasSize}
  }
}
