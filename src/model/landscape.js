import { PI, R, TAU, cos, sin, abs, min, max, hypot, normalized, mix, tint } from './geometry.js'
import { band, stone, brick, red, grey, frame, metal, paving, granite, widthOf, rails } from './details.js'

const curb='sb8afa1', road='a74716d', path='pc0b8b1', darkLine='s7f7971', sun='g8da553'
export function pavement(b,x,z,w,d,col,y=.064,quality=.65){
  // Keep paving courses aligned across patches and keep lightmap rectangles small.
  const m=Math.ceil(w/26),n=Math.ceil(d/26),s=col[0]==='p'?4.8:6
  for(let j=0;j<m;j++)for(let i=0;i<n;i++){
    const X=x+widthOf(w,m,j),Z=z+widthOf(d,n,i)
    const l=(X-w/(m*2))/s,r=(X+w/(m*2))/s,t=(-Z+d/(n*2))/s,f=(-Z-d/(n*2))/s
    b.tile(X,y,Z,w/m,d/n,col,quality,[l,f,r,f,r,t,l,t])
  }
}
function avenue(b,x,z,w,d,angle=0){
  b.at(x,z,angle,()=>{
    pavement(b,0,0,w,d,road,.044,.69)
    for(const s of [-1,1]) {
      b.box((w/2+.13)*s,.021,0,.28,.15,d,curb)
      pavement(b,(w/2+1.05)*s,0,1.74,d,'pbfbaac',.12,.56)
    }
  })
}
function campusRoads(b) {
  b.section('walkways',0,.9)
  pavement(b,-5,-12,284,320,'g799258',-.016,.54)
  for(const [x,z,w,d] of [[-24,60,7,125],[24,60,7,125],[-88,13,6.4,208],[-121,-8,7,70],
    [-36,-14,5.66,60],[40.33,-9,6.63,96],[76,10,6.5,94],[127.9,.6,6.8,243],[-143.3,0,5.5,234]])avenue(b,x,z,w,d)
  for(const [x,z,w,d] of [[-57,114,5.6,168],[73,127.6,5.8,111],[-3,29.44,6,83],[49,40.71,5,42],
    [-87,36.65,5.13,72],[-7,-40.96,5.19,123],[94,-42.03,6.18,64],[-65,-66.68,5,56]])avenue(b,x,z,w,d,R)
  pavement(b,0,107.24,63,27.2,path,.129,1.2)
  pavement(b,0,35.81,55.48,32.67,'pd6cfc2',.124,1.08)
  pavement(b,0,124.8,44.71,12.66,'paaa59d',.127,1.29)
  for(const s of [-1,1]){
    pavement(b,10.29*s,123.46,5.02,11.12,'g648439',.162,.91)
    for(const x of [7.14,13.45]){
      b.tile(s*x,.159,124.27,.258,12.41,'s726f6a',.47)
      b.tile(s*x,.17,129.197,.452,.668,'n4b4e49')
      for(let k=0;k<10;k++)b.tile(s*x,.175,128.91+k*.065,.411,.023,'n827d75')
    }
    for(let j=0;j<4;j++)b.tile(s*4.61,.158,119.68+j*3.15,5.7,.164,'s988f86',.56)
    // The drain slots under the pavement edging are visible from the gate.
    for(const z of [131.31,149.38])for(let i=0;i<5;i++){
      const x=s*(5.82+6.12*i)
      b.tile(x,.126,z,1.25,.279,'n444945',.41)
      for(let j=-9;j<=9;j++)b.tile(x+j*.063,.135,z,.029,.266,'n817f79',0)
    }
    pavement(b,s*31.54,71.3,6.23,82,path,.096,.68)
    pavement(b,s*21,73,4.13,41.87,'pb3a48f',.132,.71)
    b.box(s*18.94,.053,73,.24,.21,44,'sa39982')
    for(let i=0;i<9;i++) b.box(s*22.95,.084,52+i*4.78,.21,.12,4.79,curb)
  }
  for(const [x,z,w,d] of [[-52,103.45,48,14],[-41,73,15,43],[-52,31.98,37.11,13.43],
   [62.25,19.75,29.19,33.89],[78.42,77,32.97,9.86],[87.45,38.2,6.86,66],
   [87.6,109.7,6.56,44.22],[104.56,77,45.65,6.61],[-82,88.98,15.35,30.12],[-119,57.1,46.1,32],
   [42.6,-8,8.4,58.74],[-13,-56.54,155,31.47],[88.9,-70.8,59.87,65],[37,12.42,18,7.78],[-43.48,9.16,22.07,8.74],
   [-114.62,-75.71,54.16,11.2],[1.13,-120,188.45,98.19],[-101.91,33.1,27.93,15.53],[0,10.19,40.26,25.51]])pavement(b,x,z,w,d,'pc4bca9',.078,.6)
  for(const s of [-1,1]) {
    b.box(87.61+s*3.34,.006,42,.26,.19,41,curb)
    b.box(87.61+s*3.34,.015,108,.26,.2,31,curb)
    b.box(70,.025,77+s*5.05,5.1,.17,.24,curb)
    b.box(116,.025,77+s*3.46,21,.18,.24,curb)
  }
  for(let i=-4;i<=4;i++){
    for(const [z,len] of [[106.28,25.04],[35.12,28.54]]){
      b.tile(i*6.76,.142,z,.32,len,darkLine,.75)
      for(const a of [-1,1])b.tile(i*6.76+a*.36,.146,z,.054,len,'s8e8478')
    }
  }
  for(const y of [95.1,100.84,107,113.05,21.36,27.16,33.53,39.73,45.88,51.61]){
    b.tile(0,.15,y,55,.32,darkLine,.72)
    for(let i=-4;i<=4;i++)b.tile(6.76*i,.157,y,.88,.88,'s736c64',.7)
  }
  for(const s of [-1,1]){
    b.box(s*17.61,.119,33.55,.14,.083,27,'s827165')
    b.box(s*17.97,.13,33.55,.157,.083,27,'sb6a084')
    for(const z of [98,110,30.26,42.9])for(const x of [3.31,16.99]){
      b.tile(s*x,.162,z,.68,.68,'s9a8469',.6)
      b.tile(s*x,.17,z,.46,.46,stone)
    }
  }
  pavement(b,0,73.75,37.64,40.32,'g849749',.102,1.08)
  b.box(0,.061,53.53,37.9,.18,.32,band)
  b.box(0,.061,93.66,37.9,.17,.4,band)
}
function hedge(b,points,w,h,c) {
  const p=points
  const verts=[]
  for(let i=0;i<p.length;i++) {
    const a=p[max(0,i-1)],d=p[min(i+1,p.length-1)]
    const dx=d[0]-a[0],dz=d[1]-a[1],l=hypot(dx,dz)||1
    const u=dz/l*w*.5,v=-dx/l*w*.5
    const x=p[i][0],z=p[i][1],t=b.rnd(-.036,.036)+h
    verts.push([[x-u,.12,z-v],[x-u,t,z-v],[x+u,t,z+v],[x+u,.12,z+v]])
  }
  for(let i=1;i<p.length;i++){
    const [a,k,l,d]=verts[i-1], [g,j,m,n]=verts[i]
    b.q(a,g,j,k,tint(c,.92),.65)
    b.q(k,j,m,l,tint(c,b.rnd(.96,1.04)),.77)
    b.q(d,l,m,n,tint(c,.86),.59)
  }
}
function beds(b){
  b.section('parterre')
  for(const s of [-1,1]){
    let p=[],v=[],l=[]
    for(let j=0;j<=50;j++){
      const a=j*PI/25
      // Parterres here follow the sweep of the hedges in the westward and eastward photos.
      p.push([s*(9.15+7.65*cos(a)+1.14*sin(2*a)),72.93+13.51*sin(a)-1.5*cos(3*a)])
      v.push([s*(9.42+4.76*cos(a)+1.42*sin(2*a)),71.67+6.82*sin(a)+.95*sin(3*a)])
      l.push([s*(10.11+4.94*cos(a)),82.99+2.28*sin(a)])
    }
    hedge(b,p,1.14,.81,'h506a2d')
    hedge(b,v,1.92,.59,s<0?'ha6aa42':'h8c8839')
    hedge(b,l,.88,.65,'h805035')
    for(const x of [6,14])b.box(x*s,.16,55.74,6.65,.59,2.41,'h8d9b36',.82)
    b.box(s*16.8,.14,90,3.3,.7,5.27,'h718438',.8)
    b.box(s*9.47,.14,92.06,6.01,.75,2.11,'h94a044',.8)
    hedge(b,Array.from({length:26},(_,j)=>[s*(.47+j*.61),60.9+1.81*sin(.32*j)]),1.37,.92,'h813f32')
    b.box(s*17.96,.16,72.7,.86,.78,34.56,'h637a30',.6)
  }
  hedge(b,Array.from({length:46},(_,j)=>[-16+j*.71,74.21+3.04*sin(j*.22)]),1.02,.98,'h526428')
  for(let i=0;i<16;i++) {
    const x=widthOf(30,16,i)
    b.box(x,.14,88.17,1.92,.59,1.61,i%2?'h728638':'h7f9140',.69)
  }
}
function lamp(b,x,z,a=0,kind=0){
  const h=kind?7.45:4.21
  b.at(x,z,a,()=>{
    b.cyl(0,.103,0,.26,.24,grey,8,.24)
    b.cyl(0,.343,0,.177,.42,metal,7,.114)
    b.pole([0,.74,0],[0,h,0],.089,'n566461',6,.056)
    if(kind){
      b.pole([0,h-.62,0],[0,h+.27,2.16],.063,'n778585',5)
      b.box(0,h+.24,2.45,.47,.11,.89,metal,0,true)
      b.box(0,h+.2,2.46,.38,.052,.79,'effe7b3',0,true)
    }else{
      b.cyl(0,h-.33,0,.14,.44,'effefc0',8,.23)
      b.cyl(0,h+.11,0,.33,.14,metal,8,.074)
      b.box(0,h+.39,0,.96,.084,.7,'n4a585c',0,true)
      b.tile(0,h+.48,0,.84,.61,'w394d5a',0)
    }
  })
}
function seat(b,x,z,a) {
  b.at(x,z,a,()=>{
    for(const u of [-.88,.88])b.box(u,.12,0,.17,.38,.63,metal)
    for(let i=0;i<5;i++)b.box(0,.5,-.25+.13*i,2.41,.067,.108,'k99613a')
    for(const u of [-.89,.89])b.box(u,.53,-.28,.07,.49,.09,frame)
    for(let i=0;i<3;i++)b.box(0,.64+.14*i,-.22,2.41,.121,.083,'k98603b')
  })
}
function fence(b,x,z,len,a) {
  b.at(x,z,a,()=>{
    b.box(0,.01,0,len,.46,.43,'s9f9485',.46)
    b.box(0,.47,0,len,.15,.51,stone)
    for(const h of [.71,1.73,1.98])b.box(0,h,0,len,.054,.057,'n464f46')
    const n=Math.round(len/5.71)
    for(let j=0;j<=n;j++){
      const p=len*(j/n-.5)
      b.box(p,.16,0,.5,2.01,.55,brick,.51)
      b.box(p,2.17,0,.68,.16,.66,stone)
      b.box(p,2.33,0,.56,.09,.57,grey)
    }
    const count=Math.ceil(len/.27)
    for(let i=0;i<count;i++){
      const p=widthOf(len,count,i)
      b.face(p,.6,0,.037,1.52,'n374a41')
    }
  })
}
function furniture(b){
  b.section('street-furniture',1,.66)
  for(const s of [-1,1]){
    for(let j=0;j<6;j++)lamp(b,s*20.05,58.02+6.57*j,s*R)
    for(const z of [28.1,46.21,99.62,111.38])lamp(b,26.5*s,z)
    for(const z of [65.58,82.02])seat(b,s*19.68,z,s*R)
    for(const x of [71.12,77.42,104.19])lamp(b,x,77+4.28*s,R)
    for(const z of [48,61.23,94.08,109.74])lamp(b,87+s*3.11,z,R)
    for(const z of [57.16,101.22])seat(b,87+s*3.24,z,-s*R)
    for(let i=-3;i<4;i++)lamp(b,37*s,12+i*13.88)
  }
  fence(b,36.73,116,15.92,0)
  fence(b,97.31,121.64,72.6,0)
  fence(b,-86.91,116,115.58,0)
  fence(b,133.6,-20.66,273.61,R)
  fence(b,-146.61,-20.66,273.61,R)
  for(let i=-6;i<=6;i++) {
    if(i)lamp(b,i*23,132,0,1)
    lamp(b,134.84,i*23,PI*.5,1)
  }
}
export function outdoors(b) {
  campusRoads(b)
  beds(b)
  furniture(b)
}
function bank(b,z,s){
  // Use segmented quays instead of a 978-unit stretched texture.
  for(let i=-24;i<=24;i++){
    const x=i*19.95
    b.box(x,-3.7,z,19.95,3.85,3.71,'j857d6a',-1)
    b.box(x,.15,z,19.95,.206,3.95,'ja99e8d',-1)
    b.box(x,-.29,z+s*1.83,19.95,.071,.177,'j716b5d',-1)
    for(let j=-2;j<=2;j++) {
      const a=x+j*3.99
      b.box(a,-1.45,z+s*1.856,.038,1.583,.023,'s6d675c',-1)
      b.box(a,.148,z+s*1.52,.021,.227,.921,'s746c60',-1)
      b.box(a,-1.517,z+s*1.832,3.98,.348,.113,'s534f3c',-1)
    }
  }
  for(let j=-7;j<7;j++){
    rails(b,j*23+11.5,.38,z+s*.91,23,1.02,'nbeb8a8',2.31,2)
    for(let i=0;i<5;i++) {
      const x=j*23+i*4.6
      b.box(x,.31,z+s*.91,.32,1.25,.32,band)
      b.box(x,1.56,z+s*.91,.41,.13,.41,stone)
    }
  }
}
// One anonymous low-riding river freighter, for scale only. Its silhouette
// and stacks of hatch covers are generic; not the identity of a real ship.
function barge(b,x,z,heading) {
  b.at(x,z,heading,()=>{
    const hull='s49514e',trim='n253938',top='n8e826e',cabin='scec5af'
    const sides=[[-19.6,2.06,.34],[-16.9,3.35,.18],[-13.63,3.43,.14],
      [12.1,3.43,.14],[16.47,3.12,.36],[19.81,1.91,.69],[20.68,.02,.73]]
    for(const s of [-1,1])for(let j=1;j<sides.length;j++){
      const [a,r,h]=sides[j-1],[c,v,u]=sides[j]
      let q=[[a,-1.73,s*r],[c,-1.73,s*v],[c,u,s*v],[a,h,s*r]]
      b.q(...(s<0?q.reverse():q),hull,-1)
      b.q([a,h,s*r],[c,u,s*v],[c,u,0],[a,h,0],top,-1)
      for(const y of [0,-.72])
        b.pole([a,h+y,s*r],[c,u+y,s*v],.103,y?trim:'n18564e',6)
      b.pole([a,h-.52,s*r],[c,u-.52,s*v],.031,'nbc5b3a',4)
    }
    b.box(-19.67,-1.68,0,.21,2.03,4.13,trim)
    for(let j=0;j<16;j++){
      const a=-10.5+j*1.52
      b.box(a,.171,0,1.46,.859,5.27,'s717b76')
      b.box(a,.994,0,1.48,.13,5.44,j%5?'s708888':'s6c8584')
      for(const t of [-1,1]){
        b.box(a,.17,t*2.69,.086,.85,.109,trim)
        if(j%3===1)b.box(a,.12,t*3.27,.048,.66,.059,'nacaea6')
      }
    }
    for(const t of [-1,1]){
      b.box(.38,.78,t*3.29,23.36,.036,.059,'n97998a')
      for(let j=0;j<9;j++)b.box(-13.67+j*3.55,-.59,t*3.38,.336,.82,.323,'n283433')
    }
    b.box(-15.35,.164,0,6.3,1.9,5.66,cabin)
    b.box(-14.68,2.064,0,3.51,1.49,4.62,cabin)
    b.box(-14.68,3.51,0,3.97,.213,4.87,'n2a625f')
    for(const s of [-1,1]){
      for(let i=-2;i<=2;i++)b.box(-15.4+.98*i,1.18,s*2.85,.87,.581,.054,'n28403f')
      for(let i=-1;i<=1;i++)b.box(-14.68+1.05*i,2.46,s*2.345,.88,.817,.062,'n1e3b40')
    }
    b.pole([-14.66,3.68,.01],[-14.66,5.28,.01],.047,top)
    b.pole([-14.66,4.71,-.86],[-14.66,4.71,.86],.061,cabin)
    b.box(-17.74,2.09,.18,.69,1.32,.55,trim)
    b.box(-17.74,3.41,.18,.721,.216,.62,'nd0754e')
  })
}
function bridge(b){
  b.at(154,186,R,()=>{
    for(let j=-12;j<=12;j++){
      const x=widthOf(414,25,j+12),h=4.52*cos(x/215*PI*.5)+.18
      b.box(x,h-1.15,0,16.65,1.18,21.34,'s908476',-1)
      b.tile(x,h+.045,0,16.65,19.63,'a726c61',-1)
      for(const s of [-1,1]) {
        b.box(x,h+.064,10.5*s,16.65,.53,.36,band)
        b.box(x,h+.89,10.5*s,16.68,.12,.26,red)
        b.tile(x,h+.085,4.78*s,7.25,.11,stone)
        b.box(x,h+.43,10.5*s,.22,.46,.18,stone)
      }
      if(j%3===0)b.box(x,-3.41,0,3.09,h+2.39,17.92,'s858074',-1)
      b.tile(x,h+.078,0,16.65,.16,'mffce73',-1)
    }
  })
}
export function waterways(b) {
  b.section('canal',0,.58)
  pavement(b,0,140.51,414,17.35,'a676b6a',.057,.54)
  for(const z of [126.3,154.66])pavement(b,0,z,414,11.72,'pccbeab',.086,.52)
  for(const s of [-1,1]){
    b.box(0,.09,140.51+8.56*s,414,.12,.29,curb)
    b.tile(0,.087,140.51+.16*s,414,.12,'me2bd64',0)
    for(let i=-17;i<=17;i++)b.tile(i*10.37,.085,140.51+s*4.46,4.67,.11,'mf6edce',0)
  }
  for(let i=-6;i<=6;i++)b.tile(i*.817,.107,140.51,.41,15.41,'mccc9bd',.52)
  b.section('riverfront',0,-1)
  bank(b,159.45,1); bank(b,235.3,-1)
  b.tile(0,-1.37,197.21,2100,74.99,'u4a7c77',-1)
  b.tile(0,-.04,246,1470,22,'g708548',-1)
  b.tile(0,-.022,270,1470,26,'a73736a',-1)
  b.tile(0,-.06,536,2100,515,'g799064',-1)
  b.tile(0,-.24,-397,2100,1105,'g83965f',-1)
  b.tile(149,-.028,0,23,330,'a7a7369',-1)
  b.tile(-157,-.03,0,19,336,'a797872',-1)
  b.tile(0,-.045,-187,638,17.5,'a737473',-1)
  // Continue the carriageway from the canal bridge to the far corner.
  for(const side of [-1,1]){
    b.tile(154+side*.14,.017,-98.27,.103,211.84,'md9b565',-1)
    b.box(154+side*10.41,-.025,-98.27,.182,.326,211.84,'saaa393',-1)
    for(let j=0;j<19;j++)b.tile(154+side*4.78,.019,2.81-j*11.29,.119,4.94,'mdad3be',-1)
  }
  for(let j=-5;j<=5;j++)b.tile(154,.042,-172.4+.886*j,18.24,.429,'md9d3c8',-1)
  barge(b,26.94,212.33,-.018)
  bridge(b)
}
