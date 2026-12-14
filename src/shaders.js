// The palette and procedural surface maps are authored in perceptual (sRGB) space.
// Deliberately evaluate this small stylised lighting model in the same space.
export const vertex = /* glsl */`
in vec4 paint;
in vec2 lightCoord;
uniform vec2 atlasSize;
out vec3 vWorld, vNormal, vPaint;
out vec2 vUv,vLight;
flat out int kind;
void main(){
  vWorld=position; vNormal=normal; vPaint=paint.rgb;
  vUv=uv;
  vLight=(lightCoord-.5)/atlasSize;
  kind=int(floor(paint.a*255.+.5));
  gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);
}
`
const util = /* glsl */`
uniform vec3 sunDay,sunLate;
uniform float dusk,night,timeSec,focus;
uniform highp sampler2DArray surf;
float hash(vec2 p){
  vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
}
vec3 skyColor(vec3 d) {
  float h=max(0.,d.y);
  float y=pow(clamp(h*1.63,0.,1.),.57);
  vec3 low=mix(vec3(.956,.947,.864),vec3(1.,.808,.581),dusk);
  vec3 top=mix(vec3(.286,.59,.801),vec3(.298,.508,.725),dusk);
  low=mix(low,vec3(.363,.425,.56),night);
  top=mix(top,vec3(.039,.094,.206),night);
  vec3 s=normalize(mix(sunDay,sunLate,dusk));
  float g=clamp(dot(d,s),0.,1.);
  vec3 col=mix(low,top,y);
  col+=vec3(1.,.867,.575)*(.22*pow(g,11.)+.24*pow(g,58.)+.89*pow(g,1200.))*(1.-night);
  return col;
}
float grain(vec2 uv, float layer){return texture(surf,vec3(uv,layer)).r*1.49123;}
`
export const fragment = /* glsl */`
precision highp float;
precision highp int;
uniform sampler2D lightMap,signMap;
in vec3 vWorld,vNormal,vPaint;
in vec2 vUv,vLight;
flat in int kind;
out vec4 result;
`+util+/* glsl */`
vec3 surfaceWater(vec3 dir,vec3 base,float sun,float shade){
  vec2 p=vWorld.xz*vec2(.031,.29);
  float a=grain(p+timeSec*vec2(.003,.027),4.);
  float b=grain(p*.57-timeSec*vec2(.007,.017),4.);
  float ridges=mix(a,b,.56);
  vec3 nor=normalize(vec3((a-1.)*.64,1.,(b-1.)*1.15));
  vec3 reflected=reflect(-dir,nor);
  float fres=pow(1.-max(.0,dot(dir,nor)),2.);
  float glint=pow(max(0.,dot(reflected,normalize(mix(sunDay,sunLate,dusk)))),86.);
  vec3 h=skyColor(reflected);
  float bankDist=vWorld.y<0.?min(abs(vWorld.z-162.),abs(vWorld.z-232.)):7.4-distance(vWorld.xz,vec2(87.6,77.));
  float bank=smoothstep(.1,1.,bankDist*(vWorld.y<0.?.127:.32)+.8*(ridges-1.));
  vec3 c=mix(base*.67*vec3(.72,1.,.93),base*1.03,bank);
  c=mix(c,h,(.15+.51*fres)*bank);
  c*=mix(.78,1.07,sun)*(.91+shade*.09)*ridges;
  c+=vec3(1.,.78,.53)*glint*(1.-night)*.95;
  return mix(c,c*vec3(.25,.32,.53),night);
}
void main(){
  vec3 col=vPaint;
  vec3 n=normalize(vNormal+vec3(.000001));
  vec3 toEye=cameraPosition-vWorld;
  float dist=length(toEye);
  vec3 V=toEye/dist;
  bool leaf=kind==10||kind==11;
  bool glazed=kind==6;
  bool unbaked=vLight.x<0.;
  vec4 tx=texture(surf,vec3(vUv,float(min(kind,11))));
  if(leaf&&tx.a<.37)discard;
  if(leaf)tx.r=clamp(tx.r,.35,.93);
  if(kind==12&&texture(signMap,vUv,-.83).r<.304)discard;
  vec3 dm=unbaked?vec3(.96,.96,.96):texture(lightMap,vLight).rgb;
  float ao=clamp(dm.g,.32,1.);
  float day=clamp((dm.r-ao*.39)/.61,0.,1.);
  float late=clamp((dm.b-ao*.39)/.61,0.,1.);
  float vis=mix(day,late,dusk);
  float diffuse=mix(max(0.,dot(sunDay,n))*day,max(0.,dot(sunLate,n))*late,dusk);
  float up=max(.0,n.y);
  vec3 L=normalize(mix(sunDay,sunLate,dusk));
  vec3 refl=reflect(-V,n);
  float spec=max(0.,dot(refl,L));
  if(kind<12)col*=mix(1.,tx.r*1.49123,kind==4?.57:kind==5?.71:1.);
  if(kind==4){
    col*=.54+.46*grain(vWorld.xz*.033,4.);
    col*=vec3(1.03,1.0,.95);
  }
  if(kind==1)col*=.81+.19*grain(vUv*.24,0.);
  if(kind==2){
    col+=vec3(.082,.072,.042)*pow(spec,4.)*vis;
  }
  if(leaf){
    float radial=length(vUv-.5);
    float trans=.23*(1.-abs(dot(n,L)));
    vis=.25+.75*vis;
    diffuse=vis*(.33+max(.0,dot(n,L))*.81+trans);
    ao=clamp(ao*1.08,.51,1.);
    col*=1.13-.25*radial+.14*vUv.y;
    col+=vec3(.051,.022,-.013)*vis;
    col=mix(col,vec3(.13,.246,.11),.114);
    col+=vec3(.047,.032,.003)*smoothstep(.65,.92,tx.r);
  }
  float bounce=clamp(.19+.81*ao,.28,1.);
  vec3 ambient=mix(vec3(.532,.642,.756),vec3(.509,.546,.702),dusk);
  ambient*=.915+.12*n.y;
  vec3 sunlight=mix(vec3(.937,.751,.476),vec3(.918,.524,.272),dusk);
  vec3 illum=(ambient+.069*vec3(1.0,.77,.6)*(1.-up))*bounce+sunlight*diffuse;
  vec3 color=col*illum;
  if(kind==0)color=mix(color,col*vec3(.803,.84,.893)*(.78+.22*ao),.123);
  if(kind==2)color=mix(color,vec3(.785,.382,.263)*(.58+.39*diffuse),.156);
  if(kind==16)color+=vec3(.33,.27,.19)*pow(spec,16.)*vis;
  if(kind==12||kind==18)color=col*(kind==12?vec3(1.,.97,.91):vec3(.98,.966,.91));
  vec3 afterDark=col*vec3(.29,.354,.525)*(.53+.47*ao)*(.92+.24*up);
  if(kind==1||kind==0) {
    float pools=pow(.5+.5*cos(.87*(vWorld.x+vWorld.z)),6.)*exp(-.225*abs(vWorld.y-1.22));
    afterDark+=col*vec3(.78,.48,.2)*pools;
  }
  if(kind==14){ color=col*1.12;afterDark=col*1.47; }
  if(kind==12)afterDark=col*vec3(1.18,.98,.7);
  if(glazed){
    vec2 q=fract(vUv);
    float panel=hash(floor(vWorld.xz+vec2(.2))+floor(vWorld.y*.232)*12.);
    float rim=pow(1.-abs(dot(n,V)),2.);
    vec3 reflectCol=skyColor(refl);
    float tintGlass=.088+.31*rim+.061*up;
    float interior=hash(floor(vUv)+floor(vWorld.yy*.213));
    float upper=smoothstep(.32,.99,q.y);
    vec3 ref=mix(vec3(.083,.186,.188),vec3(.567,.763,.804),.26+.54*upper+.14*interior);
    vec3 glass=mix(col*vec3(.55,.682,.73)*(.6+.37*ao),ref,.24);
    glass=mix(glass,reflectCol,tintGlass);
    glass+=vec3(.038,.073,.078)*upper;
    glass+=.082*step(.81,interior)*vec3(1.,.744,.46);
    glass*=.84+.25*vis;
    glass+=vec3(.39,.33,.23)*pow(spec,24.);
    vec2 lineWidth=fwidth(vUv);
    vec2 paneEdge=smoothstep(vec2(.012)-lineWidth*.5,vec2(.019)+lineWidth*.5,min(q,1.-q));
    float bar=mix(paneEdge.x*paneEdge.y*smoothstep(.008-lineWidth.y*.5,.019+lineWidth.y*.5,abs(q.y-.73)),.94,smoothstep(.21,.69,max(lineWidth.x,lineWidth.y)));
    color=mix(vec3(.135,.159,.157)*(.85+.25*vis),glass,bar);
    float room=hash(floor(vWorld.xz*.19+.3)+floor((vWorld.y-.74)*.235)*83.1);
    vec3 lit=mix(vec3(1.06,.62,.24),vec3(1.1,.908,.59),interior);
    afterDark=mix(vec3(.093,.121,.144),mix(glass*vec3(.31,.41,.59),lit*tx.r*1.59,
         smoothstep(.36,.53,room)*.93),bar);
  }
  if(kind==15){
    vec2 m=fract(vUv);
    float room=hash(floor(vUv)+floor(vWorld.xz*.01));
    float tower=step(.74,vPaint.r);
    float div=step(.035,abs(m.x-.47));
    float win=step(.14,m.x)*step(m.x,.86)*step(.21,m.y)*step(m.y,.815);
    float stripe=step(.9,m.x)*tower;
    vec3 cladding=col*illum*(.86+.065*step(.18,m.y)+.047*step(.9,m.y)-.18*stripe);
    vec3 pane=mix(vec3(.187,.28,.31),vec3(.493,.577,.63),room)*(.8+.15*n.y+.1*V.y);
    color=mix(cladding,pane,.81*win*(.43+.57*div));
    color*=.88+.12*smoothstep(0.,55.,vWorld.y);
    afterDark=mix(afterDark,vec3(1.,.79,.49),step(.69,room)*win*.92);
  }
  color=mix(color,afterDark,night);
  if(kind==13)color=surfaceWater(V,vPaint,vis,ao);
  // Aerial perspective is applied mostly to context beyond the site.
  float radius=max(abs(vWorld.x)*1.02,abs(vWorld.z+9.)*.85);
  float beyond=max(0.,radius-143.);
  float haze=max(0.,dist-focus*.56-17.)*.00106+beyond*.0044;
  haze+=smoothstep(154.,245.,radius)*.216;
  float f=1.-exp(-haze*(1.-night*.46));
  vec3 mist=mix(vec3(.839,.875,.89),vec3(1.,.837,.731),dusk);
  mist=mix(mist,vec3(.191,.263,.392),night);
  color=mix(color,mist,f);
  // Gentle contrast curve, avoiding washed-out highlights on the pale stone.
  color=(color-.39)*1.019+.402;
  color+=mix(vec3(.019,.007,.0),vec3(.0,.004,.021),night)*(.27+.73*f);
  color-=max(color-.82,vec3(0.))*.46;
  result=vec4(color,1.);
}
`
export const skyVertex=/* glsl */`
out vec3 beam;
void main() {
  beam=position;
  vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
  gl_Position=p.xyww;
}
`
export const skyFragment=/* glsl */`
in vec3 beam;
out vec4 result;
`+util+/* glsl */`
void main(){
  vec3 d=normalize(beam);
  vec3 c=skyColor(d);
  vec2 x=d.xz/(max(d.y,.0)+.048)*.049;
  float n=grain(x*.83,4.)*.58+grain(x*1.91,4.)*.23+grain(x*3.2,4.)*.19;
  c=mix(c,mix(vec3(1.,.955,.871),vec3(.95,.78,.648),dusk),smoothstep(.964,1.108,n)*.21*smoothstep(.01,.21,d.y)*(1.-night));
  result=vec4(c,1.);
}
`
