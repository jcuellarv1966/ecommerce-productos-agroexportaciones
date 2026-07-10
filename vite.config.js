import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    headers: {
      'Cache-Control': 'no-cache, no-store, must-revalidate',
      'Content-Security-Policy': "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://js.stripe.com https://js.culqi.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; connect-src 'self' ws://localhost:5173 ws://localhost:3001 http://ecommerceproductosagropecuarios-supabase-85e154-62-72-8-25.sslip.io ws://ecommerceproductosagropecuarios-supabase-85e154-62-72-8-25.sslip.io https://api.cloudinary.com https://res.cloudinary.com blob: https://api.stripe.com https://m.stripe.network https://api.culqi.com; img-src 'self' data: blob: https://images.unsplash.com https://images.pexels.com https://res.cloudinary.com https://ui-avatars.com http://ecommerceproductosagropecuarios-supabase-85e154-62-72-8-25.sslip.io https://js.stripe.com; frame-src 'self' https://js.stripe.com https://accounts.google.com https://ogs.google.com; font-src 'self' data: https://fonts.gstatic.com https://fonts.googleapis.com;"
    }
  }
})
