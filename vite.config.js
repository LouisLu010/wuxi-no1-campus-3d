import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import { defineConfig } from 'vite'

// Keep Pages' cached panorama, light, panes and stills on the same revision.
// Only public render data is hashed. A normal build never downloads assets.
const digest=createHash('sha256')
const files=['bake.json','light.webp','reflections.webp','surfaces.webp','sky.webp','type.png',
  ...readdirSync('public/views').sort().filter(f=>f.endsWith('.webp')).map(f=>'views/'+f)]
for(const name of files)digest.update(readFileSync('public/'+name))
const stamp=digest.digest('hex').slice(0,12)

export default defineConfig({
  base: '/wuxi-no1-campus-3d/',
  define:{'import.meta.env.VITE_CAMPUS_MEDIA':JSON.stringify(stamp)},
  plugins:[{
    name:'campus-starting-frame',
    transformIndexHtml:{order:'pre',handler:html=>html.replaceAll('__CAMPUS_MEDIA__',stamp)}
  }],
  build: {
    target: 'es2020',
    assetsInlineLimit: 1500,
    chunkSizeWarningLimit: 620
  },
  worker: { format: 'es' }
})
