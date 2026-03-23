import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Per GitHub Pages: cambia 'autoscuola-manager' con il nome del tuo repository
  base: '/autoscuola-manager/',
})
