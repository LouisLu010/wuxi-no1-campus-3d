import { makeFlight, sampleFlight, aboveGround, smooth } from './navigation.js'
import { places, entryView, labels, tourStops, durations, sources } from './places.js'
import { poster } from './media.js'
import { icon } from './icons.js'

const $=s=>document.querySelector(s), body=document.body, canvas=$('canvas')
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const portrait=()=>innerWidth/innerHeight<.82
const getPose=n=>places[n][portrait()?'mobile':'pose'].slice()
const low=(navigator.deviceMemory||8)<=4||(navigator.hardwareConcurrency||8)<5
const lights=[[0,0],[1,0],[1,1]], lightIcons=['sun','sunset','night']
const now=()=>performance.now()
const hashView=places.findIndex(p=>p.id===location.hash.slice(1))
let current=hashView<0?entryView:hashView
let pose=getPose(current), flight, tour, renderer, raf=0, light=0, lighting=lights[0], blend
let quality=low?'lite':'auto', pinsOn=true, gallery=false, custom=false, pauseAt=0, previousPortrait=portrait()
const drawRequest=()=>{if(!raf)raf=requestAnimationFrame(frame)}
const pinNodes=labels.map(index=>{
  const b=document.createElement('button')
  b.textContent=places[index].label
  b.className='pin';b.hidden=true;b.onclick=()=>go(index)
  $('#pins').append(b)
  return [index,b]
})
$('#tabs').innerHTML=places.slice(0,7).map((p,i)=>'<button data-id="'+i+'">'+p.label+'</button>').join('')
$('#tabs').onclick=e=>{if(e.target.dataset.id)go(+e.target.dataset.id)}
function select(n){
  current=n
  const p=places[n]
  $('#current').textContent=p.label
  $('#wideView').hidden=n===0
  document.querySelectorAll('#tabs button').forEach((b,i)=>b.setAttribute('aria-current',i===n))
  $('#list').setAttribute('aria-current',n>6)
  if(!tour)history.replaceState(null,'','#'+p.id)
  if(gallery||!renderer){
    $('#still source').srcset=poster(n,true)
    $('#still img').src=poster(n)
    $('#still img').alt=p.name+' 三维模型渲染图'
  }
}
function positionPins(){
  const occupied=[]
  for(const [i,b] of pinNodes){
    b.hidden=true
    if(tour||!pinsOn||!renderer||current===i||flight||pose[5]<120||occupied.length>=(innerWidth<750?3:5))continue
    if(!custom&&current===0&&![1,3,6,5,8].includes(i))continue
    const pt=renderer.project(i===5?[-51,.3,-126]:places[i].pin)
    if(!pt)continue
    const x=Math.round(pt[0]),y=Math.round(pt[1]-19)
    if(x<57||x>innerWidth-58||y<((innerHeight<520?62:95)+28)||y>innerHeight-(innerHeight<520?96:139))continue
    if(x>innerWidth-130&&Math.abs(y-innerHeight/2)<136)continue
    if(occupied.some(([a,c])=>Math.abs(x-a)<102&&Math.abs(y-c)<61))continue
    occupied.push([x,y]);b.style.left=x+'px';b.style.top=y+'px';b.hidden=false
  }
}
function view(n,ms=1370){
  const through=!custom&&!flight&&(current===1&&n===2||current===2&&n===1)
  const stationary=n===current&&!custom&&!flight
  select(n);custom=false
  const to=getPose(n)
  if(!ms||stationary||gallery||reduced.matches||!renderer){flight=null;pose=to}
  else{
    flight={...makeFlight(pose,to,through),t:now(),ms}
  }
  drawRequest()
}
function go(n){endTour(false);dialog.close();view(n)}
function frame(t){
  raf=0
  if(tour&&!pauseAt){
    let elapsed=t-tour.start
    if(elapsed>=total){endTour(true);return}
    if(elapsed>=tour.next)stopAt(tour.i+1)
    $('#tour progress').value=elapsed/total
  }
  const time=pauseAt||t
  if(flight){
    const u=clamp((time-flight.t)/flight.ms,0,1)
    pose=sampleFlight(flight,u)
    if(u===1)flight=null
  }
  if(blend){
    const u=smooth(clamp((t-blend.t)/720,0,1))
    lighting=lights[light].map((x,i)=>blend.from[i]+(x-blend.from[i])*u)
    if(u===1)blend=null
  }
  if(renderer&&!gallery){
    const moving=Boolean(flight||blend||points.size)
    renderer.draw(pose,lighting,quality,time*.001,moving)
    positionPins()
    $('.compass svg').style.transform='rotate('+(pose[3]-Math.PI/2)+'rad)'
  }
  if((tour||flight)&&!pauseAt||blend)drawRequest()
}
function direct(){
  endTour(false);flight=null;custom=true;drawRequest()
}
function orbit(x,y){
  direct();pose[3]-=x*.005;pose[4]+=y*.004;aboveGround(pose)
}
function pan(x,y){
  direct()
  const a=pose[3],s=pose[5]*.79/innerHeight
  pose[0]=clamp(pose[0]-(x*Math.cos(a)+y*Math.sin(a))*s,-145,145)
  pose[2]=clamp(pose[2]+(x*Math.sin(a)-y*Math.cos(a))*s,-190,211)
}
function zoom(f){direct();pose[5]=clamp(pose[5]*f,9,500);aboveGround(pose)}
const points=new Map()
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onpointerdown=e=>{
  if(gallery)return
  canvas.setPointerCapture(e.pointerId)
  points.set(e.pointerId,[e.clientX,e.clientY,e.button!==0||e.shiftKey])
}
canvas.onpointermove=e=>{
  const last=points.get(e.pointerId)
  if(!last||points.size>2)return
  const x=e.clientX,y=e.clientY,dx=x-last[0],dy=y-last[1]
  if(points.size===2){
    const other=Array.from(points.values()).find(a=>a!==last)
    const dist=(a,b)=>Math.max(10,Math.hypot(a-other[0],b-other[1]))
    zoom(dist(last[0],last[1])/dist(x,y));pan(dx/2,dy/2)
  }else if(last[2])pan(dx,dy)
  else orbit(dx,dy)
  points.set(e.pointerId,[x,y,last[2]])
}
canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=e=>{
  points.delete(e.pointerId);drawRequest()
}
canvas.addEventListener('wheel',e=>{
  e.preventDefault()
  if(!gallery)zoom(Math.exp(clamp(e.deltaY*(e.deltaMode?.035:.00125),-.5,.5)))
},{passive:false})
$('#wideView').onclick=()=>go(0)
$('#plus').onclick=()=>zoom(.8)
$('#minus').onclick=()=>zoom(1.25)
$('#orient').onclick=()=>{direct();pose[3]=Math.PI/2}
$('#tags').onclick=()=>{$('#tags').setAttribute('aria-pressed',pinsOn=!pinsOn);drawRequest()}
const total=durations.reduce((a,b)=>a+b,0)
function stopAt(i){
  if(i>=tourStops.length){endTour(true);return}
  tour.i=i;tour.next+=durations[i]
  const n=tourStops[i]
  view(n,i===0&&current===n?0:1730)
  $('#tour h2').textContent=places[n].name
  $('#tour p').textContent=places[n].text
}
function begin(){
  body.classList.remove('clean');body.classList.add('touring')
  $('#tour').hidden=false;$('#pause').innerHTML=icon('pause')
  $('#pause').setAttribute('aria-label','暂停导览')
  tour={start:now(),next:0};pauseAt=0;stopAt(0);$('#pause').focus({preventScroll:true})
}
function pause(){
  if(!tour)return
  if(pauseAt){
    const dt=now()-pauseAt;tour.start+=dt
    if(flight)flight.t+=dt
    pauseAt=0;drawRequest()
  }else pauseAt=now()
  $('#pause').innerHTML=icon(pauseAt?'play':'pause')
  $('#pause').setAttribute('aria-label',pauseAt?'继续导览':'暂停导览')
}
function endTour(reset){
  if(!tour)return
  const dest=reset?0:current
  body.classList.remove('touring');$('#tour').hidden=true
  tour=null;pauseAt=0;view(dest,0)
}
$('#start').onclick=begin
$('#pause').onclick=pause
$('#skip').onclick=()=>endTour(false)
const dialog=$('dialog'),pane=$('#pane')
function panel(title,html){
  $('#dialogTitle').textContent=title;pane.innerHTML=html
  if(!dialog.open)dialog.showModal()
  dialog.scrollTop=0
}
$('#close').onclick=()=>dialog.close()
dialog.onclick=e=>{
  if(e.target!==dialog)return
  const box=dialog.getBoundingClientRect()
  if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)dialog.close()
}
$('#list').onclick=()=>{
  panel('校园地标','<div class="locations">'+places.map((p,n)=>'<button data-view="'+n+'" aria-pressed="'+(current===n)+'"><img src="'+poster(n)+'" alt="">'+p.label+'</button>').join('')+'</div><p>'+places[current].text+'</p>')
}
function settings(){
  const choices=(items,attribute,selected)=>'<div class="options">'+items.map(([val,title],i)=>'<button data-'+attribute+'="'+val+'" aria-pressed="'+(val===selected)+'">'+(attribute==='light'?icon(lightIcons[i]):'')+title+'</button>').join('')+'</div>'
  panel('光照与画质','<h3>时间</h3>'+choices([[0,'晴昼'],[1,'夕照'],[2,'入夜']],'light',light)+
    '<h3>画质</h3>'+choices([['auto','自动'],['high','精细'],['lite','流畅']],'quality',quality)+
    '<p>流畅模式会在移动时降低分辨率并简化远景，停下后恢复细节。</p><button class="wide" data-mode="gallery">切换到静态图集</button>')
}
$('#light').onclick=settings
$('#info').onclick=()=>{
  panel('关于这座校园','<h3>'+places[current].name+'</h3><p>'+places[current].text+'</p>'+
    (gallery?'<button class="wide" data-mode="live">重新尝试三维模式</button>':'')+
    '<h3>自由游览</h3><p>拖动旋转，滚轮缩放，右键拖动平移。触屏可用单指旋转、双指捏合或平移。点地标跳转，点罗盘朝北。</p>'+
    '<p>方向键旋转，W A S D 平移，+ / − 缩放。数字键 0 至 9 定位，空格播放或暂停，Esc 跳过，H 隐藏或恢复界面。</p>'+
    '<h3>根据公开资料重建 · 非官方作品</h3><p>无锡市第一中学本部，运河东路 98 号。以 2022 至 2023 年公开航拍为布局依据，结合其他年代近照重建。南侧新建项目未纳入。</p>'+
    '<p>建筑尺寸、背立面及未清晰显示的区域均为示意。植被、远景和夜间照明为艺术表达。作品未经校方审定，不能用于测绘或现场导航。</p>'+
    '<details><summary>查看公开资料与图像出处</summary><ul>'+sources.map(s=>'<li><a target="_blank" rel="noopener noreferrer" href="'+s.url+'">'+s.name+'</a><small>'+s.source+' · '+s.note+'</small></li>').join('')+'</ul></details>')
}
pane.onclick=e=>{
  const button=e.target.closest('button')
  if(!button)return
  const d=button.dataset
  if(d.view!==undefined)go(+d.view)
  if(d.light!==undefined){
    light=+d.light;blend={from:lighting,t:now()};$('#light').innerHTML=icon(lightIcons[light]);dialog.close();drawRequest()
  }
  if(d.quality){quality=d.quality;settings();drawRequest()}
  if(d.mode){dialog.close();if(d.mode==='gallery')fallback();else location.reload()}
}
window.addEventListener('keydown',e=>{
  if(dialog.open||e.metaKey||e.ctrlKey||e.altKey)return
  const key=e.key.toLowerCase()
  if(key===' '&&e.target.closest('button')&&e.target!==$('#start')&&e.target!==$('#pause'))return
  if(/^[0-9]$/.test(key))go(+key)
  else if(key==='escape'){body.classList.remove('clean');endTour(false)}
  else if(key===' '){if(!e.repeat)tour?pause():begin()}
  else if(key==='h'&&!tour)body.classList.toggle('clean')
  else if(gallery)return
  else if(key==='arrowleft')orbit(17,0)
  else if(key==='arrowright')orbit(-17,0)
  else if(key==='arrowup')orbit(0,16)
  else if(key==='arrowdown')orbit(0,-16)
  else if(key==='w')pan(0,27)
  else if(key==='s')pan(0,-27)
  else if(key==='a')pan(27,0)
  else if(key==='d')pan(-27,0)
  else if(key==='+'||key==='=')zoom(.9)
  else if(key==='-')zoom(1.1111)
  else return
  e.preventDefault()
})
window.onresize=()=>{
  if(previousPortrait!==portrait()&&!custom){pose=getPose(current);flight=null}
  previousPortrait=portrait();drawRequest()
}
window.onhashchange=()=>{const n=places.findIndex(p=>p.id===location.hash.slice(1));if(n>=0)go(n)}
document.onvisibilitychange=()=>{if(document.hidden&&tour&&!pauseAt)pause()}
function fallback(){
  gallery=true
  body.classList.remove('preparing','live');body.classList.add('gallery')
  $('#status').textContent='静态图集　·　选择地标切换视角'
  select(current);drawRequest()
}
select(current)
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()})
async function init(){
  try{
    const {createCampus}=await import('./renderer.js')
    const scene=await createCampus({canvas,low,progress:f=>{$('#status').textContent=f===1?'正在点亮校园…':'正在构建校园　'+Math.round(f*100)+'%'}})
    if(gallery)return
    scene.draw(pose,lighting,quality,0);renderer=scene
    body.classList.remove('preparing');body.classList.add('live')
    positionPins()
    $('.compass svg').style.transform='rotate('+(pose[3]-Math.PI/2)+'rad)'
  }catch(error){console.warn('Static campus gallery:',error.message);fallback()}
}
init()
