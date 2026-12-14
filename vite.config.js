import { defineConfig } from 'vite'

export default defineConfig({
  base: '/wuxi-no1-campus-3d/',
  build: {
    target: 'es2020',
    assetsInlineLimit: 1500,
    chunkSizeWarningLimit: 620
  },
  worker: { format: 'es' }
})
