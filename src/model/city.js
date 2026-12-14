import { PI, R, TAU, sin, cos, min, max, abs, normalized } from './geometry.js'
import { tree } from './garden.js'
import { hip, turretRoof } from './details.js'

// A deliberately soft, unlabelled setting. Nearby buildings, water and hills help
// the eye read scale but are not a reconstruction of the surrounding city.
function tower(b,x,z,w,d,h,col,modern=false) {
  const top='sa99f8b'
  b.at(x,z,0,()=>{
    for(let i=0;i<4;i++) b.at(0,0,i*R,()=>{
      const width=i%2?d:w,depth=(i%2?w:d)/2
      const nx=Math.round(width/3.6),ny=Math.round(h/3.92)
      b.face(0,-.27,depth,width,h+.27,col,-1,[0,0,nx,0,nx,ny,0,ny])
      if(modern&&width>13) {
        b.face(-width*.36,0,depth+.03,1.4,h,'sbbb5ac',-1)
        b.face(width*.36,0,depth+.03,1.4,h,'sbbb5ac',-1)
      }
    })
    b.tile(0,h,0,w,d,top,-1)
    if(h>33){
      b.box(0,h-.12,0,w+.74,.66,d+.73,'sdfd8c9')
      b.box(w*.12,h+.51,d*.1,w*.51,h*.08,d*.54,'sbdb9ad')
      if(h>82) {
        b.box(-w*.21,h,0,w*.168,h*.044,d*.27,'s908e83')
        b.box(-w*.21,h,0,.22,h*.067,.26,'n716f65')
      }
      for(const t of [-1,1])for(const side of [-1,1]){
        b.box(side*w*.431,h*.085,t*d*.5,w*.071,h*.921,1.94,'safa99b')
        b.box(side*w*.308,.03,t*d*.497,w*.035,h*.973,.88,'s8d867d')
        b.box(side*(w*.5+.09),h*.052,t*d*.362,1.59,h*.95,d*.088,'s999990')
      }
      for(let y=11.8;y<h-1;y+=15.71)b.box(0,y,0,w+.49,.38,d+.46,'s9e9c96')
      b.box(0,h-.994,0,w+.88,.82,d+.93,'s9e9b94')
    }else if(!modern){
      const Y=h+min(w,d)*.24
      const mat=b.pick(['tac4938','t9c5b49','t995b42','tbe724f'])
      b.q([-w*.5,h,d*.5],[w*.5,h,d*.5],[w*.5,Y,0],[-w*.5,Y,0],mat)
      b.q([w*.5,h,-d*.5],[-w*.5,h,-d*.5],[-w*.5,Y,0],[w*.5,Y,0],mat)
      for(const s of [-1,1])b.q([s*w*.5,h,s*d*.5],[s*w*.5,h,-s*d*.5],[s*w*.5,Y,0],[s*w*.5,Y,0],top)
    }
  })
}
function hill(b,x,z,w,d,h,tone){
  // Continuous normals, multiple overlapping ridges and a canopy-scale
  // silhouette. In particular no flat-shaded topographic triangles at sunset.
  const ridge=(u,v)=>h*max(0,1-u*u-v*v)**1.72*
    (1+.038*sin(20*u+2*v)+.057*cos(13*v+7*u)+.021*sin(35*u+9*v)*cos(29*v-12*u)
      +.009*cos(53*u+27*v)*sin(41*v+11*u)+.006*sin(125*u+72*v)*cos(89*v))-.29
  const n=38,step=.003,cols=n*2+1
  const xyz=[],normals=[]
  for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){
    const u=i/n,v=j/n
    xyz.push([x+u*w,ridge(u,v),z+v*d])
    normals.push(normalized([(ridge(u-step,v)-ridge(u+step,v))/(2*step*w),1,
      (ridge(u,v-step)-ridge(u,v+step))/(2*step*d)]))
  }
  for(let i=-n;i<n;i++)for(let j=-n;j<n;j++){
    if(i*i+j*j>(n+1)**2)continue
    const a=(i+n)*cols+(j+n)
    const idx=[a+1,a+1+cols,a+cols,a]
    b.q(...idx.map(t=>xyz[t]),tone,-1,null,idx.map(t=>normals[t]))
  }
  // Imperfect serration along the wooded ridge, projected on shallow
  // cross-cards. No large horizontal forest wall at the skyline.
  for(let i=0;i<536;i++){
    const u=b.rnd(-.93,.93),v=b.rnd(-.41,.25),r=b.rnd(2.14,5.6)
    const t=b.rnd(0,PI)
    b.at(x+u*w,z+v*d,t,()=>{
      for(const a of [0,R])b.at(0,0,a,()=>b.face(0,ridge(u,v)-r*.54,0,r*2.42,r*1.72,'l4a6152',-1,[0,0,1,0,1,1,0,1]))
    })
  }
}
export function city(b){
  b.section('city',2,-1)
  const palette=['c9c9078','cbbb3a9','ca29789','cb09a8a','c8a9497','cd6c3a4','c908b7e']
  for(let j=0;j<7;j++)for(let i=-9;i<=9;i++){
    if(b.rnd()<.19)continue
    const x=i*42.61+b.rnd(-4,6),z=-221-j*42+b.rnd(-4,6)
    const high=j>1 && (abs(i)>2||j>3)
    tower(b,x,z,b.rnd(17,32),b.rnd(16,28),high?b.rnd(51,103):b.rnd(15,33),b.pick(palette),high)
  }
  for(const s of [-1,1])for(let j=0;j<5;j++)for(let i=-5;i<=4;i++){
    const x=s*(189+j*43.81)+b.rnd(-4,5),z=i*35.74+b.rnd(-1,4)
    const high=j>1 && b.rnd()>.25
    if(s>0&&i<1&&j<2)continue
    tower(b,x,z,b.rnd(21,33),b.rnd(16,26),high?b.rnd(36,92):b.rnd(14,25),b.pick(palette),high)
  }
  b.section('distant-trees',2,-1)
  for(let j=0;j<47;j++) {
    tree(b,-330+j*14.29,242.42,b.rnd(9,18),b.rnd(5,9),null,0)
    tree(b,-330+j*14.29,-196.59,b.rnd(10,18),b.rnd(6,11),null,0)
    for(const s of [-1,1])tree(b,s*(166+b.rnd(0,15)),j*8-232,b.rnd(9,18),b.rnd(4,7),null,0)
  }
  for(let j=0;j<205;j++)tree(b,b.rnd(-165,184),b.rnd(239,339),b.rnd(9,24),b.rnd(4,12),null,0)
  // Broken-up riverbank understorey and taller trees in the field buffer.
  for(let i=0;i<75;i++)tree(b,-161+i*4.68,238.1+b.rnd(0,2.77),b.rnd(1.3,3.5),b.rnd(1.3,2.6),b.pick(['l3e552e','l5a6838','l65793c']),0)
  for(let i=0;i<27;i++)tree(b,-129+b.rnd(-8,7),-136+b.rnd(-21,18),b.rnd(5.3,12.11),b.rnd(2,4.7),null,0)
  for(let i=0;i<7;i++)tree(b,92+i*6.12,-164+b.rnd(-8.4,5.2),b.rnd(5.47,11.21),b.rnd(2.5,5.21),null,0)
  b.section('hill-silhouette',0,-1)
  hill(b,69,505,309,199,103,'i52694d')
  hill(b,255,661,409,305,147,'i4b6861')
  hill(b,-124,693,392,300,175,'i44615e')
  // A distant evocation of the pagoda seen across the canal.
  b.at(64,497,0,()=>{
    for(let i=0;i<7;i++){
      const r=6.2-i*.33,y=105+4.23*i
      b.cyl(0,y,0,r,3.83,'b8c5143',8,r-.42,-1)
      b.cyl(0,y+3.21,0,r+1.72,1.46,'s55473c',8,r-.46,-1)
      b.cyl(0,y+2.81,0,r+.97,.36,'sb5996e',8,r+1,-1)
      for(let k=0;k<8;k++)b.at(0,0,k*PI/4,()=>{
        b.face(0,y+.21,r*.925,1.46,2.32,'d332c25',-1)
        b.box(0,y+3.17,r+.967,r*.889,.178,.083,'n403931',-1)
        for(const s of [-1,1])b.box(s*r*.328,y+.12,r*.922,.138,2.76,.154,'d75452e',-1)
      })
    }
    b.cyl(0,134.51,0,3.86,5.37,'s483f37',8,.19,-1)
    b.cyl(0,139.31,0,.26,5.58,'s665344',8,.046,-1)
  })
}
