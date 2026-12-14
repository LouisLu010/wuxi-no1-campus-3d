import { PI, R, TAU, sin, cos, abs, max, min, normalized, tint } from './geometry.js'
import { grey, brick, red, frame, band, stone, chalk, brass, granite, metal,
  widthOf, windowBay, panel, doors, stairs, rails, turretRoof, hip, sign, signs } from './details.js'

const clay='bc96444', light='se3d3b6', fog='safa391'
function endPediment(b,x,z) {
  // Short returns of roof tile at the ends of the long elevation.
  b.at(x,z,0,()=>{
    const h=13.43,t=15.38
    b.q([-4.3,h,0],[4.3,h,0],[0,t,0],[0,t,0],light,.7)
    b.q([-4.45,h,.29],[0,t,.29],[0,t+1.6,-6],[-4.45,h,-5.75],'tb95843',.82)
    b.q([0,t,.29],[4.45,h,.29],[4.45,h,-5.75],[0,t+1.6,-6],'tb95843',.82)
    for(const s of [-1,1]) {
      b.pole([s*4.45,h,.29],[0,t,.29],.16,stone,6,.16,true)
      b.pole([s*3.74,h,.36],[0,t-.42,.36],.081,'s9a826b',6)
    }
    b.box(0,13.27,.03,8.96,.18,.44,band)
  })
}
function longWall(b,front){
  const w=88
  b.box(0,.12,0,w,.66,.68,'s938371',.6)
  b.box(0,.78,0,w,12.16,.61,'sd6c4a4',.95)
  const span=3.47
  for(let i=-12;i<=12;i++){
    const x=i*span
    if(abs(i)<=1)continue
    const isEnd=abs(i)>9, center=abs(i)<5
    const z=center?.87:isEnd?.46:.31
    if(isEnd||center)b.box(x,.45,(z+.25)*.5,span,12.56,z-.24,'sdcc8a9',.87)
    for(let j=0;j<3;j++) {
      const y=1.28+j*4.04
      windowBay(b,x,y,z+.005,center?1.69:2.04,2.15,3,1,b.pick(['w495c62','w344d5a','w687d7c','w9b9984','w728587']))
      if(j>0)b.box(x,y-.81,z+.06,span-.61,.063,.1,'scaaf8b')
    }
    if(abs(i)===8||abs(i)===4||abs(i)===11) {
      const dx=x+Math.sign(x)*(span/2-.45)
      b.pole([dx,.57,z+.39],[dx,13.03,z+.39],.078,'nd2ceb9',7)
      for(let k=1;k<=6;k++)b.box(dx,k*2,z+.35,.22,.043,.19,grey)
    }
  }
  for(let i=-13;i<13;i++){
    const x=(i+.5)*span
    if(abs(x)<4.9||abs(x)>44)continue
    const center=abs(x)<16.08,end=abs(x)>32
    const d=center?1.41:end?1.04:.81
    b.box(x,.5,d*.5,center?.99:.9,12.6,d,clay,1.02)
    b.box(x,.13,d*.47,center?1.16:1.06,.72,d+.14,grey,.68)
    b.box(x,12.62,d*.53,1.01,.21,d+.12,'se6ceb1')
    b.box(x,12.83,d*.52,1.15,.21,d+.26,band)
  }
  b.box(0,12.98,.22,w+.05,.31,1.36,fog,.5)
  b.box(0,13.25,.45,w+.28,.19,1.64,light,.61,true)
  for(const s of [-1,1]) {
    b.box(43.41*s,.51,.25,1.18,12.61,1.5,clay,1)
    b.box(s*11.86,12.59,.76,9.97,.38,1.55,clay,.72)
    b.box(s*11.86,12.95,.92,10.19,.43,1.68,light,.69)
    b.box(s*9.39,13.4,.71,8.31,1.61,1.14,clay,.88)
    b.box(s*9.39,14.9,.85,8.6,.36,1.64,fog,.63)
    b.box(s*9.39,15.26,.86,8.91,.22,1.79,stone,.67,true)
    endPediment(b,39.47*s,1.28)
  }
  if(front)sign(b,9.35,13.62,1.31,6.09,1.01,signs.exhibit,'veed7a4')
}
function octagon(b) {
  b.at(0,6.46,0,()=>{
    const radius=5.72,d=radius*cos(PI/8)
    b.cyl(0,.16,0,radius+.23,.59,grey,8,radius+.2,1)
    b.cyl(0,.75,0,radius,3.3,fog,8,radius,.9)
    b.cyl(0,4.05,0,radius+.12,.24,grey,8,radius+.35,.65)
    b.cyl(0,4.29,0,radius+.35,.34,light,8,radius+.38,.86)
    b.cyl(0,4.63,0,radius+.34,.13,'s766653',8,radius+.19)
    b.cyl(0,4.76,0,radius,11.36,light,8,radius,1.04)
    for(let j=-2;j<=2;j++) b.at(0,0,j*PI/4,()=>{
      if(abs(j)<2){
        b.box(0,.16,d+.66,3.99,.65,1.79,'sc6b9a5',.9)
        stairs(b,0,.16,d+1.55,3.98,4,.16,.35,false)
        b.box(0,.78,d+.18,2.64,3.23,.4,'s413e37',.7)
        doors(b,0,.8,d+.3,2.36,2.92,2)
        b.box(0,3.81,d+.38,3.41,.22,.51,stone)
        for(const s of [-1,1]){
          b.box(s*1.66,.79,d+.24,.51,3.09,.57,'sc6b8a2',.88)
          b.box(s*1.66,.71,d+.28,.65,.35,.66,grey)
          b.box(s*1.66,3.54,d+.27,.62,.24,.64,band)
        }
      }
      for(let i=0;i<3;i++) {
        windowBay(b,0,5.28+i*3.88,d+.016,2.61,2.07,3,1,i===2?'w8d9c97':'w516b70')
        b.box(0,5.11+i*3.88,d+.1,2.86,.145,.31,stone)
      }
      for(const s of [-1,1]) {
        b.box(s*1.92,4.72,d+.077,.66,11.43,.48,clay,.93)
        b.box(s*1.92,15.78,d+.12,.79,.29,.58,band)
      }
      b.box(0,16.04,d+.01,4.66,.21,.86,fog)
    })
    b.cyl(0,16.18,0,6.06,.36,band,8,6.12,.8)
    b.cyl(0,16.54,0,6.12,.31,'s806b59',8,6.18)
    turretRoof(b,0,0,16.81,6.22,2.78)
  })
}
export function redHall(b){
  b.section('octagonal-red-hall',0,1.24)
  b.at(53.5,77,R,()=>{
    b.box(0,.12,0,87.99,12.87,13.41,brick,.83)
    for(const s of [-1,1]) {
      b.at(0,s*6.96,s>0?0:PI,()=>longWall(b,s>0))
      b.at(44*s,0,s*R,()=>{
        b.box(0,.29,0,14.11,12.78,.47,clay,.84)
        for(const x of [-4.22,0,4.22])for(let j=0;j<3;j++)windowBay(b,x,1.36+4.07*j,.24,2.24,2.11,3,1)
        b.box(0,12.96,.24,15.15,.4,.89,band)
      })
    }
    hip(b,0,0,13.1,88.27,14.59,3.68,'tc9603d',.84,.27)
    octagon(b)
    b.at(0,-6.24,PI,()=>{
      b.cyl(0,.12,0,3.92,13.24,brick,8,3.92,.76)
      turretRoof(b,0,0,13.34,3.96,2.12)
      for(const j of [-1,0,1])b.at(0,0,j*PI/4,()=>{
        if(!j)doors(b,0,.48,3.65,1.86,3.13,2)
        for(let i=1;i<3;i++)windowBay(b,0,1.36+i*4.06,3.65,1.93,2.19,2,1)
      })
    })
  })
  b.section('rockery-pond')
  b.at(87.6,77,0,()=>{
    b.cyl(0,.074,0,15.72,.073,'sa09788',72,15.72,0,false)
    b.ring(0,.16,0,10.8,15.69,'a8a8b87',72,0,TAU,.92)
    b.ring(0,.164,0,7.55,10.8,'pd3c8af',72,0,TAU,.95)
    for(const r of [10.73,15.56])b.ring(0,.178,0,r-.11,r+.1,stone,72)
    for(let j=0;j<36;j++){
      const a=j*PI/18
      b.path(7.6*sin(a),7.6*cos(a),10.8*sin(a),10.8*cos(a),.183,.045,'s988f7d')
    }
    b.cyl(0,.15,0,7.98,.38,grey,80,7.86,.84,false)
    b.cyl(0,.53,0,7.86,.17,light,80,7.75,.6,false)
    b.ring(0,.709,0,7.21,7.75,'scfc4a8',80,0,TAU,1)
    b.cyl(0,.09,0,7.24,.607,'s566455',80,7.22,.5,false)
    b.ring(0,.492,0,0,7.36,'u427063',96,0,TAU,.93)
    b.cyl(-.62,.32,0,3.03,.39,'s716f52',28,2.96,.66)
    for(const [x,z,r,h] of [[.17,-1.37,1.27,4.24],[-.68,-.13,1.22,3.93],[-1.43,1.55,.81,2.44],[.63,1.27,.74,2.77],[1.29,-1.16,.69,2.85],[-1.79,-.63,.84,3.04]]){
      crag(b,x,.68,z,r,h,'r988575',6,8,.32)
    }
    // Overhanging fragments create pockets of negative space above the water.
    crag(b,.83,3.57,-.49,.74,1.24,'ra1917a',3,8,.21)
    for(let j=0;j<11;j++){
      const a=b.rnd(0,TAU),r=b.rnd(2.1,3.38)
      crag(b,-.62+r*sin(a),.39,r*cos(a),b.rnd(.21,.56),b.rnd(.31,.97),'r88836b',3,7,.24)
    }
    for(let i=0;i<60;i++){
      const a=b.rnd(.27,1.6)+PI*(i%2),r=b.rnd(5.1,7.04)
      b.cyl(r*sin(a),.492+b.rnd(.006,.018),r*cos(a),b.rnd(.076,.22),.019,b.pick(['g58853f','g668c49','g839948']),7)
    }
  })
}
// Sculpted rock stacks use offset polygon rings with irregular ledges and fissures.
export function crag(b,x,y,z,r,h,col,layers=5,n=9,rough=.18,stretch=1) {
  const shape=[]
  const edge=Array.from({length:n},()=>b.rnd(.78,1.19))
  let dx=0,dz=0
  for(let k=0;k<=layers;k++) {
    dx+=b.rnd(-rough,rough)*.51
    dz+=b.rnd(-rough,rough)*.49
    const sc=(k===layers?.68:1)*b.rnd(1-rough,1+rough)
    const ring=[]
    for(let j=0;j<n;j++){
      const a=j*TAU/n+b.rnd(-.05,.05),ra=edge[j]*sc*b.rnd(1-rough*.5,1+rough*.5)
      ring.push([x+r*(dx+sin(a)*ra)*stretch,y+h*(k+b.rnd(-.18,.18))/layers,z+r*(dz+cos(a)*ra)])
    }
    shape.push(ring)
  }
  for(let k=0;k<layers;k++)for(let j=0;j<n;j++) {
    const jj=(j+1)%n,lo=shape[k],hi=shape[k+1]
    const a=lo[j],c=lo[jj],d=hi[jj],e=hi[j]
    const color=tint(col,b.rnd(.85,1.06))
    b.q(a,c,d,d,color,.75)
    b.q(a,d,e,e,tint(color,b.rnd(.92,1.06)),.75)
  }
  const top=shape[layers],tip=[x+r*dx,y+h*1.038,z+r*dz]
  for(let j=0;j<n;j++)b.q(top[j],top[(j+1)%n],tip,tip,tint(col,b.rnd(.99,1.14)),.65)
}
export function scholarStone(b){
  b.section('garden-stone',0,1.36)
  b.box(0,.13,94.08,12.7,.55,1.56,'s686966',1.03)
  b.box(0,.68,94.08,12.5,.15,1.48,'s989485',.8)
  b.box(0,.83,94.03,12.24,.47,1.23,'s707369',.75)
  sign(b,0,.73,94.86,9.38,.47,signs.motto,'vf0dfb2',.02)
  const veins='rc8b9a2'
  for(const [x,z,r,h,w] of [[-2.45,90.94,1.05,2.78,1.11],[-.68,90.79,1.27,3.64,1.43],[1.12,90.08,1.32,4.47,1.35],[2.31,90.6,1,3.89,1.3],[-1.81,92.06,.89,2.07,2.22],[1.53,91.63,.81,2.61,1.26]]) {
    crag(b,x,.24,z,r,h,veins,5,8,.13,w)
  }
  crag(b,.62,3.92,90.6,.97,1.21,'rd8cbb2',3,8,.12,1.61)
}
