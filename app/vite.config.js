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

/** App 编译产物目录需含与官方一致的 manifest.json，否则 HBuilderX 云打包日志会出现 manifest false / compilerPackageResource false */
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
      fs.writeFileSync(
        path.join(outputDir, 'manifest.json'),
        JSON.stringify(manifestJson, null, 2),
        'utf8',
      );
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
      src: pathSrc,
    },
  },
}));
