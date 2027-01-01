import { defineConfig } from '@playwright/test'

const url = 'http://127.0.0.1:14681'
export default defineConfig({
  testDir: './tests/e2e',
  webServer: {
    command: 'npm run build -- --mode e2e --outDir dist-e2e && npx vite build --config vite.coba.config.ts --mode e2e --outDir dist-e2e && npm run preview -- --outDir dist-e2e --host 127.0.0.1 --port 14681 --strictPort --bypass-lock',
    url
  },
  use: {
    baseURL: url,
    // Most tests play freely. The tutorial has its own tests.
    storageState: {cookies:[],origins:[{origin:url,localStorage:[{name:'mama-guide',value:'off'}]}]},
    channel: 'chrome',
    viewport: {width:844, height:390},
    isMobile: true,
    hasTouch: true,
    screenshot: 'only-on-failure',
    trace: {mode:'retain-on-failure', screenshots:false}
  }
})
