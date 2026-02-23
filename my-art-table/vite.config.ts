import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    fs: {
      // Allows Vite to serve files from the current directory and parent if needed
      allow: ['.', '..'] 
    }
  }
})