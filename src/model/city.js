import { PI, R, TAU, sin, cos, min, max, abs, tint } from './geometry.js'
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
      if(h>82)b.box(-w*.21,h,0,1.49,h*.19,2.34,'saaa399')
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
  const p=(u,v)=>[x+u*w,h*max(0,1-u*u-v*v)**1.84*(1+.03*sin(23*u)+.061*cos(14*v+7*u))-.29,z+v*d]
  const n=20
  for(let i=-n;i<n;i++)for(let j=-n;j<n;j++){
    if(i*i+j*j>n*n)continue
    b.q(p(i/n,(j+1)/n),p((i+1)/n,(j+1)/n),p((i+1)/n,j/n),p(i/n,j/n),tint(tone,b.rnd(.91,1.06)),-1)
  }
}
export function city(b){
  b.section('city',2,-1)
  const palette=['cc9c2aa','cd6c9ac','cc9baa1','cddd5bf','cb9bdaf','cddc6a8','ccec9b3']
  for(let j=0;j<7;j++)for(let i=-9;i<=9;i++){
    if(b.rnd()<.19)continue
    const x=i*42.61+b.rnd(-4,6),z=-221-j*42+b.rnd(-4,6)
    const high=j>1||abs(i)<2
    tower(b,x,z,b.rnd(17,32),b.rnd(16,28),high?b.rnd(48,115):b.rnd(18,41),b.pick(palette),high)
  }
  for(const s of [-1,1])for(let j=0;j<5;j++)for(let i=-5;i<=4;i++){
    const x=s*(189+j*43.81)+b.rnd(-4,5),z=i*35.74+b.rnd(-1,4)
    const high=j>1 && b.rnd()>.25
    if(s>0&&i<1&&j<2)continue
    tower(b,x,z,b.rnd(21,33),b.rnd(16,26),high?b.rnd(39,99):b.rnd(14,25),b.pick(palette),high)
  }
  b.section('distant-trees',2,-1)
  for(let j=0;j<47;j++) {
    tree(b,-330+j*14.29,242.42,b.rnd(9,18),b.rnd(5,9),null,0)
    tree(b,-330+j*14.29,-196.59,b.rnd(10,18),b.rnd(6,11),null,0)
    for(const s of [-1,1])tree(b,s*(166+b.rnd(0,15)),j*8-232,b.rnd(9,18),b.rnd(4,7),null,0)
  }
  for(let j=0;j<75;j++)tree(b,b.rnd(-137,145),b.rnd(278,339),b.rnd(9,23),b.rnd(5,11),null,0)
  b.section('hill-silhouette',0,-1)
  hill(b,69,505,309,199,103,'d6f8c6b')
  hill(b,255,661,409,305,147,'d638476')
  hill(b,-124,693,392,300,175,'d6d8981')
  // A distant evocation of the pagoda seen across the canal.
  b.at(64,497,0,()=>{
    for(let i=0;i<7;i++){
      const r=6.2-i*.33,y=105+4.23*i
      b.cyl(0,y,0,r,3.83,'b8c5143',8,r-.42,-1)
      b.cyl(0,y+3.21,0,r+1.72,1.46,'s55473c',8,r-.46,-1)
      b.cyl(0,y+2.81,0,r+.97,.36,'sdbbd8d',8,r+1,-1)
    }
    b.cyl(0,134.51,0,3.86,5.37,'s483f37',8,.19,-1)
    b.cyl(0,139.31,0,.26,5.58,'s665344',8,.046,-1)
  })
}
