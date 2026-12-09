import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
// mode "single" (npm run build:single) — збірка без розбиття на шматки,
// з неї scripts/build-single.mjs робить один HTML-файл для перегляду з диска
export default defineConfig(({ mode }) => {
  const single = mode === "single";
  return {
  plugins: [react()],
  // Відносні шляхи: сайт працює і на GitHub Pages (/Portfolio/), і на власному домені
  base: './',
  build: {
    outDir: single ? "dist-single" : "dist",
    rollupOptions: {
      output: single ? { inlineDynamicImports: true } : {
        // бібліотеки окремо: вони рідко змінюються і довше лежать у кеші браузера
        manualChunks: {
          react: ["react", "react-dom", "react-router-dom"],
          i18n: ["i18next", "react-i18next", "i18next-browser-languagedetector"],
          leaflet: ["leaflet", "react-leaflet"],
        },
      },
    },
  },
  };
});
