// All surface interactions use scene-linear energy. The dome and the reflection
// fields are stored perceptually and converted only where needed. GLSL ES 3.
export const vertex = /* glsl */`
in vec4 paint;
in vec2 lightCoord;
in float field;
uniform vec2 atlasSize;
uniform float mirrorY;
out vec3 vWorld,vNormal,vPaint;
out vec2 vUv,vLight;
flat out int kind;
flat out float probe;
void main(){
  vWorld=position; vNormal=normal; vPaint=paint.rgb;
  vUv=uv;probe=field;
  vLight=(lightCoord-.5)/atlasSize;
  kind=int(floor(paint.a*255.+.5));
  vec3 p=position;
  if(mirrorY>-90.)p.y=mirrorY*2.-p.y;
  gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
}
`
const util = /* glsl */`
uniform vec3 sunDay,sunLate;
uniform float dusk,night,timeSec,focus,mirrorY;
uniform sampler2D dome;
uniform highp sampler2DArray surf;
const float PI=3.14159265;
float hash(vec2 p){
  vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
}
vec3 linearize(vec3 c){return pow(max(c,vec3(0.)),vec3(2.2));}
vec3 display(vec3 c){
  vec3 x=max(vec3(0.),c);
  vec3 soft=x*(1.08+.12*x)/(1.+.206*x+.082*x*x);
  return pow(soft,vec3(.454545));
}
vec3 domeColor(vec3 d,float blur){
  float y=max(d.y,0.);
  vec2 uv=vec2(atan(d.x,d.z)*.159154943,clamp(.5-asin(clamp(y,0.,1.))/PI,.003,.497));
  vec3 morning=textureLod(dome,uv,blur).rgb;
  vec3 evening=textureLod(dome,uv+vec2(0.,.5),blur).rgb;
  morning=mix(morning,vec3(.69,.79,.888),.075);
  float warmth=pow(max(0.,dot(d,sunLate)),8.);
  evening*=mix(vec3(.977,.806,.833),vec3(1.1,.896,.78),warmth);
  vec3 deep=mix(vec3(.245,.343,.48),vec3(.028,.059,.137),pow(clamp(y*1.053,0.,1.),.48));
  deep+=vec3(.089,.065,.113)*(evening.r-.54);
  return mix(mix(morning,evening,dusk),deep,night);
}
float grain(vec2 uv, float layer){return texture(surf,vec3(uv,layer)).r*1.49123;}
float pow5(float a){float b=a*a;return a*b*b;}
`
export const fragment=/* glsl */`
precision highp float;
precision highp int;
uniform sampler2D lightMap,signMap,fieldMap,mirror;
uniform vec2 fieldSize,screenSize;
uniform float waterPlane;
in vec3 vWorld,vNormal,vPaint;
in vec2 vUv,vLight;
flat in int kind;
flat in float probe;
out vec4 result;
`+util+/* glsl */`
// The night pools are registered to the actual rows of lamps. There is
// no repeating screen-space sweep across roofs and paving.
float lightAt(vec3 a,float scale){
  return 1./(1.+scale*dot(a,a));
}
float illumination(vec3 w){
  vec3 p=vec3(abs(w.x),w.y,w.z);
  float h=p.y-2.21;
  float dx=min(abs(p.x-4.256),min(abs(p.x-7.68),abs(p.x-11.454)));
  float dz=abs(p.z-116.);
  float sum=1.82*lightAt(vec3(dx,h*.73,dz-1.58),2.64);
  sum+=.261*smoothstep(4.29,7.13,p.y)*lightAt(vec3(max(0.,p.x-7.2),p.y-7.,dz-1.32),.33);
  float i=clamp(floor((p.z-58.02)/6.57+.5),0.,5.);
  sum+=.84*lightAt(vec3(p.x-20.05,p.y-2.83,p.z-58.02-i*6.57),.122);
  i=clamp(floor(p.x/23.+.5),1.,6.);
  sum+=.814*lightAt(vec3(p.x-23.*i,p.y-4.61,p.z-134.4),.049);
  float f=min(min(abs(w.x-71.12),abs(w.x-77.42)),abs(w.x-104.19));
  sum+=1.31*lightAt(vec3(f,p.y-2.47,abs(p.z-77.)-4.28),.12);
  sum+=.71*lightAt(vec3(max(p.x-4.67,0.),p.y-10.,p.z+17.1),.243);
  return sum;
}
vec3 surfaceWater(vec3 V,float sun,float shade){
  bool river=vWorld.y<0.;
  vec2 p=vWorld.xz*(river?vec2(.031,.29):vec2(.155,.43));
  float a=grain(p+timeSec*vec2(.003,.027),4.)-1.;
  float b=grain(p.yx*.57-timeSec*vec2(.007,.017),4.)-1.;
  vec3 nor=normalize(vec3(a*.18,1.,b*.27));
  vec3 R=reflect(-V,nor);
  float fres=pow5(1.-clamp(dot(V,nor),0.,1.));
  float glint=pow(max(0.,dot(R,normalize(mix(sunDay,sunLate,dusk)))),270.);
  vec3 env=domeColor(R,2.);
  if(abs(vWorld.y-waterPlane)<.03){
    vec2 uv=gl_FragCoord.xy/screenSize;
    vec2 offset=vec2(a,b)*(river?.075:.031);
    vec3 view=texture(mirror,clamp(uv+offset,.001,.999)).rgb;
    env=mix(env,view,.96);
  }
  float bd=river?min(abs(vWorld.z-162.),abs(vWorld.z-232.)):7.4-distance(vWorld.xz,vec2(87.6,77.));
  float bank=smoothstep(.01,1.,bd*(river?.22:.99)+a*.26);
  vec3 depth=river?vec3(.275,.351,.305):vec3(.062,.118,.115);
  depth*=mix(.51,1.02,bank)*(.67+.35*sun)*(.75+.25*shade);
  depth*=mix(vec3(1.),vec3(.15,.22,.28),night);
  vec3 c=mix(depth,env,(river?.13:.36)+fres*.55);
  c+=vec3(.96,.81,.57)*glint*(1.-night)*sun;
  if(river){
    // Contact under the waterline and fine chop alongside the hull.
    vec2 delta=vWorld.xz-vec2(26.94,212.33);
    float hull=length(max(abs(delta)-vec2(18.4,3.08),0.));
    c*=.47+.53*smoothstep(.08,2.56,hull+.37*a);
    c+=.092*vec3(.898,.933,.852)*exp(-hull*.63)*abs(b);
  }
  return c*(1.+.084*a);
}
// Every pane has a different offline ray-traced hemisphere facing its outer
// normal. The view vector moves across it, separately from the distant sky.
vec3 glazing(vec3 n,vec3 V,vec3 R,vec3 L,float direct,float ao,float fold){
  vec2 q=fract(vUv),cell=floor(vUv);
  float room=hash(vec2(probe,83.11));
  float unit=hash(vec2(probe,37.28)+cell);
  vec3 right=normalize(cross(vec3(0.,1.,0.),n)+vec3(.00001,0.,0.));
  vec2 uv=vec2(atan(dot(R,right),max(.0001,dot(R,n))),asin(clamp(R.y,-1.,1.)))/PI+.5;
  // Slight differences in pane orientation break up long reflections.
  uv+=(unit-.5)*vec2(.005,.004)+.0025*(q-.5);
  vec2 field=vec2(mod(probe,64.),floor(probe/64.));
  vec2 res=vec2(56.,36.);
  vec4 obstruction=texture(fieldMap,(field*res+clamp(uv*res,vec2(.6),res-.6))/fieldSize);
  vec3 environment=domeColor(R,1.74);
  vec3 surroundings=obstruction.rgb*mix(vec3(1.),vec3(1.06,.78,.66),dusk);
  surroundings*=mix(vec3(1.),vec3(.24,.32,.52),night);
  vec3 reflected=mix(environment,surroundings,obstruction.a);
  // Parallax behind the glass: recess, transom, partly drawn curtains.
  vec2 inward=vec2(dot(V,right),V.y)*.140/max(.35,abs(dot(n,V)));
  vec2 view=q-inward;
  float jamb=smoothstep(0.,.12,min(view.y,1.-view.y));
  float curtain=step(.18,room)*smoothstep(.015,.05,abs(view.x-.515)-max(-.12,room*.66-.205));
  float folds=.85+.13*sin(34.5*view.x+unit*2.)+.06*cos(view.x*67.)+.13*(fold-1.);
  vec3 linen=mix(vec3(.51,.452,.374),vec3(.686,.669,.604),room)*folds;
  vec3 interior=mix(vec3(.08,.094,.103),linen,curtain*(.42+.58*direct)*jamb);
  float rim=pow5(1.-max(0.,abs(dot(n,V))));
  float reflectance=clamp(.35+rim*.53+.21*(1.-curtain)+.143*(unit-.5),.12,.94);
  vec3 glass=mix(interior,reflected,reflectance)*vec3(.934,.987,1.004);
  glass*=.57+.47*ao;
  glass+=vec3(1.,.893,.69)*pow(max(0.,dot(R,L)),288.)*direct;
  vec2 fw=max(fwidth(vUv),vec2(.0001));
  vec2 edge=min(q,1.-q);
  vec2 frame=smoothstep(vec2(.009)-fw*.45,vec2(.018)+fw*.45,edge);
  float transom=smoothstep(.005-fw.y*.44,.017+fw.y*.48,abs(q.y-.735));
  float bar=mix(frame.x*frame.y*transom,.944,smoothstep(.175,.65,max(fw.x,fw.y)));
  glass*=.89+.11*smoothstep(0.,.057,min(edge.x,edge.y));
  float lit=step(.52,room);
  vec3 warm=mix(vec3(1.,.669,.341),vec3(1.0,.893,.707),unit);
  vec3 lamp=warm*(.70+.24*jamb)*(.77+.23*folds);
  vec3 after=mix(vec3(.066,.096,.137)+reflected*.16,lamp,lit*(.83+.08*unit));
  glass=mix(glass,after,night);
  vec3 trim=vec3(.17,.164,.154)*(.68+.41*direct-.53*night);
  return mix(trim,glass,bar);
}
void main(){
  if(mirrorY>-90.&&(vWorld.y<mirrorY+.014||kind==13))discard;
  bool leaf=kind==10||kind==11;
  bool glazed=kind==6;
  bool unbaked=vLight.x<0.;
  vec3 eye=cameraPosition;
  if(mirrorY>-90.)eye.y=mirrorY*2.-eye.y;
  vec3 toEye=eye-vWorld;
  float dist=max(.01,length(toEye));
  vec3 V=toEye/dist;
  vec3 n=normalize(vNormal+vec3(.000001));
  vec3 L=normalize(mix(sunDay,sunLate,dusk));
  float layer=float(min(kind,11));
  if(kind==19)layer=0.;
  if(kind==20)layer=8.;
  vec2 uv=vUv;
  // Registered joints cross the seams between independently meshed bays.
  if(kind==1&&abs(n.y)<.15){
    uv=vec2(abs(n.z)>abs(n.x)?vWorld.x:vWorld.z,vWorld.y)/3.2;
  }
  // Planar coordinates on the bends of the running track prevent the
  // pigment stretching into rays at the centre of each semicircle.
  if((kind==4||kind==5)&&n.y>.94)uv=vWorld.xz/(kind==4?6.:5.);
  vec4 tx=texture(surf,vec3(uv,layer));
  if(leaf){
    vec3 paper=normalize(cross(dFdx(vWorld),dFdy(vWorld)));
    float side=smoothstep(.043,.245,abs(dot(paper,V)));
    if(tx.a*(.32+.68*side)<.364)discard;
  }
  float glyph=1.;
  if(kind==12){
    glyph=texture(signMap,vUv,-.58).r;
    if(glyph<.36)discard;
  }
  vec3 dm=unbaked?vec3(.965,.974,.965):texture(lightMap,vLight).rgb;
  float ambient=clamp(dm.g,.32,1.);
  float day=clamp((dm.r-ambient*.39)/.61,0.,1.);
  float late=clamp((dm.b-ambient*.39)/.61,0.,1.);
  float vis=mix(day,late,dusk);
  float ao=clamp((ambient-.308)/.692,0.,1.);
  float up=clamp(n.y*.5+.5,0.,1.);
  vec3 col=vPaint;
  float mottling=tx.r*1.49123;
  if(kind<12||kind==19)col*=mix(1.,mottling,kind==5?.7:kind==4?.68:1.);
  if(kind==1){
    float band=grain(uv*.29,0.);
    float patina=grain(uv*vec2(.68,.15),7.);
    col*=.88+.072*band+.048*patina;
    col*=mix(.867,1.,smoothstep(.14,1.6,vWorld.y));
    col*=vec3(.955,.962,.984);
    // Mortar joints and a light chalk bloom on the fired faces.
    float chalk=clamp(1.31-mottling,0.,.75);
    col=mix(col,vec3(.467,.415,.371),.16*chalk);
    col*=.968+.035*grain(vWorld.xy*1.17,8.);
  }
  if(kind==19){
    vec2 p=vec2(abs(n.z)>abs(n.x)?vWorld.x:vWorld.z,vWorld.y);
    float run=grain(p*vec2(.29,.078),7.);
    float blot=grain(p*.41,8.);
    float stain=smoothstep(.86,1.37,run*.52+blot*.48)*max(.32,smoothstep(8.45,10.13,vWorld.y));
    col*=.989-.243*stain;
    col*=mix(.73,1.,smoothstep(.05,.39,vWorld.y));
    col*=vec3(1.,1.006,1.018);
  }
  if(kind==2){
    col*=mix(.941,1.052,smoothstep(.662,1.21,grain(uv*.123,4.)));
    col*=vec3(.844,.844,.866);
    col*=.848+.152*grain(uv*vec2(.713,.229),7.);
  }
  if(kind==3){
    vec2 p=vWorld.xz*.023;
    col*=.69+.23*grain(p,8.)+.08*grain(uv*.62,7.);
    col*=vec3(.887,.919,.946);
    // Silicate aggregate, mismatched replacement flags and thin damp seams.
    vec2 flags=vWorld.xz*vec2(7.,12.)/4.8;
    flags.x+=.5*mod(floor(flags.y),2.);
    float slab=hash(floor(flags));
    col*=.924+.063*slab+.044*grain(uv*2.88,5.);
    col*=mix(.976,1.005,step(.15,slab));
  }
  if(kind==4){
    col*=.62+.38*grain(vWorld.xz*.027,4.);
    col*=.832+.168*grain(vWorld.xz*.391,4.);
    col*=vec3(.878,.846,.717);
  }
  if(kind==5){
    col*=.729+.163*grain(vWorld.xz*.021,8.)+.058*grain(uv*.312,7.);
    col*=.79+.21*grain(uv*1.211,8.);
    if(vWorld.z>131.7&&vWorld.z<149.15){
      float t=abs(mod(vWorld.z-140.51,4.38)-2.19);
      float tyre=abs(t-.764);
      col*=.936+.095*smoothstep(.083,.45,tyre+.087*grain(uv*.77,4.));
    }else if(vWorld.z< -42.)col*=vec3(.905,.929,.948);
  }
  if(kind==8||kind==20){
    vec3 w=vWorld;
    vec3 blend=pow(abs(n),vec3(3.));
    blend/=max(.001,blend.x+blend.y+blend.z);
    float raked=dot(blend,vec3(grain(w.zy*.54,8.),grain(w.xz*.521,8.),grain(w.xy*.473,8.)));
    float pits=grain(vec2(w.x+w.z*.34,w.y+w.z*.58)*2.154,8.);
    col=vPaint*(.28+.48*raked+.24*pits);
    if(kind==20){
      vec3 p=w-vec3(.123,.22,90.99);
      float x=p.x-.11*p.y+.086*sin(p.y*1.73+2.5*p.z)+.057*cos(2.7*p.z+1.7*p.x);
      float y=p.y-.063*p.x+.037*sin(2.53*p.z+3.43*p.x);
      float z=p.z+.083*cos(p.x*3.25-p.y*.56)+.103*sin(1.34*p.y+p.x);
      float weather=grain(p.xy*.173+p.z*.061,8.);
      float fissure=abs(sin((x+.132*y-.12*z)*3.27+1.13*cos(3.03*x+.42*y)+.37*sin(3.17*y+z)+.252*(pits-1.)));
      float split=abs(sin(y*1.42+.18*x+.128*z+.061*sin(6.*x)+.126*(pits-1.)));
      float cracks=min(smoothstep(.005,.109,fissure),smoothstep(.009,.054,split));
      float erosion=smoothstep(.828,1.139,weather*.75+pits*.25);
      col*=mix(1.-(.22+.469*erosion)*(1.-cracks),1.,smoothstep(.025,.13,fwidth(x)));
      col*=.762+.234*weather+.131*(pits-1.);
      col*=vec3(.964,.989,1.041);
    }else{
      col*=vec3(.874,.912,.957);
      col*=.65+.35*smoothstep(.42,.847,w.y);
    }
  }
  if(kind==21){
    vec3 p=vWorld;
    vec2 slope=vec2(p.x+.044*p.z,p.y-.069*p.z-.117*p.x);
    float lo=grain(slope*.012,8.);
    float mid=grain(slope*.033,4.);
    float hi=grain(slope*.153,9.);
    float needles=grain(vec2(slope.y*.312,slope.x*.283),4.);
    float woods=.974+(lo-1.)*.24+(mid-1.)*.893+(hi-1.)*1.33+(needles-1.)*.981;
    col*=max(.26,woods)*mix(vec3(.786,.921,.865),vec3(1.03,1.006,.884),clamp(lo-.476,0.,1.));
  }
  if(kind==9){
    col*=.715+.24*grain(vWorld.xz*.64,9.);
    col*=vec3(.843,.784,.71);
  }
  if(leaf){
    float radius=length(uv-.5);
    col*=vec3(.895,.884,.972)*(.779+.348*(1.-radius));
    col=mix(col,vec3(.203,.218,.136),.056);
    if(kind==11)col*=1.098;
    ao=clamp((ambient-.42)/.58,.06,1.);
  }
  if((kind==1||kind==2||kind==3||kind==19)&&dist<106.){
    // Screen derivatives of the actual texture: perturb only the direct
    // lighting normal; projected masks and silhouette are left unchanged.
    vec3 dx=dFdx(vWorld),dy=dFdy(vWorld);
    vec3 sx=cross(dy,n),sy=cross(n,dx);
    float d=dot(dx,sx);
    float height=(kind==1?.0076:kind==2?.016:.005)*mottling;
    vec3 tilt=sign(d)*(sx*dFdx(height)+sy*dFdy(height));
    n=normalize(n-clamp(tilt/max(.000001,abs(d)),vec3(-.24),vec3(.24))*(1.-smoothstep(48.,106.,dist)));
  }
  vec3 R=reflect(-V,n);
  float ndl=dot(n,L);
  float diffuse=mix(max(0.,dot(sunDay,n))*day,max(0.,dot(sunLate,n))*late,dusk);
  if(leaf){
    float transmission=pow(max(0.,dot(L,-V)),3.);
    diffuse=(.117+.883*vis)*(.145+max(0.,ndl)*.808+max(0.,-ndl)*.34+transmission*.49);
    col*=mix(vec3(.817,.898,1.04),vec3(1.024,1.,.912),vis);
  }
  vec3 skyLight=mix(vec3(.235,.312,.427),vec3(.174,.197,.296),dusk);
  vec3 bounce=mix(vec3(.158,.124,.09),vec3(.099,.072,.058),dusk);
  vec3 ambientLight=(skyLight*(.35+.65*up)+bounce*(1.-up))*(.205+.795*ao);
  vec3 sunLight=mix(vec3(1.771,1.511,1.245),vec3(1.674,.796,.354),dusk)*diffuse;
  vec3 albedo=linearize(col);
  vec3 energy=albedo*(ambientLight+sunLight);
  float spec=max(0.,dot(R,L));
  float fres=pow5(1.-min(abs(dot(n,V)),1.));
  if(kind==16){
    energy+=linearize(domeColor(R,4.))*(.035+.124*fres)*(.28+.72*ao);
    energy+=vec3(1.,.85,.64)*pow(spec,62.)*.69*vis;
  }
  if(kind==2||kind==3||kind==19)
    energy+=vec3(.86,.783,.65)*pow(spec,13.)*vis*.054+fres*.019*ao;
  vec3 color=display(energy);
  vec3 after=col*vec3(.265,.345,.511)*(.38+.62*ao)*(.81+.24*up);
  if(night>.001&&(kind==0||kind==1||kind==3||kind==4||kind==5||kind==8||kind==19)){
    float lamps=illumination(vWorld);
    after+=col*vec3(1.,.635,.283)*lamps*(.32+.68*ao);
  }
  if(kind==12){
    float raised=step(.7,vPaint.r);
    color=col*(.739+.371*max(.0,ndl))*(.89+.112*glyph);
    color+=raised*pow(spec,24.)*.12;
    after=col*mix(vec3(.45,.47,.525),vec3(1.,.816,.612),raised);
  }
  if(kind==14){color=col*(.76+.28*diffuse);after=col*vec3(1.34,1.06,.714);}
  if(kind==18){
    float wear=.83+.147*grain(vWorld.xz*.19,8.);
    color=col*(.44+.56*vis)*wear;
    after=col*vec3(.29,.327,.388)*wear;
  }
  if(kind==15){
    vec2 q=fract(vUv);
    float room=hash(floor(vUv)+floor(vWorld.xz*.01));
    float glass=step(.15,q.x)*step(q.x,.826)*step(.209,q.y)*step(q.y,.82);
    float mullion=step(.024,abs(q.x-.484));
    vec3 pane=mix(vec3(.146,.236,.291),vec3(.539,.653,.711),room)*(.91+.18*diffuse);
    float spandrel=smoothstep(.031,.066,abs(q.y-.589));
    pane*=.819+.181*spandrel;
    float casing=smoothstep(.021,.083,abs(q.x-.744));
    color=mix(color,pane,glass*(.57+.43*mullion)*(.57+.43*casing));
    float base=step(.87,q.y);
    color*=1.-.126*base-.077*step(.947,q.y);
    color=mix(color,vec3(.519,.515,.486),.175*step(.93,q.x));
    color*=.81+.19*smoothstep(.1,51.,vWorld.y);
    after=mix(after,vec3(1.,.793,.493),step(.73,room)*glass*.82);
  }
  color=mix(color,after,night);
  if(glazed)color=glazing(n,V,R,L,vis,ao,mottling);
  if(kind==13)color=surfaceWater(V,vis,ambient);
  float radius=max(abs(vWorld.x)*1.02,abs(vWorld.z+9.)*.85);
  float beyond=max(0.,radius-147.);
  float haze=max(0.,dist-15.-.568*focus)*.000854+beyond*.0026;
  haze+=smoothstep(148.,231.,radius)*.187;
  if(kind==15)haze+=.067;
  haze*=mix(1.,.71,smoothstep(218.,283.,vWorld.z));
  float f=1.-exp(-haze*(1.-night*.36));
  vec3 mist=mix(vec3(.807,.858,.913),vec3(.969,.746,.652),dusk);
  mist=mix(mist,vec3(.177,.238,.358),night);
  color=mix(color,mist,f);
  // A small, screen-space quantisation dither avoids bands in distant haze.
  color=(color-.34)*1.052+.34;
  color=mix(color,vec3(dot(color,vec3(.229,.627,.144))),.061);
  color+=.0062*(hash(gl_FragCoord.xy)-.5);
  result=vec4(color,1.);
}
`
export const skyVertex=/* glsl */`
out vec3 beam;
void main(){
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
  if(mirrorY>-90.)d.y=-d.y;
  vec3 color=domeColor(d,.33);
  float disc=dot(d,normalize(mix(sunDay,sunLate,dusk)));
  color+=vec3(1.,.704,.467)*(.185*pow(max(0.,disc),171.)+.65*smoothstep(.99971,.99994,disc))*(1.-night);
  color+=.005*(hash(gl_FragCoord.xy)-.5);
  result=vec4(color,1.);
}
`
