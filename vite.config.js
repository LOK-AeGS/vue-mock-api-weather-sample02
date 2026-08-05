import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// Vite 개발 서버와 Vue SFC(.vue) 변환을 위한 설정입니다.
export default defineConfig({
  // 배포 스크립트가 저장소명에 맞는 경로를 환경 변수로 전달합니다.
  base: process.env.VITE_BASE_PATH || '/',
  plugins: [vue()],
  resolve: {
    // '@/components/...'처럼 src 폴더를 짧게 참조할 수 있게 합니다.
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    port: 5173,
    // npm run dev 또는 npm run dev:all 실행 시 기본 브라우저를 자동으로 엽니다.
    open: true,
  },
})
