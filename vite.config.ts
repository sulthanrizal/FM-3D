import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// base relatif: hasil build bisa dibuka dari folder mana pun.
export default defineConfig({ base: './', plugins: [react()], build: {
  chunkSizeWarningLimit: 5000,
  rollupOptions: { output: { entryFileNames: 'assets/[name].js', chunkFileNames: 'assets/[name].js', assetFileNames: 'assets/[name][extname]' } },
} })
