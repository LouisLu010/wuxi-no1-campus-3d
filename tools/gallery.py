"""Regenerate the 10 landscape + 10 portrait frames from the live model.

Optional; the public site and CI do not need Python, Playwright, or ffmpeg.
Usage: start npm run dev, then run python3 tools/gallery.py [base URL].
Images are staged outside public/ so Vite cannot reload midway through a frame.
"""
from pathlib import Path
from shutil import copyfile
from subprocess import run
from sys import argv
import os

from playwright.sync_api import sync_playwright

root = Path(__file__).resolve().parent.parent
dest = root / 'public' / 'views'
staging = root / '.tmp' / 'gallery'
staging.mkdir(exist_ok=True, parents=True)
source = (argv[1] if len(argv)>1 else 'http://127.0.0.1:5173/wuxi-no1-campus-3d/').rstrip('/')
html = root / '.tmp' / 'gallery.html'
html.write_text("""<!doctype html><html lang="zh-CN"><meta charset="utf-8">
<style>body,canvas { margin:0;width:100vw;height:100vh;display:block;overflow:hidden }</style>
<canvas></canvas><script type="module">
import { createCampus } from '../src/renderer.js'
import { places } from '../src/places.js'
const canvas=document.querySelector('canvas')
const scene=await createCampus({canvas,low:false,progress:()=>{}})
window.capture=index=>{
  const shot=places[index][innerWidth/innerHeight<.82?'mobile':'pose']
  scene.draw(shot,[0,0],'high',0)
  return scene.stats()
}
window.count=places.length
</script></html>""", encoding='utf-8')

def progress(s):
    print(s, flush=True)

if __name__ == '__main__':
    output=[]
    with sync_playwright() as p:
        browser=p.chromium.launch(
            executable_path=os.getenv('CAMPUS_CHROMIUM') or None,
            args=['--enable-webgl','--use-gl=angle','--use-angle=swiftshader',
                  '--enable-unsafe-swiftshader','--ignore-gpu-blocklist'],
        )
        page=browser.new_page(device_scale_factor=1)
        page.on('pageerror', lambda error: progress(str(error)))
        page.goto(source+'/.tmp/gallery.html')
        page.wait_for_function('window.count > 0',timeout=60000)
        count=page.evaluate('window.count')
        for prefix, width, height in [('',1920,1080),('p',828,1792)]:
            page.set_viewport_size({'width':width,'height':height})
            for i in range(count):
                stats=page.evaluate('i=>window.capture(i)',i)
                if stats['triangles']<1000:
                    raise RuntimeError('No campus geometry rendered')
                image=page.screenshot(type='png')
                file=staging/(prefix+str(i)+'.webp')
                run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i','pipe:0',
                     '-frames:v','1','-c:v','libwebp','-quality','87',
                     '-compression_level','5',str(file)],input=image,check=True)
                if file.stat().st_size<15000:
                    raise RuntimeError('Suspiciously small frame: '+file.name)
                output.append(file)
                progress(f'{file.name}: {width} × {height}, {file.stat().st_size:,} B')
        browser.close()
    dest.mkdir(exist_ok=True,parents=True)
    for file in output:
        copyfile(file,dest/file.name)
