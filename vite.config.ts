import { defineConfig } from 'vite'
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

export default defineConfig({
  plugins: [{
    name: 'mama-offline',
    apply: 'build',
    enforce: 'post',
    // Hash final bytes after Vite rewrites dynamic import dependencies.
    writeBundle({dir}, bundle) {
      if (!dir) this.error('Missing build directory')
      const files: Record<string,string> = {}
      for (const path of [...Object.keys(bundle), 'manifest.webmanifest','mama-192.png','mama-512.png']) {
        const bytes = readFileSync(join(dir,path))
        files['/' + path] = createHash('sha256').update(bytes).digest('hex')
      }
      if (!files['/index.html']) this.error('Missing offline entry')
      const source = `const files = ${JSON.stringify(files)}\n` + readFileSync('public/worker.js','utf8')
      const version = createHash('sha256').update(source).digest('hex')
      writeFileSync(join(dir,'sw.js'), `const version = '${version}'\n${source}`)
    }
  }]
})
