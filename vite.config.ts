import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'node:path'

// Vite 설정 — https://vitejs.dev/config/
export default defineConfig({
  // 상대 경로로 빌드해 어느 주소(하위 폴더 포함)에 올려도 동작하게 한다
  base: './',
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
