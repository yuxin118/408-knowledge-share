/**
 * 从项目根目录 `.env`（若不存在则尝试 `.env.example`）读取变量，
 * 写入 miniprogram/config/env.ts、app/src/config/env.generated.js，
 * 并同步 project.config.json 的 appid。
 * 用法: node scripts/sync-env.cjs
 */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');

function parseEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return {};
  const text = fs.readFileSync(filePath, 'utf8');
  const out = {};
  for (const line of text.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq <= 0) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    out[key] = val;
  }
  return out;
}

function writeEnvTs(env) {
  const appId = env.APPID ?? '';
  const cloudEnvId = env.CLOUD_ENV_ID ?? '';
  const target = path.join(root, 'miniprogram', 'config', 'env.ts');
  const dir = path.dirname(target);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  const body = `/**
 * 本文件由 scripts/sync-env.cjs 根据根目录 .env 生成，请勿手写密钥。
 * 修改配置请编辑 .env 后执行: npm run sync-env
 */
export const APPID = ${JSON.stringify(appId)} as const;
export const CLOUD_ENV_ID = ${JSON.stringify(cloudEnvId)} as const;
`;
  fs.writeFileSync(target, body, 'utf8');
  console.log('已写入', path.relative(root, target));
}

function writeAppGeneratedEnv(env) {
  const apiBaseUrl = env.API_BASE_URL ?? '';
  const target = path.join(root, 'app', 'src', 'config', 'env.generated.js');
  const dir = path.dirname(target);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  const body = `/**
 * 本文件由 scripts/sync-env.cjs 根据根目录 .env 生成。
 * 修改配置请编辑 .env 后执行: npm run sync-env
 */
export const APP_API_BASE_URL = ${JSON.stringify(apiBaseUrl)};
`;
  fs.writeFileSync(target, body, 'utf8');
  console.log('已写入', path.relative(root, target));
}

function patchProjectConfig(env) {
  const appId = env.APPID;
  if (!appId) {
    console.warn('未设置 APPID，跳过更新 project.config.json');
    return;
  }
  const cfgPath = path.join(root, 'project.config.json');
  if (!fs.existsSync(cfgPath)) return;
  const raw = fs.readFileSync(cfgPath, 'utf8');
  const json = JSON.parse(raw);
  json.appid = appId;
  fs.writeFileSync(cfgPath, JSON.stringify(json, null, 2) + '\n', 'utf8');
  console.log('已更新 project.config.json 中的 appid');
}

const envPath = path.join(root, '.env');
const examplePath = path.join(root, '.env.example');
let env = parseEnvFile(envPath);
if (Object.keys(env).length === 0 && fs.existsSync(examplePath)) {
  console.log('未找到 .env，使用 .env.example');
  env = parseEnvFile(examplePath);
}

writeEnvTs(env);
writeAppGeneratedEnv(env);
patchProjectConfig(env);

if (!env.CLOUD_ENV_ID) {
  console.warn('提示: CLOUD_ENV_ID 为空时，云开发初始化可能失败，请在 .env 中填写后重新 sync-env');
}
if (!env.API_BASE_URL) {
  console.warn('提示: API_BASE_URL 为空时，app 端将回退到运行时或示例地址，请在 .env 中填写后重新 sync-env');
}
