"""Author repeatable procedural material maps and cutout glyphs from open fonts.

Run with Python 3.10+, Pillow, SciPy and NumPy. See README for the open typefaces.
No images, map tiles or other third-party artwork are read by this script.
"""
from pathlib import Path
import math
import os
import random

import numpy as np
from scipy.ndimage import gaussian_filter
from PIL import Image, ImageDraw, ImageFont

rng=np.random.default_rng(1911)
random.seed(1911)
N=512
Y,X=np.mgrid[0:N,0:N]/N
tau=2*math.pi
output=Path('public')
def noise(size,amount=1,stretch=1):
    a=gaussian_filter(rng.standard_normal((N,N)),(size*stretch,size),mode='wrap')
    return a/(a.std()+1.e-8)*amount

def surface(d):
    return Image.fromarray(np.clip(d*171,0,255).astype(np.uint8),'L').convert('RGBA')

def jitter(nx,ny,amount=1,brick=False):
    ix=((X*nx+((Y*ny).astype(int)%2)*.5*brick)%nx).astype(int)
    iy=(Y*ny).astype(int)
    return rng.normal(0,amount,(ny,nx))[iy,ix]

def masonry(nx,ny,mortar,amount,stretch=False):
    dx=(X*nx+((Y*ny).astype(int)%2)*.5*stretch)%1
    dy=(Y*ny)%1
    md=np.minimum(np.minimum(dx,1-dx)*N/nx,np.minimum(dy,1-dy)*N/ny)
    out=1+noise(.36,.039)+noise(2.2,.024)+noise(11,.019)+jitter(nx,ny,amount,stretch)
    out+=.085*np.exp(-dx*40)+.087*np.exp(-dy*23)-.058*np.exp((dy-1)*24)
    return out*(1-np.exp(-md**2/.62))+mortar*np.exp(-md**2/.62)

def grass():
    n=1+noise(.25,.19)+noise(.89,.071)+noise(4,.052)+noise(17,.031)+noise(52,.024)
    return n

def sprays(flowers=False):
    # The alpha and transmittance of a branched spray. Source data for both
    # the Embree occlusion filter and the WebGL renderer. The background is
    # transparent. The broad shape comes from the tips of forked twigs.
    im=Image.new('RGBA',(N,N),(128,128,128,0))
    d=ImageDraw.Draw(im)
    r=random.Random(431 if flowers else 162)
    def grey(v):
        v=int(max(4,min(255,v)))
        return (v,v,v,255)
    def blade(x,y,length,t,brightness,wide):
        u,v=math.cos(t),math.sin(t)
        def p(a,b):
            return (x+length*(a*u-b*wide*v),y+length*(a*v+b*wide*u))
        pts=[p(a,b) for a,b in [(0,0),(.26,-.71),(.57,-1),(.91,-.27),(1,0),(.69,.75),(.41,.91),(.13,.45)]]
        d.polygon(pts,grey(brightness))
        d.polygon([p(0,0),p(.57,-.98),p(1,0)],grey(brightness*1.162))
        d.line([p(0,0),p(.78,0)],grey(brightness*1.22),1)
    tips=[]
    def twig(x,y,t,length,it):
        toward=t+r.uniform(-.36,.36)
        u,v=math.cos(toward),math.sin(toward)
        ox,oy=x+length*u,y+length*v
        if min(ox,oy,N-ox,N-oy)<23:return
        d.line((x,y,ox,oy),grey(61+15*(3-it)),max(1,it))
        if it:
            for j in [-1,1]:
                twig(ox,oy,toward+j*r.uniform(.26,1.07),length*r.uniform(.57,.85),it-1)
            if it==2:twig(x+.55*u*length,y+.55*v*length,toward+r.choice([-1,1])*1.16,length*.66,it-1)
        else:
            tips.append((x,y,ox,oy,toward))
    for j in range(13):
        a=j*2.399963+r.uniform(-.21,.21)
        twig(254,243,a,r.uniform(39,96),3)
    r.shuffle(tips)
    for x,y,ox,oy,a in tips:
        lum=r.uniform(84,195)+.104*(oy-243)
        for j in range(11 if not flowers else 17):
            u=r.uniform(-.43,1.57)
            s=a+(-1 if j%2 else 1)*r.uniform(.17,1.73)
            px=x+(ox-x)*u+r.uniform(-6,6)
            py=y+(oy-y)*u+r.uniform(-6,6)
            if min(px,py,N-px,N-py)<24:continue
            blade(px,py,r.uniform(12,27),s,lum+r.uniform(-27,45),r.uniform(.147,.414))
            if flowers and r.random()<.31:
                for k in range(5):
                    blade(px,py,r.uniform(5,11),s+tau*k*.2,r.uniform(162,240),.39)
    return im
def materials():
    roofx=(X*20)%1
    roofy=(Y*9)%1
    roof=1+np.sin(tau*roofx)*.093+.11*np.cos(tau*roofx)+noise(.6,.029)+jitter(20,9,.045)
    roof-=.2*np.exp(-roofy*22)+.14*np.exp(-roofx*42)
    roof+=.12*np.exp((roofy-1)*29)
    limestone=1+noise(.21,.072)+noise(3,.014)+noise(49,.022)+noise(15,.016,3.5)
    asphalt=1+noise(.24,.16)+noise(.93,.043)+noise(9,.027)+noise(47,.029)
    curtains=.99+np.sin(X*tau*16+noise(7,.76,3))*.041+noise(2,.042,7)+noise(15,.035)
    bark=1+noise(1.11,.13,6)+noise(7,.14,5)+noise(.3,.114)
    rock=1+noise(1,.08)+noise(6,.085)+noise(18,.142,2.1)+noise(2,.043,7)
    rock-=.27*np.exp(-np.abs(noise(13,1,2))*30)
    layers=[surface(d) for d in [
        limestone,masonry(14,41,.674,.047,True),roof,masonry(7,12,.418,.032,True),grass(),asphalt,
        curtains,bark,rock,grass()+noise(1.9,.12)]]+[sprays(),sprays(True)]
    # A vertical strip can be uploaded directly as a 2D array in WebGL 2.
    atlas=Image.new('RGBA',(N,N*len(layers)))
    for i,layer in enumerate(layers):atlas.paste(layer,(0,N*i))
    atlas.save(output/'surfaces.webp',quality=86,method=5)
    print('Materials', (output/'surfaces.webp').stat().st_size)

def signs():
    default='/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc'
    serif=os.environ.get('NOTO_CJK',default)
    brush=os.environ.get('MA_SHAN_ZHENG','.tmp/MaShanZheng-Regular.ttf')
    if not Path(brush).exists():raise SystemExit('Set MA_SHAN_ZHENG to the original open MaShanZheng-Regular.ttf')
    def font(sz,style=0):
        return ImageFont.truetype(brush if style==0 else serif,sz,index=0 if style==0 else 2)
    W,H=1280,200
    sheet=Image.new('L',(W,10*H))
    def stamp(line,key,width,height,f,offset=0,top=0):
        bbox=f.getbbox(line)
        m=Image.new('L',(bbox[2]-bbox[0]+12,bbox[3]-bbox[1]+12))
        ImageDraw.Draw(m).text((6-bbox[0],6-bbox[1]),line,font=f,fill=255)
        sheet.paste(m.resize((width,height),Image.Resampling.LANCZOS),(offset+(W-width)//2,key*H+top+(H-height)//2))
    stamp('无锡市第一中学',0,1241,164,font(184))
    stamp('SINCE',1,1034,67,font(141,1),0,-36)
    stamp('1911',1,673,66,font(141,1),0,38)
    stamp('建校于',2,1092,77,font(157,1),0,-39)
    stamp('1911 年',2,982,74,font(132,1),0,39)
    # The narrow vertical inscription has its own oversampled strip below.
    for i,c in enumerate('钱伟长楼'):stamp(c,3,265,169,font(175),-480+i*320)
    stamp('无锡市第一中学体育馆',4,1246,159,font(166))
    stamp('图 书 馆',5,1102,163,font(184))
    stamp('校 史 纪 念 馆',6,1233,172,font(162))
    stamp('独  立         协  作         创  造',7,1235,161,font(176,1))
    for i in range(8):stamp(str(i+1),8,103,129,font(125,1),-560+i*160)
    stamp('艺 术 楼',9,1093,171,font(173))
    sheet.save(output/'type.png',optimize=True)
    print('Signs', (output/'type.png').stat().st_size)
if __name__=='__main__':
    materials()
    signs()
