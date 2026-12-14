import { PI, R, TAU, cos, sin, max, min, mix, normalized, tint } from './geometry.js'

// The crown is made of small angled sprays, with radial normals across several
// layers. Sprays are cut out in the shader, so branches remain visible up close.
const summer=['l6f8939','l567945','l839947','l5d793b','l8da349','l70923c','l76903b','l637b40','l4f7943']
const deep=['l3c7347','l4f7337','l446b36','l567338']
const amber=['lc88a34','ld3a839','ld38e42','la36929']
const flowering=['fe7a5a1','ff3c7b7','fd5878a','feea495']
function spray(b,x,y,z,r,h,a,tilt,col,n,level=0) {
  const u=[cos(a)*r,0,-sin(a)*r],v=[sin(a)*sin(tilt)*h,cos(tilt)*h,cos(a)*sin(tilt)*h]
  const pt=(s,t)=>[x+s*u[0]+t*v[0],y+v[1]*t,z+s*u[2]+v[2]*t]
  const uv=[0,0,1,0,1,1,0,1]
  const corner=(s,t)=>normalized([n[0]+(u[0]*s+v[0]*t)*.45/r,n[1]+t*.43,n[2]+(u[2]*s+v[2]*t)*.45/r])
  b.q(pt(-1,-1),pt(1,-1),pt(1,1),pt(-1,1),col,level,uv,[corner(-1,-1),corner(1,-1),corner(1,1),corner(-1,1)])
}
function crown(b,x,y,z,r,h,col,n,far=false) {
  const a0=b.rnd(0,TAU)
  for(let j=0;j<n;j++) {
    const a=a0+j*2.39996, elev=b.rnd(-.56,.95), rad=b.rnd(.18,.77)
    const f=rad*Math.sqrt(1-elev*elev)
    const nx=sin(a)*f,nz=cos(a)*f
    const Y=y+elev*h*.73
    const sc=far?b.rnd(.65,.94):b.rnd(.59,.97)
    const k=col[0]==='f'?1.21:1
    const variation=tint(col,b.rnd(.84,1.12)*(.98+elev*.14))
    const direction=normalized([nx,elev*.76+.35,nz])
    spray(b,x+nx*r,Y,z+nz*r,r*sc*k,h*sc*b.rnd(.81,1.22)*k,a+b.rnd(-.72,.72),
      j%4===0?b.rnd(.9,1.69):b.rnd(-1.21,1.21),variation,direction,far?-1:0)
  }
  // Tilted upper decks keep the canopy full when seen from a high angle.
  for(let j=0;j<(far?2:4);j++){
    spray(b,x,y+h*(.21+.16*j),z,r*(1.06-.089*j),r*.93,a0+j*1.63,R+b.rnd(-.36,.32),
      tint(col,1+j*.044),[0,1,0],far?-1:0)
  }
}
export function tree(b,x,z,h,r,col,mode=1,y=0){
  if(!col)col=b.pick(summer)
  const t=h*.035,bark=b.pick(['k675036','k594834','k725f47','k776249','k554435'])
  const dx=b.rnd(-.44,.44)*r*.27,dz=b.rnd(-.44,.44)*r*.26
  const point=[x+dx,y+h*.38,z+dz]
  const center=[x+dx*.74,y+h*.65,z+dz*.84]
  const tall=mode===3
  b.pole([x,y-.14,z],point,t*.81,bark,mode?7:4,t*.54)
  if(mode===0){
    crown(b,...center,r,h*.32,col,9,true)
    return
  }
  b.pole(point,center,t*.55,bark,6,t*.23)
  const count=mode===2?7:5
  const a0=b.rnd(0,TAU)
  for(let i=0;i<count;i++){
    const a=a0+TAU*i/count,st=b.rnd(.57,.93),rise=b.rnd(.49,.79)
    const X=x+dx+sin(a)*r*st,Z=z+dz+cos(a)*r*st
    const low=[mix(X,x,.53),y+h*b.rnd(.38,.49),mix(Z,z,.53)]
    const end=[X,y+h*rise,Z]
    b.pole([point[0],point[1]-.24,point[2]],low,t*.36,bark,5,t*.29)
    b.pole(low,end,t*.29,bark,5,t*.13)
    if(mode===2) {
      const v=[X+.33*r*cos(a),y+h*(rise+.12),Z-.33*r*sin(a)]
      b.pole(low,v,t*.22,bark,4,t*.058)
    }
    const scale=b.rnd(.48,.72)
    crown(b,end[0],end[1]+h*.021,end[2],r*scale,h*.167,tint(col,b.rnd(.83,1.11)),mode===2?9:5)
  }
  crown(b,center[0],y+h*.786,center[2],r*.88,tall?h*.298:h*.263,tint(col,1.09),mode===2?18:11)
}
function shrub(b,x,z,w,h,col,y=0){
  const c=col||b.pick(deep)
  crown(b,x,y+h*.51,z,w,h*.53,c,6,false)
}
export function gardens(b){
  b.section('gate-groves')
  for(const s of [-1,1]){
    for(let j=0;j<6;j++){
      const z=54.3+j*7.79
      tree(b,s*b.rnd(21.07,21.91),z,b.rnd(8.61,12.41),b.rnd(3.42,4.81),null,2)
      tree(b,s*b.rnd(28.61,31.34),z+3.13,b.rnd(8.96,15.23),b.rnd(3.8,5.33),b.pick(deep),1)
    }
    for(let j=0;j<7;j++){
      shrub(b,s*b.rnd(15.71,18.61),57+j*5.24,b.rnd(.71,1.45),b.rnd(1.31,2.25))
      shrub(b,s*b.rnd(20.36,21.14),57+j*5.24,b.rnd(.71,1.62),b.rnd(.81,1.46))
    }
    tree(b,s*15.31,58.54,6.5,2.61,b.pick(flowering),2)
    tree(b,s*16.1,87.14,5.17,2.24,b.pick(flowering),2)
    for(let j=0;j<6;j++)shrub(b,5.1*s+b.rnd(-1.21,1.22),b.rnd(89.31,92.47),1.13,b.rnd(.81,1.28))
    for(let j=0;j<10;j++)shrub(b,(5+j*1.48)*s,93.31,1.01,b.rnd(.39,.69),j%3===2?'fc88163':'la9af4a')
    for(let j=0;j<4;j++){
      tree(b,s*31.67,98.34+j*6.73,b.rnd(9.41,13.44),b.rnd(3.6,5.14),null,2)
      tree(b,s*34.38,51-j*7.03,b.rnd(7.56,13.04),b.rnd(3.9,5.24),null,1)
    }
    for(let j=0;j<4;j++){
      tree(b,s*29.73,24.68+j*5.63,b.rnd(8.22,12.82),b.rnd(3.2,5.26),b.pick(deep),1)
      shrub(b,s*26.61,26.35+j*5.37,1.7,1.75)
    }
    for(let j=0;j<8;j++)shrub(b,s*17.47,3.71+j*1.73,1.49,b.rnd(.74,1.36),b.pick(summer),8.75)
    for(let j=0;j<10;j++)shrub(b,(9.1+j%3)*s,120+j*.97,1.32,.76,b.pick(deep))
    tree(b,s*18.43,122.13,b.rnd(6.66,8.53),3.51,b.pick(summer),1)
    tree(b,s*32.54,125.71,9.36,3.53,null,1)
  }
  b.section('pond-garden')
  for(const s of [-1,1]){
    for(let j=0;j<4;j++){
      tree(b,b.rnd(66.62,70.58),77+s*(11.46+j*8.12),b.rnd(7.28,11.3),b.rnd(3.03,4.66),null,2)
      tree(b,b.rnd(79.02,82.46),77+s*(17.66+j*7.44),b.rnd(8.62,13.66),b.rnd(3.88,5.37),j===1?b.pick(amber):null,1)
      tree(b,b.rnd(95.75,99.74),77+s*(17.21+j*7.71),b.rnd(9.79,16.34),b.rnd(3.75,5.64),null,1)
      tree(b,b.rnd(105.33,114.1),77+s*(11.11+j*7.71),b.rnd(11.12,16.34),b.rnd(4.23,6.23),null,1)
      tree(b,b.rnd(37.84,41.81),77+s*(5.31+j*9.36),b.rnd(8.2,14.66),b.rnd(3.81,5.34),j%2?b.pick(deep):null,1)
    }
    tree(b,72.38,77+s*15.28,5.28,2.41,s<0?'fefa6a0':'fd67d75',1)
    tree(b,101.61,77+s*13.41,9.69,4.51,b.pick(summer),2)
    for(let j=0;j<18;j++){
      shrub(b,b.rnd(63.1,70.7),77+s*b.rnd(6.6,38.8),b.rnd(.64,1.55),b.rnd(.8,2.05),b.pick(deep))
    }
    for(let j=0;j<8;j++)shrub(b,77.13+j*2.82,77+s*b.rnd(16.2,20.54),1.37,b.rnd(.47,1.53))
  }
  for(let j=0;j<17;j++){
    const a=j*2.39996
    shrub(b,86.97+2.35*sin(a),77+2.61*cos(a),b.rnd(.51,1.26),b.rnd(.73,1.56),b.pick(summer),.53)
  }
  b.section('south-grounds')
  for(let k=0;k<3;k++)for(let i=0;i<11;i++) {
    const x=86+k*13.4+b.rnd(-3.33,3.32)
    const z=-33+i*5.19+b.rnd(-3.16,2.81)
    tree(b,x,z,b.rnd(8.35,14.41),b.rnd(3.37,5.28),k===2?b.pick(amber):null,i%3===0?1:0)
  }
  for(let j=0;j<21;j++)tree(b,124+b.rnd(-1.51,1.41),-98+j*10.6,b.rnd(9.53,15.69),b.rnd(3.45,5.62),j%5===1?b.pick(amber):null,j%3?1:0)
  for(let j=0;j<7;j++){
    tree(b,44.21,1.83+j*4.6,b.rnd(6.36,10.71),b.rnd(2.54,3.51),null,1)
    tree(b,-52.16,-7.46+j*5.77,b.rnd(7.41,11.51),b.rnd(2.77,3.88),null,1)
  }
  b.section('outer-groves')
  for(let j=0;j<12;j++){
    tree(b,-84.89,46.67+j*5.54,b.rnd(9.31,12.96),b.rnd(3.38,4.19),j%4===0?b.pick(amber):null,1)
    tree(b,-94.36,-43.51+j*7.09,b.rnd(8.71,12.8),b.rnd(3.2,5.22),null,j%2)
    tree(b,-114+j*7.41,112.94,b.rnd(8.41,12.62),b.rnd(3.57,4.52),null,1)
    tree(b,57.12-j*10.31,-41.87,6.81,2.94,b.pick(summer),1)
  }
  for(let j=0;j<15;j++){
    tree(b,-140.87,-105+j*12.53,b.rnd(7.47,12.73),b.rnd(3.56,5.31),null,0)
    tree(b,-72.4+j*9.67,-71.96,b.rnd(5.21,8.6),b.rnd(2.47,3.09),null,1)
    tree(b,-74.31+j*10.1,-175.41,8.99,3.85,null,0)
  }
  for(const s of [-1,1]) {
    for(let j=0;j<10;j++){
      tree(b,s*(18.71+j*12.03),129,b.rnd(8.23,12.54),b.rnd(3.91,5.23),j%6===5?b.pick(amber):null,1)
      tree(b,s*(15.9+j*13.11),154.37,b.rnd(7.75,11.16),b.rnd(3.89,5.12),null,1)
    }
    for(let j=0;j<10;j++)tree(b,s*92.8,-152+j*5.67,b.rnd(5.04,7.13),b.rnd(2.41,3.68),null,0)
    for(let j=0;j<13;j++)shrub(b,s*(9.1+j*2.8),110.6,1.02,.68,j%3?'h839343':'fc8745e')
  }
}
