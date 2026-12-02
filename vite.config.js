import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(),tailwindcss()],
  resolve:{
    alias:{
      '#components': resolve(dirname(fileURLToPath(import.meta.url)), './src/components'),
      '#constants': resolve(dirname(fileURLToPath(import.meta.url)), './src/constants'),
      '#store': resolve(dirname(fileURLToPath(import.meta.url)), './src/store'),
      '#lib': resolve(dirname(fileURLToPath(import.meta.url)), './src/lib'),
      '#hoc': resolve(dirname(fileURLToPath(import.meta.url)), './src/hoc'),
      '#windows': resolve(dirname(fileURLToPath(import.meta.url)), './src/windows'),
    }
  },
  build: {
    // Split large third-party libraries into their own long-term-cacheable
    // chunks instead of one big bundle, keeping each chunk under the warn limit.
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes('node_modules')) return
          if (id.includes('gsap')) return 'vendor-gsap'
          if (id.includes('@supabase') || id.includes('supabase')) return 'vendor-supabase'
          if (id.includes('react') || id.includes('scheduler')) return 'vendor-react'
          return 'vendor'
        },
      },
    },
  },
})
