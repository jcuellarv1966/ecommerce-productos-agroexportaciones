import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 3001,
    proxy: {
      '/supabase': {
        target: 'https://agroexportaciones-ancash-supabase.educadigital.cloud',
        changeOrigin: true,
        secure: false,
        rewrite: (path) => path.replace(/^\/supabase/, ''),
      },
    },
  },
})
