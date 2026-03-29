/**
 * HBuilderX 云打包前的 generatepackageresource 会读取工程根目录的 pages.json / manifest.json。
 * uni-app Vite 模板默认只维护 src 下配置，此处从 src 同步到根目录，避免 manifest false / compilerPackageResource false。
 */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');

function copyPair(fromRelative, toRelative) {
  const from = path.join(root, fromRelative);
  const to = path.join(root, toRelative);
  fs.copyFileSync(from, to);
}

copyPair('src/pages.json', 'pages.json');
copyPair('src/manifest.json', 'manifest.json');
