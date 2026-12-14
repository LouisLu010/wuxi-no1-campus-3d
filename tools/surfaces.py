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
    # An irregular crown of small lanceolate leaves, with negative space at the perimeter.
    im=Image.new('RGBA',(N,N),(140,140,140,0))
    d=ImageDraw.Draw(im)
    def grey(v):
        v=int(max(4,min(255,v)))
        return (v,v,v,255)
    def leaf(x,y,r,t,b):
        u,v=math.cos(t),math.sin(t)
        p=[]
        for k in range(8):
            a=k*tau/8
            p.append((x+r*(u*math.cos(a)-.56*v*math.sin(a)),y+r*(v*math.cos(a)+.56*u*math.sin(a))))
        d.polygon(p,grey(b))
        if r>6:d.line((x-.45*r*u,y-.45*r*v,x+r*u,y+r*v),grey(b*1.12),1)
    clumps=[]
    for i in range(36):
        angle=tau*i*.38197
        r=math.sqrt((i+.5)/36)*191
        x=256+math.cos(angle)*r
        y=256+math.sin(angle)*r
        clumps.append((x,y,random.uniform(31,70),random.uniform(135,184)-r*.112))
    clumps.sort(key=lambda q:-q[1])
    for x,y,r,b in clumps:
        d.line((253,310,x,y),grey(79),2)
        for i in range(82 if not flowers else 114):
            a=random.random()*tau
            rad=(random.random()**.53)*r
            ox=x+math.cos(a)*rad
            oy=y+math.sin(a)*rad
            if min(ox,oy,N-ox,N-oy)<12:continue
            lum=b+random.uniform(-33,59)-.47*(oy-y)+.39*(r-rad)
            leaf(ox,oy,random.uniform(3,10),a+.56,lum)
            if flowers and random.random()<.39:
                for k in range(4):
                    leaf(ox+math.cos(k*1.57)*4,oy+math.sin(k*1.57)*4,5,1.57*k,lum*1.25)
    return im

def materials():
    roofx=(X*20)%1
    roofy=(Y*9)%1
    roof=1+np.sin(tau*roofx)*.093+.11*np.cos(tau*roofx)+noise(.6,.029)+jitter(20,9,.045)
    roof-=.2*np.exp(-roofy*22)+.14*np.exp(-roofx*42)
    roof+=.12*np.exp((roofy-1)*29)
    limestone=1+noise(.21,.034)+noise(3,.012)+noise(49,.018)
    asphalt=1+noise(.24,.084)+noise(9,.011)+noise(47,.017)
    curtains=.99+np.sin(X*tau*16+noise(7,.76,3))*.041+noise(2,.042,7)+noise(15,.035)
    bark=1+noise(1.11,.13,6)+noise(7,.14,5)+noise(.3,.114)
    rock=1+noise(1,.08)+noise(6,.085)+noise(18,.142,2.1)+noise(2,.043,7)
    rock-=.27*np.exp(-np.abs(noise(13,1,2))*30)
    layers=[surface(d) for d in [
        limestone,masonry(13,37,.78,.052,True),roof,masonry(6,8,.68,.041),grass(),asphalt,
        curtains,bark,rock,grass()+noise(1.9,.12)]]+[sprays(),sprays(True)]
    # A vertical strip can be uploaded directly as a 2D array in WebGL 2.
    atlas=Image.new('RGBA',(N,N*len(layers)))
    for i,layer in enumerate(layers):atlas.paste(layer,(0,N*i))
    atlas.save(output/'surfaces.webp',quality=73,method=5)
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
