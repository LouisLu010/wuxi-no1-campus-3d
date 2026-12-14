import { PI, R, TAU, sin, cos, abs, tint } from './geometry.js'
import { brick, stone, band, grey, red, dark, chalk, frame, brass, metal, paving, granite,
  shaft, sign, signs, windowBay, panel, doors, stairs, rails, hip, turretRoof, walkway,
  four, widthOf, balcony } from './details.js'

export function westGate(b) {
  b.section('west-gate',0,1.34)
  b.at(0,116,0,()=>{
    const W=24.8,Y=8.92
    // Central portal flanked by four slender openings, with granite on the reveals.
    const openings=[[-9.56,1.96,6.64],[-5.99,1.94,6.64],[0,7.08,5.34],[5.99,1.94,6.64],[9.56,1.96,6.64]]
    let last=-W/2
    for(let i=0;i<6;i++) {
      const next=i===5?W/2:openings[i][0]-openings[i][1]/2
      const w=next-last,x=(last+next)/2
      b.box(x,.11,0,w+.22,.22,3.06,grey,.8)
      b.box(x,.33,0,w+.13,.84,2.94,'scabcac',.95)
      b.box(x,1.17,0,w+.26,.16,3.05,stone)
      b.box(x,1.33,0,w,Y-1.33,2.74,'bc35e40',1.2)
      for(const s of [-1,1]) {
        b.box(x,1.9,s*1.42,.49,.56,.12,metal)
        b.box(x,1.94,s*1.53,.42,.46,.17,'efff0ce',0,true)
        b.box(x,2.4,s*1.52,.45,.052,.19,band)
        b.box(x,1.9,s*1.52,.45,.05,.19,band)
      }
      if(i===5)break
      const [cx,cw,h]=openings[i]
      b.box(cx,h,0,cw,Y-h,2.74,'bc35e40',1.25,true)
      b.box(cx,h-.19,0,cw+.01,.188,2.71,'s938778',.6,true)
      for(const s of [-1,1])b.box(cx+s*(cw/2-.038),.18,0,.079,h-.36,2.7,'s9d9081',.75)
      if(i===2){
        // Open leaves keep the long view to the clock clear.
        for(const s of [-1,1]) b.at(s*(cw/2-.16),0,s*-1.34,()=>grille(b,-s*1.58,3.17,2.38))
      }else grille(b,cx,cw-.19,2.56)
      last=cx+cw/2
    }
    b.box(0,Y-.09,0,W+.2,.21,2.93,'s826d60',.8)
    b.box(0,Y+.12,0,W+.36,.62,3.01,band,.75)
    b.box(0,Y+.74,0,W+.67,.18,3.32,grey,.75,true)
    b.box(0,Y+.92,0,W+.62,.08,3.27,'s807a6f',.6)
    for(const a of [0,PI])b.at(0,0,a,()=>{
      b.face(0,6.639,1.379,W,2.202,'bc15c3e',1.17)
      sign(b,0,6.11,1.398,7.65,1.45,signs.school,'vfff0cf',.095)
      if(a===0) {
        sign(b,-7.77,5.37,1.41,1.37,.94,signs.since,'vece7d7')
        sign(b,7.77,5.35,1.41,1.36,.97,signs.year,'vece7d7')
      }
    })
    b.tile(0,.15,0,26,7.8,'pccb8a9',1)
    for(const s of [-1,1]) {
      b.at(24.6*s,0,0,()=>{
        b.box(0,.12,0,8.5,.46,6.68,grey,.6)
        b.box(0,.58,0,8.17,2.98,6.34,brick,.9)
        b.box(0,3.56,0,9.1,.27,7.2,stone,.65,true)
        b.box(0,3.83,0,8.2,.57,6.34,red,.45)
        b.box(0,4.4,0,8.37,.11,6.5,band)
        four(b,8.18,6.35,(l,z,i)=>{
          if(i===0||i===2) {
            doors(b,2.38,.56,z,1.73,2.66,2)
            windowBay(b,-1.15,1.26,z,4.11,1.75,4,1)
          } else windowBay(b,0,1.26,z,4.74,1.75,5,1)
        })
      })
      grille(b,16.58*s,7.92,1.86)
      for(let n=0;n<3;n++){
        b.box((3.18+n*1.06)*s,.14,6.56,.82,.58,.8,'s948675',.4)
        b.box((3.18+n*1.06)*s,.72,6.56,.95,.1,.93,stone)
      }
    }
  })
}
function grille(b,x,w,h) {
  const col='n3b443e'
  for(const a of [-1,1])b.box(x+a*(w/2-.042),.16,0,.083,h,.098,col)
  for(const y of [.22,.45,h-.32,h+.02])b.box(x,y,0,w,.045,.068,col)
  const count=Math.floor(w/.175)
  for(let j=0;j<count;j++){
    const u=x+widthOf(w,count,j)
    b.box(u,.23,0,.034,h,.035,col)
    if(j%2===0)b.cyl(u,h+.23,0,.047,.116,brass,4,.006,0,false)
  }
}

function clock(b,x,y,z,r) {
  b.at(x,z,0,()=>{
    for(let j=0;j<12;j++){
      b.at(0,0,0,()=>{
        const a=j*TAU/12
        for(let k=0;k<(j===0||j===6||j===3||j===9?2:1);k++) {
          const dx=k?.147:0
          const p=t=>[sin(a)*t+dx*cos(a),cos(a)*t-dx*sin(a),.095]
          b.pole(p(r*.72),p(r*.99),.066,'n42362f',5,.083,true)
        }
      })
    }
    for(const [a,l,w] of [[-1.04,.62,.099],[.89,.88,.068]]) {
      b.pole([-.34*sin(a),-.34*cos(a),.183],[sin(a)*r*l,cos(a)*r*l,.183],w,'n372d29',6,w*.72,true)
    }
    b.pole([0,0,.04],[0,0,.25],.158,'n3f3531',16,.16,true)
    b.pole([0,0,.25],[0,0,.28],.072,brass,10,.072,true)
  },y)
}

function clockHall(b){
  b.section('qian-weichang',0,1.05)
  b.at(0,-29,0,()=>{
    const w=30.4,d=19.6,z=d/2
    b.box(0,0,0,w,.78,d,grey,.94)
    b.box(0,.78,-.2,w,21.27,d-.4,red,.96)
    b.box(0,16.45,0,w+.17,.68,d+.18,stone,.8)
    b.box(0,22,0,w,4.9,d,stone,1)
    b.box(0,26.82,0,w+.32,.31,d+.33,band)
    hip(b,0,0,27.08,w,d,4.5,'tb9543f',1.27,.51)
    four(b,w,d,(len,depth,i)=>{
      if(i===0){
        for(const s of [-1,1]){
          // Projecting brick piers carry a high, cream-coloured clock band.
          b.box(s*13.38,.48,z-.12,3.64,16,.36,red,.95)
          b.box(s*13.38,.22,z,4.16,.84,1.17,grey,.8)
          b.box(s*9.17,8.08,z+.1,1.21,7.45,1.04,'sdbbf9c',.95)
          b.box(s*9.17,8.08,z+.68,.74,7.45,.18,band,.6)
          b.box(s*11.08,8.08,z+.08,.53,7.46,.9,'s9f543e',.73)
          for(let j=0;j<2;j++)windowBay(b,s*(5.47+3.61*j),18.3,z-.395,2.52,1.52,2,1)
          for(let j=0;j<2;j++)windowBay(b,s*(5.47+3.61*j),13.93,z-.395,2.52,1.82,2,1)
          for(let j=0;j<3;j++){
            const x=s*(5.46+j*3.81)
            windowBay(b,x,22.56,z,2.42,3.68,2,1)
            b.box(x+s*1.59,22.02,z+.22,.64,4.83,.54,chalk,.63)
          }
        }
        windowBay(b,0,18.28,z-.395,6.04,1.56,6,1)
        windowBay(b,0,13.91,z-.395,6.04,1.85,6,1)
        b.box(0,8.1,z+.17,15.84,5.35,.88,'s6f6256',.7)
        for(let i=0;i<8;i++) {
          const x=widthOf(15.1,8,i)
          panel(b,x,8.21,z+.633,1.85,5.14,1,'w658591',.87)
          b.box(x-.91,8.14,z+.71,.076,5.29,.128,'ncbcab1')
        }
        doors(b,0,8.34,z+.75,8.81,3.75,6)
        b.box(0,12.1,z+1.68,10,.21,2.18,band,.76,true)
        b.box(0,13.44,z+.25,17.72,.38,.97,stone,.7,true)
        b.box(0,22.03,z+.076,6.91,4.76,.31,'sf3dfbd',1)
        clock(b,0,24.42,z+.28,1.98)
        // Vertical inscription occupies the right of the west wall.
        for(let i=0;i<4;i++) {
          const u=i*.25
          const uv=[u,.398,u+.25,.398,u+.25,.302,u,.302]
          b.face(13.25,19.89-i*2.02,z+.19,1.52,1.48,'v643927',-1,uv)
          b.face(13.22,19.95-i*2.02,z+.26,1.52,1.48,'vffe2a5',-1,uv)
        }
      } else {
        const n=i===2?6:4
        for(let j=0;j<n;j++){
          const x=widthOf(len-4.6,n,j)
          for(let k=0;k<5;k++) windowBay(b,x,1.68+4.32*k,depth-(i===2?0:0),k===3?2.21:2.78,k===3?1.38:1.86,3,1)
          windowBay(b,x,22.74,depth,2.52,3.28,2,1)
          b.box(x+1.68,22.1,depth+.13,.37,4.7,.3,chalk)
        }
      }
    })
  })
}
function octagonalStair(b,x,z,side){
  b.at(x,z,0,()=>{
    const r=5.62,w=2*r*sin(PI/8),d=r*cos(PI/8)
    b.cyl(0,0,0,r,.83,grey,8,r,.84)
    b.cyl(0,.83,0,r,16.85,brick,8,r,.83)
    b.cyl(0,17.68,0,r,4.48,stone,8,r,.73)
    b.cyl(0,22.16,0,r+.075,.16,grey,8,r+.16)
    b.cyl(0,22.32,0,r+.16,.7,red,8,r+.16,.5)
    turretRoof(b,0,0,23.02,r+.07,2.23)
    for(let j=-2;j<=2;j++) b.at(0,0,j*PI/4,()=>{
      if(j===0)doors(b,0,.49,d,1.96,3.24,2)
      else windowBay(b,0,1.34,d,1.57,2.09,2,1)
      for(let i=1;i<4;i++)windowBay(b,0,1.42+i*4.17,d,1.95,2.04,2,1)
      if(abs(j)===2) b.box(w*.4,1,d+.14,.13,16.65,.1,'s9d4e39')
    })
    stairs(b,0,.12,d+.22,2.65,3,.128)
  })
}
function wings(b){
  b.section('clock-court')
  for(const s of [-1,1]) {
    b.at(30.2*s,-10,0,()=>{
      const w=18.8,d=59.4
      b.box(0,0,0,w,1.03,d,grey,.83)
      b.box(0,1.03,0,w,16.49,d,brick,.87)
      b.box(0,17.52,0,w,4.29,d,stone,.9)
      b.box(0,21.63,0,w+.42,.28,d+.4,band)
      four(b,w,d,(len,z,i)=>{
        const inner=i===(s>0?3:1)
        const n=i%2?11:3
        for(let j=0;j<n;j++) {
          const x=widthOf(len-(i%2?3:4.8),n,j)
          if(i===0 && x*s<0)continue
          if(i===0 && x*s>3)continue
          for(let k=0;k<5;k++) {
            const width=i%2?3.72:2.84
            windowBay(b,x,1.47+k*4.22,z,width,k===4?2.04:1.86,i%2?4:3,inner?0:1)
          }
        }
        if(inner) for(let k=1;k<4;k++)balcony(b,0,k*4.2,z+1.01,len,4.2,11)
        if(i%2)for(let k=-1;k<=1;k++)b.box(k*22,.63,z+.09,.16,20.77,.2,'s896759')
      })
      hip(b,0,0,21.88,w,d,3.8,'tc05a43',.82,.36)
      if(s<0)b.box(4.73,22,d/2-.83,6.76,1.16,1.26,'s9e8c75')
    })
    octagonalStair(b,22.85*s,19.14,s)
    walkway(b,s*17.98,-29,6.82,0,4,4.19,6.68)
  }
  // The raised court leads to a broad staircase. The gallery spans the west end.
  b.section('terraces')
  b.box(0,.06,-8.8,42.36,8.12,22.6,'safa497',.77)
  b.tile(0,8.2,-8.8,42.36,22.6,'pe4dac7',.92)
  for(let j=-3;j<=3;j++)b.tile(j*5.2,8.222,-8.8,.22,22.58,'s958b81',.39)
  for(let j=-1;j<=1;j++)b.tile(0,8.222,-9+j*5,42.32,.22,'sb2a594',.39)
  for(const x of [-17.48,17.48]) {
    b.box(x,0,10.03,6.86,8.23,15.2,'sc4b59c',.88)
    b.box(x,8.22,10.03,6.13,.5,14.54,stone,.52)
    b.tile(x,8.73,10.03,5.73,14.1,'g879f47',.62)
  }
  // Three flights broken by landings and narrow planted dividers.
  for(const x of [-9.35,0,9.35]) {
    for(let j=0;j<3;j++) {
      const z=2.5+j*5.34,y=8.2-2.68*(j+1)
      stairs(b,x,y,z,8.51,15,2.68/15,.29,true)
      b.tile(x,y,z+4.845,9.36,.99,'pd6c9b4',1)
    }
  }
  for(const x of [-4.68,4.68]) {
    for(let j=0;j<15;j++)b.box(x,.08,2.98+j*1.048,.68,8.05-j*.52,1.05,'h536735',.54)
  }
  for(const s of [-1,1]) {
    b.box(s*17.21,.08,17.48,6.19,8.08,.55,band,.81)
    panel(b,s*17.21,.51,17.78,5.38,5.94,5,'w445f65')
  }
  for(let j=0;j<=6;j++) {
    const x=widthOf(37.32,7,j)
    if(abs(x)<12)continue
    shaft(b,x,.14,19.65,.52,8.3)
  }
  for(const x of [-4.68,4.68])shaft(b,x,.14,19.68,.51,8.28)
  for(let y of [8.32,8.72])b.box(0,y,19.58,38.1,.36,3.87,y<8.4?band:stone,.91,true)
  for(let j=0;j<14;j++)b.box(widthOf(37.9,14,j),8.36,21.55,.09,.61,.06,'sbaaea2')
  rails(b,0,9.08,21.26,37.6,1.01,metal,1.4,3)
  b.box(0,9.04,19.68,37.98,.09,3.4,'pa2988c',.46)
}
export function academic(b){
  clockHall(b)
  wings(b)
}
