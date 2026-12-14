import { PI, R, TAU, abs, cos, sin, min, max, tint, mix } from './geometry.js'
import { brick, grey, red, stone, band, chalk, frame, granite, metal, widthOf, sign, signs, doors, windowBay,
  stairs, rails, panel, shaft } from './details.js'
const white='mebe8dd',rail='nede6d8',line='me3ded1',teal='n589f90'
function arc(b,x,z,r,t0,t1,w=.12,n=32,y=.226,col=white){
  b.ring(x,y,z,r-w/2,r+w/2,col,n,t0,t1)
}
function net(b,w,h,spacing,col) {
  const n=Math.round(w/spacing),m=Math.round(h/spacing)
  for(let i=0;i<=n;i++)b.face((i/n-.5)*w,0,0,.016,h,col)
  for(let i=0;i<=m;i++)b.face(0,i*h/m,.001,w,.013,col)
}
function goal(b,x,z,w=7.32,h=2.44){
  const post='nfff9e3',netColor='nc6d4cb'
  b.at(x,z,x>0?-R:R,()=>{
    for(const s of [-1,1]){
      const u=s*w/2
      b.pole([u,0,0],[u,h,0],.064,post)
      b.pole([u,h,0],[u,h,-.78],.041,post)
      b.pole([u,h,-.78],[u,0,-1.74],.04,post)
      b.pole([u,0,0],[u,0,-1.76],.05,post)
      for(let k=1;k<10;k++)b.pole([u,h*k/10,0],[u,h*k/10,-1.74+.96*k/10],.009,netColor,3)
    }
    b.pole([-w/2,h,0],[w/2,h,0],.066,post,8)
    b.pole([-w/2,h,-.79],[w/2,h,-.79],.039,post,6)
    b.pole([-w/2,0,-1.74],[w/2,0,-1.74],.05,post,6)
    for(let i=1;i<39;i++){
      const p=w*i/39-w/2
      b.pole([p,h,0],[p,h,-.79],.008,netColor,3)
      b.pole([p,h,-.79],[p,0,-1.74],.009,netColor,3)
    }
    for(let k=1;k<13;k++)b.face(0,h*k/13,-1.74+.96*k/13,w,.017,netColor)
  },.21)
}
function field(b){
  for(let i=0;i<16;i++)b.tile(widthOf(111.2,16,i),.153,0,6.95,69.75,i%2?'g647744':'g6b7949',.68)
  // Football markings.
  for(const s of [-1,1]){
    b.tile(0,.214,s*33,105.13,.136,white)
    b.tile(s*52.5,.214,0,.13,66.08,white)
    for(const [w,h] of [[16.5,40.32],[5.5,18.32]]) {
      b.tile(s*(52.5-w),.215,0,.13,h,white)
      for(const t of [-1,1])b.tile(s*(52.5-w/2),.215,t*h/2,w,.13,white)
    }
    b.cyl(s*41.5,.216,0,.19,.01,white,12)
    arc(b,s*41.5,0,9.15,-s*R-.92,-s*R+.92,.12,24)
    goal(b,s*52.5,0)
    for(const t of [-1,1])b.at(s*52.5,t*33,0,()=>{
      b.pole([0,.21,0],[0,1.84,0],.024,rail,5)
      b.q([0,1.42,0],[.53,1.67,.12],[0,1.84,0],[0,1.84,0],'dc94c28')
    })
  }
  b.tile(0,.218,0,.13,66.14,white)
  b.cyl(0,.218,0,.18,.01,white,12)
  arc(b,0,0,9.15,0,TAU,.13,56)
  // The two red aprons inside the turns include warm-up markings.
  for(const s of [-1,1]){
    b.tile(65*s,.153,0,9.2,32.19,'ab0584a',.57)
    b.tile(65*s,.213,0,.12,31,'mdcbe99')
    arc(b,s*64,0,2.14,0,TAU,.09,22,.223,'mdcbe99')
  }
}
function track(b){
  const L=42.2,r=36.5,d=1.22
  // The common centre line between turns keeps the straight segments tangent.
  for(const s of [-1,1]){
    b.ring(s*L,.139,0,0,r+8*d+.86,'aa95248',74,s*R-R,s*R+R,.59)
    b.tile(0,.141,s*41.36,84.41,11.74,'ab9503e',.59)
    for(let lane=0;lane<=8;lane++){
      const k=r+lane*d
      const wd=lane===0?.152:.081
      b.tile(0,.169,s*k,2*L+.033,wd,line)
      arc(b,s*L,0,k,s*R-R,s*R+R,wd,72,.172,line)
      if(lane===8)continue
      const a=(lane*TAU*d+(s>0?0:.4))/(k+.62)
      const u=s>0?a:PI+a
      const mark=t=>[s*L+sin(u)*t,cos(u)*t]
      const m=mark(k),n=mark(k+d)
      b.path(...m,...n,.184,.101,white)
      for(let j=0;j<3;j++)b.tile(-18+j*17.21,.183,s*(k+.61),.072,.33,j===1?'mffe084':white)
      b.at(s*37.6,s*(k+.61),s>0?R:-R,()=>{
        const f=lane/8
        b.tile(0,.189,0,.82,1.12,'vfffbde',-1,[f,.897,f+.125,.897,f+.125,.803,f,.803])
      })
    }
    b.tile(s*39.1,.187,s*41.38,.16,9.78,white)
    b.tile(-s*12.36,.177,s*41.38,.081,9.78,white)
    b.tile(0,.164,s*46.79,84.5,.27,granite)
    b.ring(s*L,.16,0,46.62,46.91,granite,72,s*R-R,s*R+R)
  }
  b.tile(0,.139,0,L*2,73,'ab45d4c',.52)
  b.tile(0,.147,0,L*2,72.66,'g689351',.38)
  field(b)
}
function stands(b){
  b.at(0,-50.38,0,()=>{
    b.box(0,.08,-2.55,99.8,.32,10.56,grey,.51)
    const colors=['d448899','d4d8dba','da44335','dc89b48','d53866a']
    for(let j=0;j<5;j++){
      const x=widthOf(98,5,j)
      for(let k=0;k<7;k++) {
        const y=.36+k*.38,z=1.7-k*.92
        b.box(x,.28,z,19.49,y-.28,.93,'sbaa790',.38)
        b.box(x,y,z,17.87,.17,.49,colors[j],.51)
        b.box(x,y+.17,z-.19,17.91,.32,.1,colors[j])
        b.box(x,y+.37,z-.2,17.95,.12,.13,tint(colors[j],1.19))
        for(let i=-11;i<=11;i++)b.box(x+i*.763,y,z-.05,.046,.27,.48,grey)
      }
      rails(b,x,2.88,-4.82,19.46,1.02,metal,1.8)
    }
    for(let i=-1;i<=1;i++) {
      for(const s of [-1,1])b.pole([i*10+s*4.53,.4,-5.25],[i*10+s*4.53,6.44,-5.25],.12,metal,8)
      b.box(i*10,6.12,-2.95,10,.38,6.97,stone,.53,true)
      b.box(i*10,6.48,-2.95,10,.14,6.97,'tb95843',.4)
    }
  })
  for(const s of [-1,1])for(const t of [-1,1]) {
    b.at(71*s,46.41*t,0,()=>{
      b.cyl(0,.08,0,.4,.91,grey,10,.27)
      b.pole([0,.65,0],[0,18.68,0],.193,rail,8,.098)
      b.at(0,0,t===1?PI:0,()=>{
        b.box(0,17.51,0,3.05,1.16,.21,metal)
        for(let i=0;i<6;i++)b.box(widthOf(2.96,6,i),17.66,.11,.417,.89,.24,'efff3cf')
      })
    })
  }
}
function hoop(b,x,z,s){
  b.at(x,z,s>0?PI:0,()=>{
    b.box(0,.16,0,1.07,.31,.95,'n668f77')
    b.pole([0,.38,0],[0,3.35,0],.095,teal,8)
    b.pole([0,3.29,0],[0,3.43,1.84],.077,teal,7)
    for(const u of [-1,1]){
      b.pole([0,2.4,0],[u*.66,3.19,1.78],.051,teal,5)
      b.pole([u*.68,3.03,1.83],[0,3.86,1.83],.04,teal,5)
      b.box(u*.87,3.02,1.88,.061,1.17,.07,teal)
      b.box(u*.31,3.22,1.933,.033,.47,.044,rail)
    }
    for(const y of [3,4.16])b.box(0,y,1.88,1.8,.063,.07,teal)
    for(const y of [3.22,3.69])b.box(0,y,1.932,.65,.032,.044,rail)
    b.box(0,3.14,1.98,.21,.085,.18,'nb94427')
    b.ring(0,3.19,2.26,.209,.251,'nd8562f',16)
    for(let j=0;j<8;j++){
      const a=j*PI/4
      b.pole([.21*sin(a),3.19,2.26+.21*cos(a)],[.142*sin(a+.33),2.85,2.26+.142*cos(a+.33)],.011,rail,3)
    }
    b.ring(0,2.85,2.26,.13,.154,rail,12)
  })
}
function court(b){
  b.tile(0,.117,0,16.95,30.95,'a4e7165',.72)
  b.tile(0,.131,0,15,28,'a619582',.71)
  b.tile(0,.155,0,15.07,.085,line)
  b.ring(0,.143,0,0,1.83,'aab5844',48,0,TAU,.51)
  arc(b,0,0,1.84,0,TAU,.081,31,.197)
  for(const s of [-1,1]){
    b.tile(s*7.5,.158,0,.087,28.08,line)
    b.tile(0,.158,s*14,15.08,.085,line)
    b.tile(0,.143,s*11.1,4.9,5.79,'abf5e49',.57)
    for(const t of [-1,1]){
      b.tile(t*2.45,.163,s*11.1,.078,5.79,line)
      b.tile(t*6.59,.17,s*12.35,.08,3.33,line)
    }
    b.tile(0,.162,s*8.22,4.91,.083,line)
    arc(b,0,s*8.22,1.8,0,TAU,.073,28,.194)
    arc(b,0,s*12.36,6.78,s===1?R+.23:-R+.23,s===1?PI+R-.23:R-.23,.079,37,.19)
    hoop(b,0,s*14.59,s)
  }
}
export function athletics(b){
  b.section('track',0,.75)
  b.at(-5,-119.8,0,()=>{track(b);stands(b)})
  b.section('basketball',0,.8)
  for(let j=0;j<6;j++){
    const x=widthOf(107.1,6,j)
    b.at(x,-55.92,0,court.bind(null,b))
  }
  // Small practice courts beside the arts wing.
  for(const x of [-119,-98]) b.at(x,-92.1,0,()=>{
    b.tile(0,.14,0,20.72,34.67,'a529184',.62)
    b.tile(0,.151,0,10.96,23.78,'a578798',.6)
    for(const s of [1,-1]){
      for(const d of [4.12,5.48])b.tile(s*d,.17,0,.092,23.85,white)
      b.tile(0,.177,s*11.87,11,.092,white)
      b.tile(0,.177,s*6.44,8.29,.091,white)
      b.box(s*6.13,.17,0,.096,1.07,.096,rail)
    }
    b.tile(0,.179,0,.091,12.96,white)
    b.box(0,1.17,0,12.34,.074,.05,white)
    b.at(0,0,0,()=>net(b,12.21,.99,.21,'n526763'),.18)
  })
}

export function gym(b){
  b.section('wave-gym',0,.91)
  // The wave runs east–west. Its glass end faces the basketball courts.
  b.at(101,-63,-R,()=>{
    const w=46,d=43
    const wave=x=>22.35+3.27*cos((x+12.5)*.116)+.017*x
    const W=29.77,D=d/2+3.18
    const strips=54
    for(let i=0;i<strips;i++){
      const a=-W+2*W*i/strips,c=-W+2*W*(i+1)/strips,ya=wave(a),yc=wave(c)
      const uv=[a/2.8,0,c/2.8,0,c/2.8,2*D/2.8,a/2.8,2*D/2.8]
      b.q([a,ya,D],[c,yc,D],[c,yc,-D],[a,ya,-D],'tb9543f',.57,uv)
      b.q([a,ya-.89,-D],[c,yc-.89,-D],[c,yc-.89,D],[a,ya-.89,D],'sbaa986',.57,uv)
      // Fascia folds and the warm metallic panel grid under the eaves.
      b.pole([a,ya-.902,-D],[a,ya-.902,D],.013,'n706959',4)
      for(const s of [-1,1]) {
        for(let j=1;j<=4;j++)b.pole([a,ya-.898,s*(D-.87*j)],[c,yc-.898,s*(D-.87*j)],.013,'n776e59',4)
        b.box(a,ya-.89,s*(D+.013),.025,.88,.028,'n877e69')
        b.pole([a,ya-.888,s*D],[c,yc-.888,s*D],.028,'n7e745f',4)
        let list=[[a,ya-.89,s*D],[c,yc-.89,s*D],[c,yc,s*D],[a,ya,s*D]]
        if(s<0)list=[list[1],list[0],list[3],list[2]]
        b.q(...list,band,.69)
      }
      if(i%2===0)b.pole([a,ya+.02,D],[a,ya+.02,-D],.057,'sc16c58',4)
    }
    for(const s of [-1,1]){
      b.box(s*W,wave(s*W)-.91,0,.11,.91,D*2,stone,.41)
      b.box(s*w/2,.14,0,.68,wave(s*w/2)-1.01,d,red,.66)
      b.at(w/2*s,0,s*R,()=>{
        const top=wave(s*w/2)-1.13
        for(let j=0;j<6;j++) {
          const x=widthOf(d-1.34,6,j)
          if(j%2===1){
            for(let k=0;k<4;k++)panel(b,x,1.2+k*(top-2)/4,.39,5.15,(top-2)/4,4,'w566f7b')
          }
          b.box(x-3.41,.24,.52,.67,top-.24,1.26,band,.65)
        }
        for(let j=0;j<4;j++){
          const x=widthOf(d-1.6,4,j)
          b.pole([x,.12,4.24],[x,top-1.71,4.24],.31,'n5d625e',10,.22)
          b.pole([x,top-2.17,4.24],[x,top+.65,6.42],.074,metal,6)
        }
        b.box(0,.2,.86,d,1.63,.74,stone,.48)
      })
      b.at(0,s*d/2,s>0?0:PI,()=>{
        b.box(0,.08,0,w+.66,1.91,1.47,band,.62)
        b.box(0,5.94,0,w+.66,.68,1.37,stone,.62)
        const segments=48
        for(let j=0;j<segments;j++){
          const a=-w/2+j*w/segments,c=a+w/segments
          const ya=wave(a*s)-1.11,yc=wave(c*s)-1.11
          const solid=s<0 && j>=10 && j<39
          const z=solid?.245:0
          b.q([a,6.13,z],[c,6.13,z],[c,yc,z],[a,ya,z],solid?brick:'w4c6772',.66,
            solid?[a/3.2,0,c/3.2,0,c/3.2,(yc-6.13)/3.2,a/3.2,(ya-6.13)/3.2]:[0,0,1,0,1,(yc-6.13)/1.34,0,(ya-6.13)/1.34])
          if(!solid) {
            for(let k=7.4;k<min(ya,yc);k+=1.31)b.box((a+c)/2,k,.04,c-a,.069,.13,frame)
            b.box(a,6.27,.073,.085,ya-6.23,.16,frame)
          }
          b.q([a,ya-.51,.19],[c,yc-.51,.19],[c,yc,.19],[a,ya,.19],band)
        }
        for(let j=0;j<=6;j++) {
          const x=-w/2+w*j/6
          if(s>0||j===0||j===6)b.box(x,.18,.36,.61,wave(x*s)-1.37,1.04,band,.66)
          b.box(x,1.74,.26,.64,4.33,.98,stone)
          if(s>0){
            for(const y of [6.67,11.9,17.16]){
              b.box(x,y,.923,.69,.047,.028,'saba091')
              b.box(x,y,.94,.027,.252,.027,'nc0b395')
            }
          }
          if(j<6) {
            const u=x+w/12
            if(j===2||j===3)doors(b,u,1.77,.35,6.85,3.84,4)
            else windowBay(b,u,2.11,.36,6.76,3.35,5,1)
          }
        }
        if(s<0)sign(b,0,13.5,.34,17.91,1.847,signs.gym,'vf5efe1',.129)
        b.box(0,.1,1.58,16.38,1.72,2.7,band,.6)
        stairs(b,0,.16,2.91,10.14,10,.166,.338,true)
        for(const side of [-1,1]){
          b.pole([side*5,2.82,2.69],[side*5,1.22,6.25],.057,rail)
          for(let i=0;i<6;i++)b.box(side*5,1.91-i*.31,2.69+i*.71,.053,.94,.057,rail)
        }
      })
    }
  })
}
