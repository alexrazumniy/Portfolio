import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  // Відносні шляхи: сайт працює і на GitHub Pages (/Portfolio/), і на власному домені
  base: './',
})
