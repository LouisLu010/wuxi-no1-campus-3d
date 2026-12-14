// Offline irradiance atlas for a static maquette. The web build needs only the baked WebP.
// Intel Embree 4 supplies ray/triangle intersections. The atlas layout is owned by geometry.js.
#include <embree4/rtcore.h>
#include <algorithm>
#include <array>
#include <cmath>
#include <chrono>
#include <cstdio>
#include <cstdlib>
#include <cstdint>
#include <vector>
#include <omp.h>
using namespace std;

struct V {
  float x,y,z;
  V operator+(V a)const{return {x+a.x,y+a.y,z+a.z};}
  V operator-(V a)const{return {x-a.x,y-a.y,z-a.z};}
  V operator*(float t)const{return {x*t,y*t,z*t};}
};
float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
V cross(V a,V b){return {a.y*b.z-b.y*a.z,a.z*b.x-b.z*a.x,a.x*b.y-b.x*a.y};}
V unit(V a){return a*(1.f/sqrtf(max(1.e-12f,dot(a,a))));}
V mix(V a,V b,float t){return a+(b-a)*t;}
struct Face {V a,b,c,d,n; float kind,x,y,w,h;};
static_assert(sizeof(Face)==20*sizeof(float));
struct I {unsigned int a,b,c;};
struct Pixel {uint8_t r,g,b;};
static RTCScene world;
static V day,sunset;
static vector<unsigned> sourceIndex;
static vector<Face> faces;
static vector<Pixel> colors;
static unsigned char mask[2][256*256];
// Intersect real leaf silhouettes rather than shrinking opaque squares.
// The triangle pair follows the exact quad tessellation used by the browser.
void cutouts(const RTCFilterFunctionNArguments *args){
  for(unsigned i=0;i<args->N;i++){
    if(!args->valid[i])continue;
    const auto id=RTCHitN_primID(args->hit,args->N,i);
    int layer=int(faces[sourceIndex[id/2]].kind)-10;
    if(layer<0||layer>1)continue;
    float u=RTCHitN_u(args->hit,args->N,i),v=RTCHitN_v(args->hit,args->N,i);
    if(id&1)v+=u;else u+=v;
    const int x=clamp(int(256*u),0,255),y=clamp(int(256*v),0,255);
    if(mask[layer][y*256+x]<96)args->valid[i]=0;
  }
}
static int nsun,nao;
static array<V,256> dayRays,eveningRays;
static array<V,256> inc;
static array<float,256> rangeAO;

static uint32_t hash32(uint32_t x){
  x^=x>>16; x*=0x7feb352d; x^=x>>15; x*=0x846ca68b; x^=x>>16; return x;
}
bool clearRay(V p,V d,float range){
  RTCRay ray{};
  ray.org_x=p.x;ray.org_y=p.y;ray.org_z=p.z;
  ray.dir_x=d.x;ray.dir_y=d.y;ray.dir_z=d.z;
  ray.tnear=.016f;ray.tfar=range;ray.mask=0xffffffff;
  rtcOccluded1(world,&ray);
  return ray.tfar>0;
}
void samples(){
  auto cone=[](V a,float spread,int i,int count){
    const V u=unit(cross(a,V{0,1,0})),v=cross(u,a);
    float r=spread*sqrtf((i+.52f)/count),theta=2.39996f*i;
    return unit(a+u*(r*sinf(theta))+v*(r*cosf(theta)));
  };
  for(int i=0;i<nsun;i++) {
    dayRays[i]=cone(day,.010f,i,nsun);
    eveningRays[i]=cone(sunset,.018f,i,nsun);
  }
  for(int i=0;i<nao;i++){
    float u=(i+.5f)/nao,r=sqrtf(u),t=2.39996f*i;
    inc[i]={cosf(t)*r,sinf(t)*r,sqrtf(1-u)};
    rangeAO[i]=(i%4==0)?1.06f:((i%4==1)?3.18f:((i%4==2)?10.7f:28.f));
  }
}
inline uint8_t quantize(float x){return uint8_t(clamp(x*255.f+.5f,0.f,255.f));}
Pixel irradiance(V p,V n, V u,V v,int ix,bool leaf){
  // A directed visibility term from two different skies, plus cosine-sampled contact occlusion.
  const uint32_t rnd=hash32(ix);
  const float rot=(rnd&65535)*.0000958738f;
  const float C=cosf(rot),S=sinf(rot);
  V tu=u*C+v*S,tv=u*(-S)+v*C;
  float ao=0,dir=0,dusk=0;
  for(int i=0;i<nao;i++){
    const V ray=inc[i];
    ao+=clearRay(p,tu*ray.x+tv*ray.y+n*ray.z,rangeAO[i]);
  }
  for(int i=0;i<nsun;i++){
    dir+=clearRay(p,dayRays[i],154);
    dusk+=clearRay(p,eveningRays[i],205);
  }
  ao=ao/nao;dir/=nsun;dusk/=nsun;
  const float ambient=leaf?.44f+.56f*ao:.33f+.67f*ao;
  // Bias all three channels toward the same ambient base for stable WebP chroma.
  return {quantize(ambient*.39f+dir*.61f),quantize(ambient),quantize(ambient*.39f+dusk*.61f)};
}
// A local hemispherical reflection field for each pane. Intersect actual
// campus geometry, including its cast shadows. Misses stay transparent so
// glazing can reflect the high-frequency, time-dependent sky at runtime.
struct RGBA { uint8_t r,g,b,a; };
static_assert(sizeof(RGBA)==4);
void bakeProbes(const vector<Pixel>& light,int size,int quality){
  constexpr int W=56,H=36,C=64;
  vector<unsigned> windows;
  for(size_t i=0;i<faces.size();i++)if(faces[i].kind==6)windows.push_back(i);
  vector<RGBA> probes(((windows.size()+C-1)/C)*H*W*C,{0,0,0,0});
  const int samples=quality<2?1:quality==2?3:6;
  #pragma omp parallel for schedule(dynamic,2)
  for(size_t id=0;id<windows.size();id++){
    const Face& f=faces[windows[id]];
    const V p=(f.a+f.b+f.c+f.d)*.25f;
    const V n=unit(f.n),u=unit(cross({0,1,0},n)),v=cross(n,u);
    const V origin=p+n*.14f;
    for(int j=0;j<H;j++)for(int i=0;i<W;i++){
      const auto out=((id/C)*H+j)*(W*C)+id%C*W+i;
      V rgb={0,0,0}; float hits=0;
      const float phase=6.2831853f*(hash32(out)&65535)/65535.f;
      for(int k=0;k<samples;k++){
        const float r=samples==1?0.f:.66f*sqrtf((k+.5f)/samples);
        const float angle=phase+k*2.39996f;
        const float a=3.14159265f*((i+.5f+r*sinf(angle))/W-.5f);
        const float b=3.14159265f*((j+.5f+r*cosf(angle))/H-.5f);
        const V d=(u*sinf(a)+n*cosf(a))*cosf(b)+v*sinf(b);
        RTCRayHit ray{};
        ray.ray.org_x=origin.x;ray.ray.org_y=origin.y;ray.ray.org_z=origin.z;
        ray.ray.dir_x=d.x;ray.ray.dir_y=d.y;ray.ray.dir_z=d.z;
        ray.ray.tnear=.25f;ray.ray.tfar=195.f;ray.ray.mask=0xffffffff;
        ray.hit.geomID=RTC_INVALID_GEOMETRY_ID;
        rtcIntersect1(world,&ray);
        if(ray.hit.geomID==RTC_INVALID_GEOMETRY_ID)continue;
        const auto hitId=sourceIndex[ray.hit.primID/2];
        const Face& hit=faces[hitId]; const Pixel albedo=colors[hitId];
        float tx=ray.hit.u,ty=ray.hit.v;
        if(ray.hit.primID&1)ty+=tx;else tx+=ty;
        if(hit.w<0)swap(tx,ty);
        const int X=int(hit.x)-1+int(tx*fabsf(hit.w)+.5f);
        const int Y=int(hit.y)-1+int(ty*hit.h+.5f);
        const Pixel lm=light[Y*size+X];
        const float ambient=lm.g*.00392157f;
        const float sun=clamp((lm.r*.00392157f-ambient*.39f)/.61f,0.f,1.f);
        const float gain=(.44f*ambient+.73f*sun*max(0.f,dot(day,hit.n)))*.00392157f;
        const V color=V{float(albedo.r),float(albedo.g),float(albedo.b)}*gain;
        rgb=rgb+mix(color,{.66f,.74f,.82f},1.f-expf(-ray.ray.tfar*.00185f));
        hits++;
      }
      if(hits)probes[out]={quantize(rgb.x/hits),quantize(rgb.y/hits),quantize(rgb.z/hits),quantize(hits/samples)};
    }
  }
  FILE* out=fopen(".tmp/reflect.rgba","wb");
  if(!out || fwrite(probes.data(),sizeof(RGBA),probes.size(),out)!=probes.size())exit(1);
  fclose(out);
}
int main(int argc,char** argv){
  const int quality=argc>1?atoi(argv[1]):2;
  nsun=quality==0?1:quality==1?4:quality==2?10:22;
  nao=quality==0?3:quality==1?10:quality==2?26:60;
  auto start=chrono::steady_clock::now();
  FILE* file=fopen(".tmp/faces.bin","rb");
  if(!file)return 1;
  int spec[3];
  if(fread(spec,sizeof(int),3,file)!=3)return 1;
  int size=spec[0],height=spec[1],count=spec[2];
  if(size<1||height<1||count<0||height>size||size>8192)return 1;
  if(fread(&day,sizeof(V),1,file)!=1||fread(&sunset,sizeof(V),1,file)!=1)return 1;
  day=unit(day); sunset=unit(sunset);samples();
  faces.resize(count);
  if(int(fread(faces.data(),sizeof(Face),count,file))!=count)return 1;
  colors.resize(count);
  if(int(fread(colors.data(),sizeof(Pixel),count,file))!=count)return 1;
  fclose(file);
  file=fopen(".tmp/masks.bin","rb");
  if(!file||fread(mask,1,sizeof(mask),file)!=sizeof(mask))return 1;
  fclose(file);
  RTCDevice device=rtcNewDevice(nullptr);
  if(!device)return 1;
  world=rtcNewScene(device);
  vector<V> vertices;
  vector<I> indices;
  for(auto& f:faces){
    if(f.x==0||f.kind==12||f.kind==13||f.kind==18)continue;
    unsigned k=vertices.size();
    sourceIndex.push_back(&f-faces.data());
    for(const V p:{f.a,f.b,f.c,f.d})vertices.push_back(p);
    indices.push_back({k,k+1,k+2});
    indices.push_back({k,k+2,k+3});
  }
  RTCGeometry mesh=rtcNewGeometry(device,RTC_GEOMETRY_TYPE_TRIANGLE);
  rtcSetSharedGeometryBuffer(mesh,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT3,vertices.data(),0,sizeof(V),vertices.size());
  rtcSetSharedGeometryBuffer(mesh,RTC_BUFFER_TYPE_INDEX,0,RTC_FORMAT_UINT3,indices.data(),0,sizeof(I),indices.size());
  rtcSetGeometryIntersectFilterFunction(mesh,&cutouts);
  rtcSetGeometryOccludedFilterFunction(mesh,&cutouts);
  rtcCommitGeometry(mesh);rtcAttachGeometry(world,mesh);rtcReleaseGeometry(mesh);rtcCommitScene(world);
  printf("Baking %d faces into %d x %d, %d AO and 2 x %d shadow rays, %d threads\n",count,size,height,nao,nsun,omp_get_max_threads());
  fflush(stdout);
  vector<Pixel> pixels(size*height,{245,245,245});
  #pragma omp parallel for schedule(dynamic,16)
  for(int k=0;k<count;k++){
    const Face& f=faces[k];
    if(f.x==0)continue;
    const int x=int(f.x)-1,y=int(f.y)-1,w=abs(int(f.w)),h=int(f.h);
    const V n=unit(f.n);
    const V u=unit(cross(n,fabsf(n.y)>.91f?V{1,0,0}:V{0,1,0})),v=cross(n,u);
    const bool leaf=f.kind==10||f.kind==11;
    for(int j=0;j<=h;j++)for(int i=0;i<=w;i++){
      float a=w?clamp(float(i)/w,.19f/w,1.f-.19f/w):.5f;
      float b=h?clamp(float(j)/h,.19f/h,1.f-.19f/h):.5f;
      if(f.w<0)swap(a,b);
      const V p=mix(mix(f.a,f.b,a),mix(f.d,f.c,a),b)+n*(leaf?.18f:.014f);
      const int id=(y+j)*size+x+i;
      pixels[id]=irradiance(p,n,u,v,id,leaf);
    }
  }
  bakeProbes(pixels,size,quality);
  rtcReleaseScene(world);rtcReleaseDevice(device);
  FILE* out=fopen(".tmp/light.rgb","wb");
  if(!out)return 1;
  auto written=fwrite(pixels.data(),sizeof(Pixel),pixels.size(),out);
  fclose(out);
  printf("Baked %zu pixels in %.2f s\n",written,chrono::duration<double>(chrono::steady_clock::now()-start).count());
  return written==pixels.size()?0:2;
}
