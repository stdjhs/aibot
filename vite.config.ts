import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue()],
  server: {
    proxy: {
      // ModelScope API 代理
      '/api/modelscope': {
        target: 'https://api-inference.modelscope.cn/v1',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/modelscope/, ''),
        configure: (proxy, options) => {
          proxy.on('proxyReq', (proxyReq, req, res) => {
            // 添加必要的请求头
            proxyReq.setHeader('User-Agent', 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36');
          });
        }
      },
      // 智谱 GLM API 代理
      '/api/zhipu': {
        target: 'https://open.bigmodel.cn/api/paas/v4',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/zhipu/, ''),
      },
      // SiliconFlow API 代理
      '/api/siliconflow': {
        target: 'https://apis.iflow.cn/v1',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/siliconflow/, ''),
      },
      // QwQ AI API 代理
      '/api/qwq': {
        target: 'https://api.suanli.cn/v1',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/qwq/, ''),
      }
    }
  }
})
