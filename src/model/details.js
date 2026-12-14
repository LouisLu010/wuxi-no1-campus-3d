import { PI, R, TAU, cos, sin, hypot, min, max, tint, dist } from './geometry.js'

export const brick='bb76048', red='ba54c3c', stone='sf2e0c4', band='sdbcab4', chalk='sfff1d6',
  grey='s978c82', dark='s635553', frame='n393f3c', brass='ncb9b61', ceramic='tc56042', edge='saa5137',
  paving='pd8cfc1', granite='sacaba4', metal='n646666'
export const panes=['w436677','w476373','w57747d','w6b858a','w40596b','w5a7a86','w708889','w496670']
export const signs={school:0,since:1,year:2,name:3,gym:4,library:5,exhibit:6,motto:7,lanes:8,art:9}
export const widthOf=(span,count,i)=>span*((i+.5)/count-.5)
export function four(b,w,d,callback){
  for(let i=0;i<4;i++) {
    const l=i%2?d:w
    b.at(0,0,i*R,()=>callback(l,(i%2?w:d)/2,i))
  }
}
export function sign(b,x,y,z,w,h,key,col='vfff2cb',thick=.055) {
  // Each line is typeset afresh, with a shallow extrusion. No logo artwork.
  const uv=[.002,(key+1)/10-.003,.998,(key+1)/10-.003,.998,key/10+.003,.002,key/10+.003]
  if(thick) {
    b.face(x+.025,y-.045,z,w,h,'v412f2a',-1,uv)
    b.face(x+.012,y-.018,z+thick*.5,w,h,'v96785b',-1,uv)
  }
  b.face(x,y,z+thick,w,h,col,-1,uv)
}
export function panel(b,x,y,z,w,h,n=3,color=b.pick(panes),q=.55) {
  b.face(x,y,z,w,h,color,q,[0,0,n,0,n,1,0,1])
}
export function windowBay(b,x,y,z,w,h,n=3,type=1,color=b.pick(panes)){
  const k=type===2?.115:.073
  const g=z+.028
  const line='n534e47'
  // A recessed border, dark glazing, inset upper panes and an actual projecting sill.
  b.face(x,y-.06,z+.012,w+.16,h+.16,'s534945',0)
  panel(b,x,y,g,w,h,n,color,type===0?0:.44)
  if(!type)return
  const e=g+.036
  for(const s of [-1,1]) {
    const a=x+s*(w/2+.038)
    b.box(a,y-.05,e,.093,h+.12,.112,type===2?band:line)
  }
  b.box(x,y-.12,e+.035,w+.29,k+.045,.28,type===2?stone:'scdc0ae',0,true)
  b.box(x,y+h-.038,e,w+.155,.112,.136,line)
  b.box(x,y+h*.726,e,w,.062,.072,line)
  for(let i=1;i<n;i++) b.face(x-w/2+w*i/n,y,e+.049,.048,h,frame,0)
  // A drip lip and a narrow sloping flashing under the sash.
  const l=x-w/2-.129,r=x+w/2+.129
  b.q([l,y-.009,e+.206],[r,y-.009,e+.206],[r,y+.026,e+.065],[l,y+.026,e+.065],'nb4a48d')
  b.face(x,y-.115,e+.178,w+.25,.023,'s81786d',0)
  if(type===2){
    b.box(x,y+h+.064,e,w+.33,.135,.28,stone)
    b.box(x,y-.225,e,w+.23,.101,.215,grey)
    for(const s of [-1,1])b.box(x+s*(w/2+.122),y-.12,e,.082,h+.24,.152,band)
  }
}
// Silhouette details on the eaves and brickwork: folded metal downpipes
// including the stand-offs, outlet collars and offset at the cornice.
export function rainpipe(b,x,z,top,base=.25) {
  const zinc='na99c87',clasp='n756e62'
  b.pole([x,base+.36,z],[x,top-.52,z],.079,zinc,8)
  b.pole([x,top-.52,z],[x,top-.19,z+.322],.08,zinc,8)
  b.pole([x,top-.19,z+.322],[x,top+.02,z+.322],.084,zinc,8)
  b.pole([x,base+.36,z],[x,base,z+.18],.08,zinc,8)
  for(let y=base+.48;y<top-.49;y+=3.04){
    b.cyl(x,y,z,.094,.055,clasp,8,.094,0,false)
    b.box(x,y,z-.08,.06,.044,.152,clasp)
  }
  b.cyl(x,top-.16,z+.322,.114,.23,clasp,8,.207,0,false)
}
export function doors(b,x,y,z,w,h,count=4) {
  b.box(x,y,z+.037,w+.42,h+.17,.20,'s655951',.75)
  const span=w/count
  for(let i=0;i<count;i++){
    const u=x+widthOf(w,count,i)
    panel(b,u,y+.085,z+.149,span-.08,h-.16,1,'w384f54')
    b.box(u-span*.5,y,z+.18,.083,h,.13,brass)
    b.box(u,y+h*.77,z+.176,span,.087,.12,brass)
    b.box(u,y,z+.167,span,.18,.094,'n967353')
    const dx=span*.34*(i%2?-1:1)
    b.box(u+dx,y+.79,z+.25,.039,.69,.055,'nffe1a9')
    for(const f of [.82,1.42])b.box(u+dx,y+f,z+.21,.04,.04,.12,brass)
  }
  b.box(x+w/2,y,z+.18,.08,h,.13,brass)
  b.box(x,y+h,z+.17,w+.1,.11,.15,brass)
}
export function stairs(b,x,y,z,w,count,rise=.155,depth=.34,curbs=false){
  const h=rise*count
  for(let i=0;i<count;i++){
    const a=z+depth*i
    b.face(x,y+h-(i+1)*rise,a+depth,w,rise,'sa19587',0)
    b.tile(x,y+h-rise*i,a+depth/2,w,depth,i%2?'sd9cfc0':'se3d7c7',.66)
    b.face(x,y+h-rise*i-.04,a+depth+.009,w,.041,'sf3e7d6',0)
  }
  if(curbs)for(const side of [-1,1]){
    const xx=x+side*(w/2+.14)
    const end=z+depth*count
    b.q([xx-.15,y+.19,end],[xx+.15,y+.19,end],[xx+.15,y+h+.19,z],[xx-.15,y+h+.19,z],stone,.7)
    for(const s of [-1,1]) {
      b.at(xx+s*.15,z,0,()=>{
        let a=[[0,0,0],[0,0,end-z],[0,.19,end-z],[0,h+.19,0]]
        if(s>0)a=a.reverse()
        b.q(...a,band,.5)
      },y)
    }
    b.face(xx,y,end,.3,.19,band)
  }
}
export function rails(b,x,y,z,len,h=.96,col=metal,gap=1.45,balusters=2) {
  b.box(x,y+h-.062,z,len,.081,.083,col,0,true)
  const n=Math.ceil(len/gap)
  for(let i=0;i<=n;i++)b.box(x-len/2+i*len/n,y,z,.067,h,.067,col)
  for(let i=1;i<=balusters;i++)b.face(x,y+(h-.06)*i/(balusters+1),z+.016,len,.036,col)
}
export function shaft(b,x,y,z,w,h,style=0) {
  const c=style?brick:stone
  b.box(x,y,z,w+.27,.24,w+.27,grey,.55)
  b.box(x,y+.24,z,w+.14,.13,w+.14,band)
  b.box(x,y+.37,z,w,h-.65,w,c,.82)
  b.box(x,y+h-.28,z,w+.13,.12,w+.13,band)
  b.box(x,y+h-.16,z,w+.27,.16,w+.27,stone)
}
export function hip(b,x,z,y,w,d,h,mat=ceramic,over=.72,step=.3){
  if(d>w)return b.at(x,z,R,()=>hip(b,0,0,y,d,w,h,mat,over,step))
  const W=w/2+over,D=d/2+over,l=max(.025,W-D*.86)
  const base=y+step+.09,t=base+h,cap=tint(edge,1.03)
  b.box(x,y,z,w+.43,.115,d+.43,grey,0,true)
  b.box(x,y+.1,z,W*2,step,D*2,stone,.37,true)
  b.box(x,y+step+.072,z,W*2+.08,.115,D*2+.08,'n98553e',0,true)
  b.at(x,z,0,()=>{
    for(const s of [0,PI])b.at(0,0,s,()=>{
      const a=[-W,base,D],c=[l,t,0],f=[W,base,D],e=[-l,t,0],k=[W,base,-D]
      const v=hypot(D,h)/2.8
      b.q(a,f,c,e,mat,.63,[-W/2.8,0,W/2.8,0,l/2.8,v,-l/2.8,v])
      b.q(f,k,c,c,mat,.52,[-D/2.8,0,D/2.8,0,0,v,0,v])
      for(const [p,j] of [[a,e],[f,c]])b.pole(p,j,.134,cap,6,.134,true)
      b.box(0,base+.025,D,2*W,.053,.09,'sb67357')
      b.box(0,base-.112,D+.068,2*W+.06,.132,.166,'n927767',0,true)
      for(let i=-Math.floor(W/2.02);i<=W/2.02;i++)b.box(i*2.02,base-.137,D+.068,.055,.18,.193,'n6c6153')
    })
    b.pole([-l,t+.018,0],[l,t+.018,0],.162,'sce7453',8,.162,true)
  })
}
export function turretRoof(b,x,z,y,r,h,n=8) {
  b.cyl(x,y,z,r+.1,.17,grey,n,r+.27)
  b.cyl(x,y+.17,z,r+.27,.36,stone,n,r+.38)
  b.cyl(x,y+.53,z,r+.42,.09,edge,n)
  const Rr=r+.42
  const v=hypot(Rr,h)/2.8
  for(let i=0;i<n;i++){
    const p=(j)=>[x+Rr*sin((j-.5)*TAU/n),y+.61,z+Rr*cos((j-.5)*TAU/n)]
    const a=p(i),c=p(i+1),e=[x,y+h+.61,z],s=dist(a,c)/5.6
    b.q(a,c,e,e,'tc4694e',.73,[-s,0,s,0,0,v,0,v])
    b.pole(a,e,.093,'sd4845f',6,.083)
  }
  b.cyl(x,y+h+.53,z,.19,.21,grey,12,.34)
  b.cyl(x,y+h+.74,z,.36,.18,band,12,.32)
  b.cyl(x,y+h+.92,z,.32,.18,grey,12,.12)
}
export function walkway(b,x,z,len,angle,levels=2,h=4.12,depth=3.65) {
  b.at(x,z,angle,()=>{
    const n=Math.ceil(len/6.1)
    for(let j=0;j<=n;j++)for(const s of [-1,1]) {
      shaft(b,-len/2+len*j/n,.08,s*(depth/2-.21),.42,h-.08)
    }
    for(let level=1;level<=levels;level++){
      const y=h*level
      b.box(0,y-.14,0,len,.32,depth+.18,band,.55,true)
      for(const s of [-1,1]) {
        b.at(0,0,s<0?PI:0,()=>{
          b.box(0,y+.18,depth/2-.02,len,.73,.25,brick,.6)
          b.box(0,y+.91,depth/2-.02,len,.12,.38,stone)
          rails(b,0,y+1.03,depth/2,len,.22,metal,1.8,0)
          for(let j=0;j<=n;j++)b.box(-len/2+len*j/n,y+.18,depth/2-.14,.32,h-.18,.32,stone)
        })
      }
    }
    const y=h*(levels+1)
    b.box(0,y-.23,0,len+.24,.38,depth+.61,stone,.54,true)
    b.box(0,y+.15,0,len+.25,.085,depth+.61,'s9d6c5b',.45)
  })
}
export function balcony(b,x,y,z,len,h,sections,level=1) {
  b.box(x,y,z,len,.21,2.03,band,.54,true)
  b.box(x,y+.21,z+.86,len,.68,.20,level?brick:stone,.61)
  b.box(x,y+.89,z+.87,len,.11,.31,stone)
  rails(b,x,y+1,z+.87,len,.18,frame,1.85,0)
  for(let i=0;i<=sections;i++){
    const a=x+len*(i/sections-.5)
    b.box(a,y+.21,z+.84,.3,h-.21,.36,band,.48)
  }
}
