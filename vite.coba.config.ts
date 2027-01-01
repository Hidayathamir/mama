import { defineConfig } from 'vite'

// The three-day test page. It adds its own files next to the finished game
// and must run after the normal build, which empties the folder first.
export default defineConfig({
  publicDir:false,
  build:{emptyOutDir:false,assetsDir:'coba/assets',rollupOptions:{input:'coba/index.html'}}
})
