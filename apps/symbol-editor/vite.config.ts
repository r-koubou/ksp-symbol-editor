import { fileURLToPath, URL } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  // サブディレクトリに配置しても動作するよう、アセットを相対パスで参照する
  base: './',
  plugins: [react(), tailwindcss()],
  // 開発サーバーで、アプリの外にある NOTICE.md を読めるようにする
  server: { fs: { allow: ['.', '../../NOTICE.md'] } },
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
});
