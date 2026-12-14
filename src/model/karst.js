// Small sculptural details from signed distance fields, not imported scans.
// A surface-net cell contributes a vertex at the average of its crossings;
// neighbouring cells then form a compact quad. Cell count and phase are
// deterministic so the browser and the offline light transport agree.
import { max,min,abs,normalized,normal,tint } from './geometry.js'
const {sin,cos,sqrt} = Math
function bevel(x,y,z,w,h,d,r) {
  const a=abs(x)-w+r,b=abs(y)-h+r,c=abs(z)-d+r
  return sqrt(max(a,0)**2+max(b,0)**2+max(c,0)**2)+min(max(a,b,c),0)-r
}
const merge=(a,b,r)=>min(a,b)-max(r-abs(a-b),0)**2/(4*r)
const cave=(a,b,r)=>-merge(-a,b,r)
function chip(x,y,z){
  return .058*sin(6.8*x+2.86*z)*cos(3.48*y-1.3*x)
    +.051*cos(5.31*z-4.17*y)*sin(4.71*x-3.24*y+1.7*z)
    +.027*cos(11.6*z+1.86*x)*sin(10.23*y+4.71*z+1.55*x)
    +.016*cos(18.73*x-7.1*y)*sin(15.64*y+9.61*z)
}
// Tiered sedimentary outcrop on the west–east axis. Block boundaries,
// weathering cracks and an offset shoulder follow the 125school views.
function scholar(X,Y,Z){
  const x=X-.11*Y+.086*sin(Y*1.73+2.5*Z)+.057*cos(2.7*Z+1.7*X)
  const y=Y-.063*X+.037*sin(2.53*Z+3.43*X)
  const z=Z+.083*cos(X*3.25-Y*.56)+.103*sin(1.34*Y+X)
  let a=bevel(x+.18,y-.86,z-.06,2.79,1.19,1.067,.32)
  a=merge(a,bevel(x+.29,y-2.237,z+.08,2.58,.33,.88,.18),.095)
  a=merge(a,bevel(x+.91,y-2.663,z-.132,1.62,.425,.893,.146),.081)
  a=merge(a,bevel(x-.981,y-2.92,z+.104,1.045,.784,1.027,.207),.151)
  a=merge(a,bevel(x-1.296,y-3.96,z+.254,.828,.756,.621,.217),.067)
  a=merge(a,bevel(x-.755,y-4.75,z+.143,.616,.267,.611,.125),.051)
  a=merge(a,bevel(x+2.69,y-2.191,z+.162,.57,.195,.64,.084),.118)
  const s=sin((x+.132*y-.12*z)*3.27+1.13*cos(3.03*x+.42*y)+.37*sin(3.17*y+z))
  const t=sin(y*1.42+.18*x+.128*z+.061*sin(6*x))
  a+=.063*max(0,1-abs(s)*3.59)+.054*max(0,1-abs(t)*6.88)
  return a+1.52*chip(x,y,z)+.076*sin(2.74*x+y)*cos(y*.62+z*4.31)
}
function taihu(X,Y,Z) {
  const x=X-.16*cos(Y*2.21+Z*1.05)-.115*cos(Z*4.13+Y*1.43)
  const y=Y-.068*sin(3.44*Z+1.86*X)
  const z=Z-.128*sin(Y*3.53+1.08*X)+.09*cos(Y*1.34+2.17*X)
  let a=bevel(x+.06,y-.186,z,.947,.685,2.427,.451)
  a=merge(a,bevel(x-.07,y-1.92,z-1.34,.658,1.37,.74,.391),.293)
  a=merge(a,bevel(x+.303,y-2.227,z-1.75,.657,1.31,.619,.424),.115)
  a=merge(a,bevel(x+.233,y-3.69,z-1.24,.789,.617,1.074,.504),.19)
  a=merge(a,bevel(x+.378,y-4.17,z-1.02,.618,.31,.591,.246),.218)
  a=merge(a,bevel(x+.599,y-1.73,z+1.528,.528,1.14,.646,.297),.162)
  a=merge(a,bevel(x+.444,y-2.78,z+1.58,.726,.642,.895,.561),.179)
  a=merge(a,bevel(x-.39,y-.6,z+1.953,.613,.69,.583,.232),.236)
  a=merge(a,bevel(x+.936,y-.968,z-.06,.556,.814,.912,.315),.217)
  a=merge(a,bevel(x-.3,y-1.33,z-2.036,.46,.59,.653,.335),.18)
  a=cave(a,bevel(x-.07,y-2.632,z-1.566,2.16,.469,.398,.372),.13)
  a=cave(a,bevel(x+.27,y-1.186,z-1.451,1.451,.308,.267,.246),.13)
  a=cave(a,bevel(x+.719,y-1.956,z+1.517,1.43,.367,.373,.317),.053)
  a=cave(a,bevel(x-.752,y-3.523,z-.876,.51,.373,.453,.246),.111)
  a=cave(a,bevel(x+.033,y-3.798,z-1.89,.326,.407,1.351,.267),.093)
  a=cave(a,bevel(x+.17,y-2.64,z+1.638,.576,.364,.423,.253),.16)
  return a+1.47*chip(x+.63,y,z)
}

export function karst(b,x,y,z,pond=false){
  const sdf=pond?taihu:scholar
  const step=pond?.112:.108
  const width=pond?4.5:8,height=6.4,depth=pond?6.8:4.5
  const X=Math.ceil(width/step)+1,Y=Math.ceil(height/step)+1,Z=Math.ceil(depth/step)+1
  const n=X*Y*Z,xy=X*Y
  const offsets=[0,1,X,1+X,xy,1+xy,X+xy,1+X+xy]
  const values=new Float32Array(n),points=Array(n),normals=Array(n)
  const origin=[-width*.5,-.8,-depth*.5]
  for(let k=0;k<Z;k++)for(let j=0;j<Y;j++)for(let i=0;i<X;i++)
    values[k*xy+j*X+i]=sdf(origin[0]+i*step,origin[1]+j*step,origin[2]+k*step)
  const count=[1,X,xy]
  const color=pond?'r89786b':'oa89b89'
  for(let k=0;k<Z-1;k++)for(let j=0;j<Y-1;j++)for(let i=0;i<X-1;i++){
    const id=k*xy+j*X+i
    const side=values[id]<0
    let same=true
    for(const v of offsets)if((values[id+v]<0)!==side){same=false;break}
    if(same)continue
    const mean=[0,0,0],grad=[0,0,0];let crossings=0
    for(let u=0;u<8;u++){
      const a=values[id+offsets[u]]
      for(let axis=0;axis<3;axis++){
        const bit=1<<axis
        if(u&bit)continue
        const c=values[id+offsets[u+bit]]
        grad[axis]+=c-a
        if((a<0)===(c<0))continue
        crossings++
        mean[0]+=u&1;mean[1]+=(u>>1)&1;mean[2]+=(u>>2)&1
        mean[axis]+=a/(a-c)
      }
    }
    if(!crossings)continue
    points[id]=[x+origin[0]+(i+mean[0]/crossings)*step,
      y+origin[1]+(j+mean[1]/crossings)*step,z+origin[2]+(k+mean[2]/crossings)*step]
    normals[id]=normalized(grad)
    for(let a=0;a<3;a++){
      if((values[id+count[a]]<0)===side)continue
      let u=count[(a+1)%3],v=count[(a+2)%3]
      if(!side)[u,v]=[v,u]
      const ids=[id,id-u,id-u-v,id-v]
      const p=ids.map(t=>points[t])
      if(p.some(v=>!v))continue
      const face=normal(p[0],p[1],p[2])
      const smooth=ids.map(t=>normalized(normals[t].map((q,j)=>q*.91+face[j]*.09)))
      b.q(...p,color,0,null,smooth)
    }
  }
}
