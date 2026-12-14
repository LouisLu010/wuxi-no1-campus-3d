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
    dayRays[i]=cone(day,.033f,i,nsun);
    eveningRays[i]=cone(sunset,.038f,i,nsun);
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
  vector<Face> faces(count);
  if(int(fread(faces.data(),sizeof(Face),count,file))!=count)return 1;
  fclose(file);
  RTCDevice device=rtcNewDevice(nullptr);
  if(!device)return 1;
  world=rtcNewScene(device);
  vector<V> vertices;
  vector<I> indices;
  for(auto& f:faces){
    if(f.x==0||f.kind==12||f.kind==13||f.kind==18)continue;
    unsigned k=vertices.size();
    const V center=(f.a+f.b+f.c+f.d)*.25f;
    const float sizeScale=f.kind==10?.615f:f.kind==11?.52f:1.f;
    for(const V p:{f.a,f.b,f.c,f.d})vertices.push_back(mix(center,p,sizeScale));
    indices.push_back({k,k+1,k+2});
    indices.push_back({k,k+2,k+3});
  }
  RTCGeometry mesh=rtcNewGeometry(device,RTC_GEOMETRY_TYPE_TRIANGLE);
  rtcSetSharedGeometryBuffer(mesh,RTC_BUFFER_TYPE_VERTEX,0,RTC_FORMAT_FLOAT3,vertices.data(),0,sizeof(V),vertices.size());
  rtcSetSharedGeometryBuffer(mesh,RTC_BUFFER_TYPE_INDEX,0,RTC_FORMAT_UINT3,indices.data(),0,sizeof(I),indices.size());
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
  rtcReleaseScene(world);rtcReleaseDevice(device);
  FILE* out=fopen(".tmp/light.rgb","wb");
  if(!out)return 1;
  auto written=fwrite(pixels.data(),sizeof(Pixel),pixels.size(),out);
  fclose(out);
  printf("Baked %zu pixels in %.2f s\n",written,chrono::duration<double>(chrono::steady_clock::now()-start).count());
  return written==pixels.size()?0:2;
}
