import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  root: 'client',
  envDir: '..',
  plugins: [react()],
  build: {
    outDir: '../dist',
  },
  server: {
    proxy: {
      '/supabase': {
        target: 'https://agroexportaciones-ancash-supabase.educadigital.cloud',
        changeOrigin: true,
        secure: false,
        ws: true,
        rewrite: (path) => path.replace(/^\/supabase/, ''),
        configure: (proxy) => {
          proxy.on('error', (err, _req, res) => {
            console.error('[vite proxy /supabase]', err.message);
            if (res && typeof res.writeHead === 'function' && !res.headersSent) {
              res.writeHead(502, { 'Content-Type': 'text/plain' });
            }
            if (res && typeof res.end === 'function') res.end('Bad gateway (Supabase dev proxy)');
          });
        },
      },
      '/api': {
        target: 'http://localhost:3002',
        changeOrigin: true,
      },
    },
    headers: {
      'Cache-Control': 'no-cache, no-store, must-revalidate',
      'Content-Security-Policy': "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://js.stripe.com https://js.culqi.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; connect-src 'self' ws://localhost:5173 ws://localhost:3002 https://api.cloudinary.com https://res.cloudinary.com blob: https://api.stripe.com https://m.stripe.network https://api.culqi.com https://agroexportaciones-ancash-supabase.educadigital.cloud; img-src 'self' data: blob: https://images.unsplash.com https://images.pexels.com https://res.cloudinary.com https://ui-avatars.com https://js.stripe.com https://agroexportaciones-ancash-supabase.educadigital.cloud; frame-src 'self' https://js.stripe.com https://accounts.google.com https://ogs.google.com; font-src 'self' data: https://fonts.gstatic.com https://fonts.googleapis.com;"
    }
  }
})
