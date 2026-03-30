import { defineConfig } from 'vite';
import uni from '@dcloudio/vite-plugin-uni';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  normalizeAppManifestJson,
  parseManifestJsonOnce,
  parsePagesJsonOnce,
} from '@dcloudio/uni-cli-shared';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const pathSrc = path.resolve(__dirname, 'src');

/**
 * App 编译后处理：
 * 1. 写入 HBuilderX 云打包要求的 manifest.json
 * 2. 将 index.html 复制为 _uniappview.html（原生 5+ Runtime 固定查找此文件名）
 *    并更新 manifest.json 的 launch_path 指向 _uniappview.html
 */
function emitAppManifestForHBuilderX() {
  return {
    name: 'emit-app-manifest-hbuilderx',
    apply: 'build',
    enforce: 'post',
    closeBundle() {
      if (process.env.UNI_PLATFORM !== 'app') return;
      const outputDir = process.env.UNI_OUTPUT_DIR;
      const inputDir = process.env.UNI_INPUT_DIR || path.resolve(process.cwd(), 'src');
      if (!outputDir || !fs.existsSync(outputDir)) return;

      const manifestJson = normalizeAppManifestJson(
        parseManifestJsonOnce(inputDir),
        parsePagesJsonOnce(inputDir, 'app'),
      );

      // 原生 5+ Runtime 固定以 _uniappview.html 为入口，需与 launch_path 对应
      manifestJson.launch_path = '_uniappview.html';

      fs.writeFileSync(
        path.join(outputDir, 'manifest.json'),
        JSON.stringify(manifestJson, null, 2),
        'utf8',
      );

      // CLI 编译产物入口为 index.html，复制一份为原生运行时所需的 _uniappview.html
      const indexHtmlPath = path.join(outputDir, 'index.html');
      const uniAppViewPath = path.join(outputDir, '_uniappview.html');
      if (fs.existsSync(indexHtmlPath)) {
        fs.copyFileSync(indexHtmlPath, uniAppViewPath);
      }
    },
  };
}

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
  plugins: [...uni(), emitAppManifestForHBuilderX()],
  resolve: {
    alias: {
      '@': pathSrc,
    },
  },
}));
