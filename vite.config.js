import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  // Відносні шляхи: сайт працює і на GitHub Pages (/Portfolio/), і на власному домені
  base: './',
  build: {
    rollupOptions: {
      output: {
        // бібліотеки окремо: вони рідко змінюються і довше лежать у кеші браузера
        manualChunks: {
          react: ["react", "react-dom", "react-router-dom"],
          i18n: ["i18next", "react-i18next", "i18next-browser-languagedetector"],
          leaflet: ["leaflet", "react-leaflet"],
        },
      },
    },
  },
})
