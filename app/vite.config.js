import { defineConfig } from 'vite';
import uni from '@dcloudio/vite-plugin-uni';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const pathSrc = path.resolve(__dirname, 'src');

export default defineConfig(({ command }) => ({
  // 发行 H5 使用相对路径，避免部署在子目录或 file:// 打开时 /assets 404 导致白屏
  base: command === 'build' ? './' : '/',
  css: {
    preprocessorOptions: {
      scss: {
        silenceDeprecations: ['legacy-js-api'],
      },
    },
  },
  plugins: [...uni()],
  resolve: {
    alias: {
      '@': pathSrc,
      src: pathSrc,
    },
  },
}));
