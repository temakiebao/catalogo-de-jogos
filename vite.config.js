import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // Tudo que começar com /freetogame vai para o domínio real
      '/freetogame': {
        target: 'https://www.freetogame.com',
        changeOrigin: true,
        secure: true,
        rewrite: (path) => path.replace(/^\/freetogame/, ''), // /freetogame/api -> /api
      },
    },
  },
})
