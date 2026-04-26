import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  base: '/',
  build: {
    outDir: 'E:/各种开发的项目/前后端点餐系统/backend/public',
    emptyOutDir: true
  },
  //配置@别名
  resolve: {
    alias: {
      '@': '/src'
    }
  },
  server: {
    host: '0.0.0.0',
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:3000',
        changeOrigin: true,
        errorTimeout: 5000,
        onProxyReq: (proxyReq) => {
          proxyReq.setHeader('Connection', 'keep-alive')
        }
      }
    }
  }
})
