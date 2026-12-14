import { PI, R, TAU, abs, max, min, cos, sin } from './geometry.js'
import { grey, red, brick, band, chalk, stone, frame, panes, granite, metal, widthOf, sign, signs,
  windowBay, panel, doors, rainpipe, stairs, shaft, rails, balcony, hip, turretRoof, walkway, four } from './details.js'

// The west end of the L-shaped library has a column screen and deeply set vertical glazing.
export function library(b) {
  b.section('library',0,.93)
  b.at(-62,94,0,()=>{
    const w=22.6,d=23.8
    b.box(0,.13,0,w,1.94,d,'s9f947f',.93)
    b.box(0,2.07,0,w,13.5,d,brick,.92)
    b.box(0,15.57,0,w+.24,.32,d+.24,'s795948')
    b.box(0,15.89,0,w+.72,4.52,d+.72,stone,.91,true)
    four(b,w,d,(l,z,i)=>{
      const n=i===0||i===2?4:5
      for(const s of [-1,1])rainpipe(b,s*(l*.5-.312),z+.511,20.39)
      for(let j=0;j<n;j++) {
        const x=widthOf(l-2.2,n,j)
        b.box(x,1.05,z+.32,2.14,14.77,.86,brick,.89)
        b.box(x,.41,z+.44,2.32,1.61,1.16,'s9e917a',.63)
        b.box(x,15.51,z+.44,2.36,.44,1.15,band)
        windowBay(b,x,16.67,z+.38,1.91,2.97,2,1)
        if(j<n-1){
          const u=x+(l-2.2)/(2*n)
          const span=(l-2.2)/n-2.25
          b.box(u,1.39,z+.034,span,14.38,.18,'s776d5e',.6)
          for(let k=0;k<3;k++) {
            panel(b,u,2.2+k*4.31,z+.154,span-.19,3.51,3,'w536973',.6)
            b.box(u,1.77+k*4.31,z+.31,span,.49,.51,band)
          }
          for(const s of [-1,1])b.box(u+s*(span/2-.22),1.96,z+.37,.19,13.66,.62,'sd7c3a7')
        }
      }
    })
    b.box(0,20.39,0,w+1.13,.31,d+1.11,band)
    hip(b,0,0,20.62,w+.9,d+.91,4.3,'tc46241',1.16,.43)
    b.at(0,-12,0,()=>{
      b.cyl(0,.15,0,5.3,15.65,brick,8,5.3,.78)
      b.cyl(0,15.8,0,5.45,4.97,stone,8,5.45,.71)
      turretRoof(b,0,0,20.75,5.56,2.66)
      for(let j=2;j<=6;j++)b.at(0,0,j*PI/4,()=>{
        for(let k=0;k<4;k++)windowBay(b,0,1.48+k*4.04,4.9,2.18,1.94,2,1)
        b.box(0,17.2,5.05,2.4,.84,.135,'sa8997f')
      })
    })
    b.at(18.8,-2.36,0,()=>{
      b.box(0,.12,0,14.72,2.92,18.43,grey,.8)
      b.box(0,3.04,0,14.72,11.09,18.43,brick,.9)
      b.box(0,14.13,0,14.72,2.83,18.43,stone,.77)
      hip(b,0,0,16.96,14.72,18.43,3.23,'tc46143')
      four(b,14.72,18.43,(l,z,i)=>{
        if(i===3)return
        for(let j=0;j<3;j++){
          const x=widthOf(l-2.81,3,j)
          for(let k=0;k<3;k++)windowBay(b,x,4.13+k*3.59,z,2.41,1.98,3,1)
          windowBay(b,x,14.48,z,2.46,1.97,3,1)
        }
        if(i===0||i===1)doors(b,0,.44,z,6.72,2.83)
      })
      b.at(7.36,0,R,()=>{
        b.box(0,3.33,1.21,11.24,.49,3.16,stone,.79,true)
        for(const x of [-5.22,5.22])shaft(b,x,.15,2.37,.64,3.19)
        stairs(b,0,.14,0,9.81,2,.157,.39)
        sign(b,0,3.89,.43,4.89,.94,signs.library,'vffebbd')
      })
    })
  })
  b.at(-47.1,59.3,0,()=>{
    const d=46.17,w=16.5
    b.box(0,.12,0,w,1.12,d,grey,.69)
    b.box(0,1.24,0,w,12.89,d,'bb45d44',.83)
    b.box(0,14.13,0,w,3.62,d,'se8d5b9',.86)
    for(const s of [-1,1])b.at(s*w/2,0,s*R,()=>{
      for(let j=0;j<10;j++){
        const x=widthOf(d-2.48,10,j)
        for(let k=0;k<4;k++)windowBay(b,x,1.91+k*4.17,0,2.59,1.93,3,1)
        b.box(x+1.86,1.07,.19,.53,13.19,.39,'ba6513c',.64)
        b.box(x+1.86,14.15,.15,.51,3.63,.32,band)
      }
      b.box(0,14.03,.19,d,.18,.69,stone)
    })
    for(let j=0;j<3;j++)b.at(0,0,PI,()=>{
      for(let k=0;k<4;k++)windowBay(b,widthOf(14.32,3,j),1.76+k*4.17,d/2,2.48,2.13,3,1)
    })
    hip(b,0,0,17.72,w,d,3.74)
  })
}

// A classroom wing has an open gallery towards the north and windows on the sun side.
function studyWing(b,w,d,levels,pitch,mode=0){
  const height=levels*pitch+.61
  const base=mode===2?'baf5b45':brick
  b.box(0,.1,0,w,1.24,d,grey,.58)
  b.box(0,1.34,0,w,height-pitch-1.3,d,base,.82)
  b.box(0,height-pitch+.04,0,w+.11,pitch,d+.13,stone,.77)
  b.box(0,height-pitch,0,w+.38,.21,d+.46,band)
  const n=max(3,Math.round(d/(mode===2?4.41:5.21)))
  for(const s of [1,-1])b.at(s*w/2,0,R*s,()=>{
    const outer=s>0
    for(let j=0;j<n;j++){
      const x=widthOf(d-2.4,n,j)
      for(let k=0;k<levels;k++){
        const y=1.42+pitch*k
        const full=outer&&mode!==2
        windowBay(b,x,y,k===levels-1?.066:0,(d-2.4)/n*(full?.79:.58),pitch*.51,full?4:3,outer&&mode!==2?1:0)
      }
      if(outer&&mode!==2){
        b.box(x+(d-2.4)/(2*n),.66,.12,.38,height-pitch-.52,.29,'ba94c3e',.5)
        if(j%4===0)rainpipe(b,x-2.28,.197,height)
      }
    }
    if(!outer){
      for(let k=0;k<levels;k++)balcony(b,0,.29+k*pitch,.94,d+.21,pitch,n,1)
      b.box(0,height-.11,1.01,d,.23,2.15,stone,.48,true)
    }else if(mode===2){
      for(let k=1;k<levels;k++)b.box(0,k*pitch+.36,.1,d+.18,.33,.22,'sc5977f')
    }
  })
  for(const s of [1,-1])b.at(0,s*d/2,s<0?PI:0,()=>{
    const offset=mode?0:2.66*s
    for(let k=0;k<levels;k++){
      if(k===0)doors(b,offset,.47,0,3.11,2.82,2)
      else windowBay(b,offset,1.59+k*pitch,k===levels-1?.076:0,2.18,1.88,2,1)
      if(mode||k===levels-1)for(const x of [-4.81,4.81])windowBay(b,x,1.59+k*pitch,k===levels-1?.076:0,1.66,1.88,2,mode===2?0:1)
    }
    b.box(-s*(w/2-.22),.39,.1,.58,height-.44,.36,red,.55)
    if(mode!==2) {
      b.box(offset,3.42,1.24,5.67,.24,2.86,band,.58,true)
      stairs(b,offset,.12,.12,4.72,2,.172,.31)
    }
  })
  hip(b,-.94,0,height,w+2.18,d,mode===2?2.79:3.73,'tbe573e',.9,.35)
}
export function classes(b){
  b.section('south-classrooms',0,.83)
  b.at(64.6,-3,0,()=>{
    studyWing(b,15.5,69,5,4.08,0)
    b.at(-9.23,-15.67,0,()=>{
      const w=13.77,d=36.15
      b.box(0,.19,0,w,16.55,d,brick,.76)
      b.box(0,16.74,0,w,4.22,d,stone,.71)
      b.at(-w/2,0,-R,()=>{
        for(let k=0;k<5;k++){
          for(let j=0;j<6;j++)windowBay(b,widthOf(d-3,6,j),1.51+k*4.06,0,3.37,1.93,4,0)
          balcony(b,0,.32+k*4.06,.97,d,4.06,6)
        }
      })
      for(const s of [-1,1]) b.at(0,s*d/2,s<0?PI:0,()=>{
        for(let j=0;j<2;j++)for(let k=0;k<5;k++)windowBay(b,widthOf(w-3.2,2,j),1.56+k*4.05,0,2.53,2.02,3,1)
      })
      hip(b,-.88,0,20.96,w+1.99,d,3.33)
    })
  })
  walkway(b,48.21,9.06,18.63,0,2,4.09,3.87)
  b.section('north-classrooms',0,.83)
  b.at(-68.61,3.6,0,()=>{
    studyWing(b,14.14,61.28,5,4.08,1)
    b.at(6.33,-22.23,R,()=>studyWing(b,12.05,26.32,5,4.08,0))
    b.at(0,30.83,0,()=>{
      b.cyl(0,.13,0,5.76,16.79,brick,8,5.76,.7)
      b.cyl(0,16.92,0,5.81,4.11,stone,8,5.81,.68)
      for(let j=-2;j<=2;j++)b.at(0,0,j*PI/4,()=>{
        for(let i=0;i<4;i++)windowBay(b,0,1.74+i*4.07,5.36,2.11,2.01,2,1)
      })
      turretRoof(b,0,0,20.93,5.93,2.91)
    })
  })
  walkway(b,-50.47,7,22.28,0,2,4.08)
  walkway(b,-57.08,35.09,16.67,0,2,4.09)
  walkway(b,-47,32.85,13.35,R,2,4.16)
}
export function northernBlocks(b){
  b.section('northern-courts',0,.73)
  b.at(-108,-3.71,0,()=>studyWing(b,13.5,58,6,3.53,2))
  b.at(-133,-2.37,0,()=>studyWing(b,13.5,55.28,6,3.53,2))
  walkway(b,-121.2,22.68,12.54,0,4,3.51,4.33)
  b.at(-132.5,43.1,0,()=>{
    b.box(0,.07,0,14,10.44,36.23,'bb35c43',.53)
    four(b,14,36.23,(l,z,i)=>{
      for(let k=0;k<3;k++){
        const n=i%2?7:3
        for(let j=0;j<n;j++)windowBay(b,widthOf(l-2.61,n,j),1.06+3.29*k,z,2.69,1.86,3,0)
      }
    })
    hip(b,0,0,10.52,14,36.23,2.2)
  })
  b.at(-112,74,0,()=>{
    b.box(0,.07,0,33.25,9.82,41.2,brick,.73)
    b.box(0,9.89,0,34.24,.61,42.12,stone,.52,true)
    b.box(0,10.5,0,32.81,.23,40.78,'sdfd7c2',.41)
    four(b,33.25,41.2,(l,z,i)=>{
      const n=i%2?7:6
      for(let j=0;j<n;j++){
        const x=widthOf(l-2.57,n,j)
        for(let k=0;k<2;k++)windowBay(b,x,1.04+4.49*k,z,4.11,3.24,4,0)
        b.box(x-2.35,.67,z+.23,.66,9.18,.5,band,.39)
      }
      b.box(0,4.89,z+.2,l,.53,.53,stone,.48)
    })
    b.cyl(0,10.71,-6.88,14.15,3.73,stone,8,14.15,.64)
    for(let j=0;j<8;j++)b.at(0,-6.88,j*PI/4,()=>panel(b,0,11.08,13.13,9.44,2.88,8,'w53646a',.58))
    turretRoof(b,0,-6.88,14.47,14.3,3.68)
    b.box(0,10.74,14.46,23,.41,8.19,band,.53)
    for(let j=0;j<12;j++)b.box(widthOf(21.6,12,j),11.15,14.45,.12,.16,8.1,metal)
  })
  walkway(b,-84.97,84.17,23.65,0,1,4.23,4.18)
  b.section('arts',0,.79)
  b.at(-78.53,-45.73,0,()=>{
    b.box(0,.09,0,19.71,11.68,28.88,brick,.8)
    b.box(-4.67,.1,1.33,23.43,10.86,20.89,red,.67)
    b.box(0,11.77,0,20.72,.39,29.71,band,.57,true)
    b.box(-5,10.96,1.33,23.93,.49,21.4,band,.57,true)
    hip(b,0,0,12.09,19.71,28.88,2.21)
    four(b,19.71,28.88,(l,z,i)=>{
      for(let j=0;j<4;j++)for(let k=0;k<3;k++)windowBay(b,widthOf(l-2.7,4,j),1.17+k*3.78,z,3.07,2.09,3,1)
    })
    b.at(9.96,4.29,R,()=>{
      b.box(0,.12,1.14,14.22,8.05,3.35,stone,.68)
      for(let j=0;j<4;j++)panel(b,widthOf(13.89,4,j),.69,2.85,3.16,5.64,3)
      b.box(0,8.17,1.61,15,.39,5.5,band,.53,true)
      sign(b,0,6.49,2.89,5.22,1.03,signs.art)
    })
  })
}
