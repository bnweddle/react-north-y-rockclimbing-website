import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath, URL } from 'node:url'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

const staticRouteEntries = ['routes.html', 'routes/past.html', 'classes.html', 'contact.html']

export default defineConfig({
  base: './',
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'static-route-entries',
      apply: 'build',
      async writeBundle({ dir }) {
        const index = await readFile(join(dir, 'index.html'), 'utf8')
        for (const entry of staticRouteEntries) {
          const destination = join(dir, entry)
          await mkdir(dirname(destination), { recursive: true })
          const html = entry.includes('/')
            ? index.replace(/(src|href)="\.\//g, '$1="../')
            : index
          await writeFile(destination, html)
        }
      },
    },
  ],
  build: {
    rolldownOptions: {
      output: {
        advancedChunks: {
          groups: [
            { name: 'react-vendor', test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/ },
            { name: 'supabase', test: /node_modules[\\/]@supabase[\\/]/ },
            { name: 'base-ui', test: /node_modules[\\/]@base-ui[\\/]/ },
            { name: 'ark-ui', test: /node_modules[\\/]@ark-ui[\\/]/ },
          ],
        },
      },
    },
  },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
})