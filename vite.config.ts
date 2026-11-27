import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    // Without this, a busy 5173 silently moves the app to 5174 and every API
    // call then fails CORS, because the API only trusts the origins listed in
    // Cors:AllowedOrigins. Failing to start is the clearer error.
    strictPort: true,
  },
})
