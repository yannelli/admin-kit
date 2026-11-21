import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

/** The app lives under /admin/, as it would behind a real site. In dev, send the bare path there. */
const adminRedirect: Plugin = {
  name: 'admin-redirect',
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      if (req.url === '/admin' || req.url === '/') {
        res.writeHead(302, { Location: '/admin/' })
        res.end()
        return
      }
      next()
    })
  },
}

export default defineConfig({
  base: '/admin/',
  plugins: [adminRedirect, react(), tailwindcss()],
  resolve: {
    alias: { '@': path.resolve(import.meta.dirname, './src') },
  },
  server: { port: 5180 },
  preview: { port: 5180 },
})
