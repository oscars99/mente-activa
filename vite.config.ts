import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';

// VITE_LANG=en builds the English site; the default is Spanish. The app reads the same variable (src/config.ts).
const LANG = process.env.VITE_LANG === 'en' ? 'en' : 'es';
const SITE = {
  es: { name: 'Mente Activa', description: 'Ejercicios cortos y amables para entrenar la memoria todos los días.' },
  en: { name: 'Active Mind', description: 'Short, friendly exercises to train your memory every day.' },
}[LANG];

export default defineConfig({
  // GitHub Pages serves each site from its repo path (/mente-activa/, /active-mind/); locally it stays at /.
  base: process.env.BASE_PATH ?? '/',
  plugins: [
    react(),
    {
      name: 'site-meta',
      transformIndexHtml: (html) =>
        html
          .replace('__SITE_LANG__', LANG)
          .replace('__SITE_NAME__', SITE.name)
          .replace('__SITE_DESCRIPTION__', SITE.description),
    },
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['icon.svg', 'icon-192.png', 'icon-512.png'],
      manifest: {
        name: SITE.name,
        short_name: SITE.name,
        description: SITE.description,
        lang: LANG,
        start_url: '.',
        display: 'standalone',
        background_color: '#FBF7EF',
        theme_color: '#0F6B6B',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: { globPatterns: ['**/*.{js,css,html,svg,png,woff,woff2}'] },
    }),
  ],
  test: { environment: 'node' },
});
