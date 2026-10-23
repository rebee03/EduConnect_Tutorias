import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [
    tailwindcss(),
    react()
  ],
  define: {
    'import.meta.env.VITE_API_URL': JSON.stringify('http://3.147.239.181:5173')
  }
})