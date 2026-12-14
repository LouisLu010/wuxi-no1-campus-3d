import { PI, R, TAU, sin, cos, abs, tint } from './geometry.js'
import { brick, stone, band, grey, red, dark, chalk, frame, brass, metal, paving, granite,
  shaft, sign, signs, rainpipe, windowBay, panel, doors, stairs, rails, hip, turretRoof, walkway,
  four, widthOf, balcony } from './details.js'

export function westGate(b) {
  b.section('west-gate',0,1.85)
  b.at(0,116,0,()=>{
    const W=24.8,Y=8.38
    const cap='jafa89c',lip='jc3bbad',base='jbdb4a6',edge='n605e55'
    const finish='b9f513e'
    // Proportions from the outside and the reverse view: the crown steps
    // inward under the coping, the granite reveals sit behind the brickwork.
    const openings=[[-9.47,2.06,6.81],[-5.95,2.04,6.81],[0,7.16,5.75],[5.95,2.04,6.81],[9.47,2.06,6.81]]
    let last=-W/2
    for(let i=0;i<=5;i++) {
      const next=i===5?W/2:openings[i][0]-openings[i][1]/2
      const w=next-last,x=(last+next)/2
      b.box(x,.12,0,w+.27,.136,3.04,'j837e76',.74)
      b.box(x,.25,0,w+.177,.84,2.93,base,1.05)
      b.box(x,1.09,0,w+.18,.046,2.95,'s757269')
      b.box(x,1.131,0,w+.28,.143,3.05,lip)
      b.box(x,1.274,0,w+.243,.025,3.03,cap)
      // The pier and lintel meet behind one continuous veneer, not as
      // six slabs with a vertical expansion seam through the inscription.
      const h0=i===2||i===3?5.75:6.81
      b.box(x,1.299,0,w,Y-1.299,2.568,finish,.36)
      for(const a of [0,PI]) b.at(x,0,a,()=>{
        b.face(0,1.299,1.37,w,h0-1.299,finish,1.33)
        for(const s of [-1,1]){
          const u=s*w/2
          let edge=[[u,1.299,1.37],[u,1.299,1.283],[u,h0,1.283],[u,h0,1.37]]
          if(s<0)edge.reverse()
          b.q(...edge,finish,0)
        }
        // Off-white glazed wall sconces stand clear of stone mounts.
        b.box(0,1.903,1.41,.568,.565,.088,edge)
        b.box(0,1.925,1.48,.543,.527,.094,'sccc4b4',0,true)
        b.box(0,1.942,1.568,.469,.476,.11,'ef7f2e6',0,true)
        b.box(0,1.947,1.621,.462,.063,.032,'nd4ccbd')
        b.box(0,2.417,1.555,.516,.049,.154,lip)
        b.box(0,1.891,1.533,.568,.039,.21,cap,0,true)
        for(const s of [-1,1])b.face(.235*s,1.969,1.531,.016,.44,'n77736b')
        // Two narrow bedding joints in the skirting.
        for(const s of [-1,1])b.face(s*(w*.5-.104),.27,1.469,.009,.81,'s8d7d70')
      })
      if(i===5)break
      const [cx,cw,h]=openings[i]
      b.box(cx,h,0,cw,Y-h,2.568,finish,.42,true)
      // The underside continues from the brick to the recessed stone.
      for(const s of [-1,1])b.q([cx-cw/2,h,s*1.283],[cx+cw/2,h,s*1.283],
        [cx+cw/2,h,s*1.37],[cx-cw/2,h,s*1.37],finish,0,null,[0,-1,0])
      // Soldier course of tiles wrapping the aperture.
      for(const a of [0,PI])b.at(cx,0,a,()=>{
        b.face(0,h+.008,1.38,cw,.131,'b9a503d',.85,[0,0,0,cw/3.2,.07,cw/3.2,.07,0])
      })
      b.box(cx,h-(i===2?.586:.231),0,cw+.01,i===2?.581:.226,2.19,'j958c82',.98,true)
      for(const s of [-1,1]) {
        b.box(cx+s*(cw/2-.022),.18,0,.064,h-.318,2.16,'jaea79e',.86)
        b.box(cx+s*(cw/2-.04),.22,1.08,.048,h-.4,.058,'s807970')
        b.box(cx,h-(i===2?.586:.231),1.089*s,cw+.017,.038,.052,edge)
      }
      if(i===2){
        // The centre leaves are open; the portal frames the garden stone.
        for(const s of [-1,1]) b.at(s*(cw/2-.16),0,s*-1.405,()=>grille(b,-s*1.655,3.31,2.56))
      }else grille(b,cx,cw-.138,2.56)
      last=cx+cw/2
    }
    b.box(0,Y-.03,0,W+.11,.12,2.93,'j716b64',.7,true)
    b.box(0,Y+.09,0,W+.34,.356,3.18,lip,1.11,true)
    b.box(0,Y+.442,0,W+.08,.551,2.74,cap,.86,true)
    b.box(0,Y+.954,0,W+.38,.11,3.15,'j847c70',.65,true)
    b.box(0,Y+1.044,0,W+.87,.684,3.6,cap,1,true)
    b.box(0,Y+1.727,0,W+.838,.048,3.56,'n8e8981',.78)
    for(const a of [0,PI])b.at(0,0,a,()=>{
      // A continuous brick fascia. The structural joints below it should
      // not read as dark breaks across the top of the architrave.
      b.face(0,6.81,1.37,W,Y-6.81,finish,1.34)
      b.face(0,5.75,1.37,9.86,1.06,finish,1.32)
      for(const s of [-1,1]){
        const u=s*4.93
        b.q([u,5.75,1.37],[u,5.75,1.284],[u,6.81,1.284],[u,6.81,1.37],finish,0,null,[s,0,0])
        b.q([s*W/2,6.81,1.37],[s*W/2,6.81,1.284],[s*W/2,Y,1.284],[s*W/2,Y,1.37],finish,0,null,[s,0,0])
      }
      for(let i=-6;i<=6;i++){
        b.face(i*1.945,Y+1.081,1.805,.013,.635,'s837d76')
        b.face(i*1.945,Y+.119,1.593,.013,.317,'s978c7f')
      }
      sign(b,0,6.542,1.397,7.34,1.301,signs.school,'vf0ede0',.126)
      if(a===0) {
        sign(b,-7.67,5.51,1.4,1.139,.795,signs.since,'ve7e2d5',.043)
        sign(b,7.67,5.51,1.4,1.121,.799,signs.year,'ve7e2d5',.043)
      }
    })
    b.tile(0,.153,0,26,7.8,'pbdb5ae',1)
    for(const s of [-1,1]) {
      b.at(24.6*s,0,0,()=>{
        b.box(0,.12,0,8.5,.46,6.68,grey,.6)
        b.box(0,.58,0,8.17,2.98,6.34,brick,.9)
        b.box(0,3.49,0,9.24,.14,7.38,'s817d77',.65,true)
        b.box(0,3.63,0,9.34,.365,7.46,cap,.65,true)
        b.box(0,3.995,0,8.2,.571,6.34,red,.45)
        b.box(0,4.566,0,8.37,.09,6.5,'n945548')
        for(const k of [-1,1])b.pole([k*3.91,.19,3.27],[k*3.91,3.55,3.27],.065,'nc7bcac',7)
        four(b,8.18,6.35,(_len,z,i)=>{
          if(i===0||i===2) {
            doors(b,2.38,.56,z,1.73,2.66,2)
            windowBay(b,-1.15,1.26,z,4.11,1.75,4,2)
          } else windowBay(b,0,1.26,z,4.74,1.75,5,2)
        })
      })
      // Silver concertina panels flank the red main bays.
      const count=23,len=7.92
      b.at(16.58*s,0,0,()=>{
        for(let j=0;j<count;j++){
          const u=widthOf(len,count,j)
          b.box(u,.29,0,.057,1.751,.111,'n9f9f99')
          b.box(u,.161,0,.09,.143,.154,'n373735')
          b.box(u,2.04,0,.071,.104,.138,'n57534e')
          for(const t of [-1,1])for(const k of [0,1])
            b.pole([u+t*.198,.25+k*.818,.056*t],[u-t*.198,1.288+k*.818,.056*t],.022,'nc8c5bb',4)
        }
      })
    }
  })
}
function grille(b,x,w,h) {
  const col='n52524c',glint='n949186'
  for(const a of [-1,1])b.box(x+a*(w/2-.042),.16,0,.083,h,.098,col)
  for(const y of [.22,.45,h-.32,h+.02])b.box(x,y,0,w,.054,.072,col)
  const count=Math.round(w/.174)
  for(let j=0;j<count;j++){
    const u=x+widthOf(w,count,j)
    b.box(u,.23,0,.047,h-.16,.049,col)
    if(j%2===0){
      b.box(u,.68,.012,.077,.081,.075,glint)
      b.box(u,h-.51,.012,.077,.081,.075,glint)
    }
  }
  const n=Math.round(w/.353)
  for(let j=0;j<n;j++) {
    const x0=x+widthOf(w,n,j)
    for(const y of [.337,h-.15])for(const s of [-1,1]) {
      b.pole([x0-.158,y,.053],[x0,y+s*.125,.053],.016,glint,4)
      b.pole([x0,y+s*.125,.053],[x0+.158,y,.053],.016,glint,4)
    }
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
        // Deep mortar reveals let the sun graze just the leading edge of
        // each opening. All recesses remain real geometry when viewed askew.
        const front=(x,y,width,height,depth=.403,mat=red)=>
          b.box(x,y,z-.408+depth/2,width,height,depth,mat,.834,true)
        front(0,17.13,w,1.053)
        front(0,19.946,w,2.056)
        front(0,15.854,w,.596)
        for(const s of [-1,1]){
          for(const [bottom,height] of [[13.815,2.04],[18.18,1.768]]){
            front(s*3.621,bottom,.944,height)
            front(s*7.27,bottom,.813,height)
            const end=bottom>17?15.2:10.85
            front(s*(10.492+end)*.5,bottom,end-10.492,height)
          }
          for(const [x,l] of [[5.47,2.88],[9.08,2.89]])for(const y of [13.75,18.125]){
            b.box(s*x,y,z-.092,l,.079,.438,'sa49688',.45,true)
            b.box(s*x,y+.073,z-.106,l,.04,.411,'sddc5ab')
          }
          for(const x of [3.75,7.36,11.12,14.81])
            b.box(s*x,22.05,z+.082,.529,4.787,.214,'se2c7a9',.67,true)
        }
        for(const y of [13.75,18.125])b.box(0,y,z-.1,6.4,.103,.434,band,.56,true)
        b.box(0,21.874,z+.154,w+.27,.142,.416,'se6cdb3',.78,true)
        b.box(0,22.016,z+.132,w+.41,.074,.596,'sfff1d5',.52,true)
        b.box(0,26.686,z+.157,w+.24,.112,.325,'sc4b197',.54,true)
        for(const s of [-1,1])rainpipe(b,s*15.01,z+.222,26.76,8.17)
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
          b.face(13.19,[20.116,17.808,14.978,12.674][i],z+.192,1.36,1.34,'v643927',-1,uv)
          b.face(13.16,[20.168,17.86,15.03,12.726][i],z+.27,1.36,1.34,'vffe2a5',-1,uv)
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
        if(i%2)for(let k=-1;k<=1;k++)rainpipe(b,k*22,z+.182,21.74)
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
