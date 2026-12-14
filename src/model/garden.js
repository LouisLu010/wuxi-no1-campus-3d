import { PI, R, TAU, cos, sin, max, min, mix, normalized, tint } from './geometry.js'

// The crown is made of small angled sprays, with radial normals across several
// layers. Sprays are cut out in the shader, so branches remain visible up close.
const summer=['l547335','l5c723a','l647335','l516839','l6d803d','l74863c','l647337','l5d693b','l47673e']
const deep=['l3d623e','l54652f','l486037','l506035']
const amber=['l958145','l959244','l807837','l8d7641']
const flowering=['fbb9181','fdbb597','fa97560','fd9ae83']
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
    const a=a0+j*2.39996, elev=b.rnd(-.85,.96), rad=b.rnd(.28,.84)
    const f=rad*Math.sqrt(1-elev*elev)
    const nx=sin(a)*f,nz=cos(a)*f
    const Y=y+elev*h*.79
    const sc=far?b.rnd(.78,1.03):b.rnd(.62,.986)
    const variation=tint(col,b.rnd(.85,1.11)*(.99+elev*.15))
    const direction=normalized([nx,elev*.94+.25,nz])
    const angle=a+b.rnd(-.98,.98)
    const tilt=b.rnd(-1.22,1.27)
    spray(b,x+nx*r,Y,z+nz*r,r*sc,h*sc*b.rnd(.87,1.23),angle,
      tilt,variation,direction,far?-1:(r>.85?.127:0))
  }
}
export function tree(b,x,z,h,r,col,mode=1,y=0){
  if(!col)col=b.pick(summer)
  const t=h*b.rnd(.024,.036),bark=b.pick(['k594931','k514332','k75604b','k625747','k54453b'])
  const dx=b.rnd(-.133,.133)*r,dz=b.rnd(-.126,.126)*r
  const stem=[x+dx,y+h*.33,z+dz]
  const center=[x+dx*.74,y+h*.65,z+dz*.84]
  const tall=mode===3
  if(mode===0){
    b.pole([x,y-.14,z],stem,t*.82,bark,4,t*.52)
    b.pole(stem,center,t*.53,bark,4,t*.19)
    crown(b,...center,r,h*.34,col,16,true)
    return
  }
  // The bole bends at the root flare and again below the first fork.
  const root=[x+.095*dx,y+.414,z+.077*dz]
  const waist=[x+.274*dx,y+h*.157,z+.132*dz]
  b.pole([x,y-.11,z],root,t*1.04,bark,7,t*.737)
  b.pole(root,waist,t*.759,bark,7,t*.664)
  b.pole(waist,stem,t*.68,bark,7,t*.549)
  b.pole(stem,center,t*.56,bark,6,t*.23)
  const count=mode===2?7:5
  const a0=b.rnd(0,TAU)
  for(let i=0;i<count;i++){
    const a=a0+2.39996*i,st=b.rnd(.49,.813),rise=b.rnd(.485,.778)
    const X=x+dx+sin(a)*r*st,Z=z+dz+cos(a)*r*st
    const fork=[stem[0],stem[1]+b.rnd(-.054,.098)*h,stem[2]]
    const low=[mix(X,x,.555)+dx*.72,y+h*b.rnd(.396,.491),mix(Z,z,.555)+dz*.72]
    const end=[X,y+h*rise,Z]
    b.pole(fork,low,t*.38,bark,5,t*.276)
    b.pole(low,end,t*.28,bark,5,t*.123)
    const scale=b.rnd(.462,.722)
    const shade=tint(col,b.rnd(.842,1.1))
    if(mode===2) {
      for(const s of [-1,1]){
        const v=[X+.298*r*s*cos(a),y+h*(rise+b.rnd(-.04,.095)),Z-.298*r*s*sin(a)]
        const elbow=[mix(low[0],X,.46)+s*.127*r*cos(a),mix(low[1],v[1],.41),mix(low[2],Z,.46)-s*.127*r*sin(a)]
        b.pole(low,elbow,t*.203,bark,5,t*.132)
        b.pole(elbow,v,t*.134,bark,4,t*.021)
        crown(b,...v,r*scale*.66,h*.148,shade,6)
        const tip=[v[0]+.19*r*sin(a+.61),v[1]+h*.129,v[2]+.19*r*cos(a+.61)]
        b.pole(v,tip,t*.038,bark,3,.008)
      }
    }
    crown(b,end[0],end[1]+h*.052,end[2],r*scale,h*.217,shade,mode===2?12:11)
  }
  crown(b,center[0],y+h*.791,center[2],r*.78,tall?h*.307:h*.253,tint(col,1.05),mode===2?24:17)
}
function shrub(b,x,z,w,h,col,y=0){
  const c=col||b.pick(deep)
  crown(b,x,y+h*.544,z,w,h*.547,c,12)
}
// Low sprays break the sharp silhouette of the clipped east and west beds.
function clipped(b,x,z,w,d,height,shade){
  b.box(x,.17,z,w,height-.11,d,'h465829',.7)
  for(const s of [-1,1])for(let j=0;j<d/.386;j++) {
    const p=z-d/2+j*.386
    const col=tint(shade,b.rnd(.724,1.072))
    spray(b,x+s*w/2,height*.74,p,.394,.309,R,b.rnd(-.46,.49),col,[s,.13,0])
    spray(b,x+s*w/2,height+.077,p,.361,.268,R,b.rnd(.815,1.91),col,[s*.42,.891,0])
  }
  for(let j=0;j<w/.39;j++)for(let k=0;k<d/.39;k++){
    const u=x-w*.5+j*.39+.15,v=z-d*.5+k*.39+.18
    spray(b,u,height+.078,v,b.rnd(.283,.421),b.rnd(.271,.398),b.rnd(0,PI),b.rnd(.797,1.962),
      tint(shade,b.rnd(.736,1.11)),[0,1,0])
  }
  for(const s of [-1,1])for(let j=0;j<w/.32;j++)
    spray(b,x-w/2+j*.32+.116,height*.716,z+s*d/2,.42,.31,0,b.rnd(-.36,.43),shade,[0,.09,s])
  for(const s of [-1,1]){
    b.box(x+s*(w/2+.181),.113,z,.19,.163,d+.545,'j958f82')
    b.box(x,.113,z+s*(d/2+.181),w+.54,.163,.19,'j958f82')
  }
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
    tree(b,s*16.1,87.14,10.24,4.24,b.pick(deep),2)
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
    clipped(b,s*10.27,123.905,5.22,9.52,.805,'l657937')
    // The gate's flanking trees are taller and form a broken, shaded backdrop.
    tree(b,s*15.12,108.58,16.56,6.72,b.pick(deep),2)
    tree(b,s*20.61,104.91,18.71,7.35,b.pick(deep),2)
    tree(b,s*14.87,128.99,17.84,6.18,b.pick(deep),2)
    tree(b,s*11.78,83.21,11.24,4.39,b.pick(deep),2)
    tree(b,s*9.5,70.3,11.83,4.14,b.pick(deep),2)
    tree(b,s*18.43,122.13,b.rnd(8.81,11.53),4.09,b.pick(summer),1)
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
    tree(b,72.38,77+s*15.28,8.63,3.43,b.pick(deep),2)
    tree(b,101.61,77+s*13.41,13.83,6.26,b.pick(summer),2)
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
