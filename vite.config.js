import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

export default defineConfig({
  plugins: [
    react(),
    viteSingleFile(),
    {
      name: 'inline-notices',
      transformIndexHtml(html) {
        const notices = readFileSync(new URL('./THIRD_PARTY.txt', import.meta.url), 'utf8')
        return html + '\n<!--\n' + notices.replaceAll('--', '==') + '\n-->'
      },
    },
  ],
  build: { chunkSizeWarningLimit: 2600 },
})
