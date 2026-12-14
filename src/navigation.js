// A preset is a target and a signed spherical camera offset. Negative pitch
// is intentional: in front of a tall façade a photographer looks upwards.
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x))
export const smooth=x=>x*x*(3-2*x)
export function eye(p){
  const [x,y,z,yaw,pitch,r]=p,d=r*Math.cos(pitch)
  return [x+d*Math.sin(yaw),y+r*Math.sin(pitch),z+d*Math.cos(yaw)]
}
export function aboveGround(p){
  p[4]=clamp(p[4],Math.asin(clamp((1.34-p[1])/p[5],-.985,.72)),1.54)
  return p
}
export function makeFlight(from,destination,throughGate=false){
  const to=destination.slice()
  to[3]=from[3]+Math.atan2(Math.sin(to[3]-from[3]),Math.cos(to[3]-from[3]))
  const a=eye(from),b=eye(to)
  // The altitude envelope rises before any lateral translation and descends
  // only after the camera has reached the destination, clear of tree crowns.
  const distance=Math.hypot(a[0]-b[0],a[2]-b[2])
  const height=Math.min(69,37+.11*distance)
  return {from:from.slice(),to,throughGate,height}
}
export function sampleFlight({from,to,throughGate,height},x){
  const t=clamp(x)
  if(t<=0)return from.slice()
  if(t>=1)return to.slice()
  if(throughGate){
    const u=smooth(t)
    return aboveGround(to.map((n,i)=>from[i]+(n-from[i])*u))
  }
  const u=smooth(clamp((t-.206)/.588))
  const path=to.map((n,i)=>from[i]+(n-from[i])*u)
  const rise=smooth(clamp(Math.min(t,1-t)/.275))
  const y=path[1]+path[5]*Math.sin(path[4])
  const delta=Math.max(0,height-y)*rise
  // During the climb keep the subject below the horizon: pitch down instead
  // of translating the aim point into the sky.
  const d=path[5]*Math.cos(path[4])
  const lift=path[5]*Math.sin(path[4])+delta*.775
  path[1]+=delta*.225
  path[4]=Math.atan2(lift,d)
  path[5]=Math.hypot(lift,d)
  return aboveGround(path)
}
