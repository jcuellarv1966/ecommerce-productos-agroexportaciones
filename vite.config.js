import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    headers: {
      'Content-Security-Policy': "connect-src 'self' ws://localhost:5173 http://ecommerceproductosagropecuarios-supabase-85e154-62-72-8-25.sslip.io ws://ecommerceproductosagropecuarios-supabase-85e154-62-72-8-25.sslip.io; img-src 'self' data: https://images.unsplash.com; frame-src 'self' https://ogs.google.com; frame-ancestors 'self' https://ogs.google.com; font-src 'self' https://fonts.gstatic.com https://fonts.googleapis.com;"
    }
  }
})
