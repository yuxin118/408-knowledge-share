/**
 * CloudBase HTTP API 联调脚本（面向当前项目 api-gateway）。
 *
 * 使用方式：
 * 1) 在根目录 .env 中配置 API_BASE_URL
 * 2) 可选配置 DEV_OPEN_ID（用于 /auth/dev-login）
 * 3) 执行: node scripts/cloudbase-http-debug.cjs
 */
const fs = require('fs');
const path = require('path');

function parseEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return {};
  const text = fs.readFileSync(filePath, 'utf8');
  const output = {};
  for (const rawLine of text.split(/\r?\n/)) {
    const trimmedLine = rawLine.trim();
    if (!trimmedLine || trimmedLine.startsWith('#')) continue;
    const equalIndex = trimmedLine.indexOf('=');
    if (equalIndex <= 0) continue;
    const key = trimmedLine.slice(0, equalIndex).trim();
    const value = trimmedLine.slice(equalIndex + 1).trim();
    output[key] = value;
  }
  return output;
}

function normalizeBaseUrl(rawBaseUrl) {
  const urlText = String(rawBaseUrl || '').trim().replace(/\/+$/, '');
  if (!urlText) return '';
  if (!/^https?:\/\//i.test(urlText)) return `https://${urlText}`;
  return urlText;
}

async function requestJson({ url, method = 'GET', token = '', body = undefined }) {
  const headers = {
    'Content-Type': 'application/json',
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const response = await fetch(url, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  let parsedBody = null;
  const rawText = await response.text();
  try {
    parsedBody = rawText ? JSON.parse(rawText) : null;
  } catch {
    parsedBody = rawText || null;
  }

  return {
    ok: response.ok,
    status: response.status,
    url,
    body: parsedBody,
  };
}

async function probeHealthEndpoints(apiBaseUrl) {
  const candidatePaths = ['/health', '/api-gateway/health'];
  for (const endpointPath of candidatePaths) {
    const result = await requestJson({ url: `${apiBaseUrl}${endpointPath}` });
    if (result.ok) {
      return { healthPath: endpointPath, result };
    }
  }
  return { healthPath: '', result: null };
}

async function main() {
  const envFilePath = path.join(__dirname, '..', '.env');
  const env = parseEnvFile(envFilePath);

  const apiBaseUrl = normalizeBaseUrl(env.API_BASE_URL);
  const developmentOpenId = String(env.DEV_OPEN_ID || '').trim() || 'debug-open-id';

  if (!apiBaseUrl) {
    console.error('缺少 API_BASE_URL，请先在 .env 中配置。');
    process.exit(1);
  }

  console.log(`API_BASE_URL = ${apiBaseUrl}`);

  const healthProbe = await probeHealthEndpoints(apiBaseUrl);
  if (!healthProbe.healthPath) {
    console.error('未探测到可用健康检查地址。已尝试: /health, /api-gateway/health');
    console.error('请检查 CloudBase HTTP 访问配置（函数 HTTP 触发与路径映射）。');
    process.exit(2);
  }

  console.log(`[OK] health -> ${healthProbe.healthPath}`);
  console.log(JSON.stringify(healthProbe.result.body, null, 2));

  const authPath = healthProbe.healthPath.replace(/\/health$/, '/auth/dev-login');
  const loginResult = await requestJson({
    url: `${apiBaseUrl}${authPath}`,
    method: 'POST',
    body: { openId: developmentOpenId },
  });
  if (!loginResult.ok || !loginResult.body || !loginResult.body.success) {
    console.error('[FAIL] /auth/dev-login');
    console.error(JSON.stringify(loginResult, null, 2));
    process.exit(3);
  }

  const accessToken = loginResult.body.data && loginResult.body.data.accessToken;
  if (!accessToken) {
    console.error('[FAIL] dev-login 未返回 accessToken');
    console.error(JSON.stringify(loginResult.body, null, 2));
    process.exit(4);
  }

  console.log('[OK] /auth/dev-login');

  const mePath = healthProbe.healthPath.replace(/\/health$/, '/user/me');
  const meResult = await requestJson({
    url: `${apiBaseUrl}${mePath}`,
    method: 'GET',
    token: accessToken,
  });
  if (!meResult.ok || !meResult.body || !meResult.body.success) {
    console.error('[FAIL] /user/me');
    console.error(JSON.stringify(meResult, null, 2));
    process.exit(5);
  }
  console.log('[OK] /user/me');

  const subjectsPath = healthProbe.healthPath.replace(/\/health$/, '/knowledge/subjects');
  const subjectsResult = await requestJson({
    url: `${apiBaseUrl}${subjectsPath}`,
    method: 'GET',
  });
  if (!subjectsResult.ok || !subjectsResult.body || !subjectsResult.body.success) {
    console.error('[FAIL] /knowledge/subjects');
    console.error(JSON.stringify(subjectsResult, null, 2));
    process.exit(6);
  }
  const subjectCount = Array.isArray(subjectsResult.body.data) ? subjectsResult.body.data.length : 0;
  console.log(`[OK] /knowledge/subjects -> ${subjectCount} subjects`);
  console.log('联调完成。');
}

main().catch((error) => {
  console.error('执行异常:', error && error.message ? error.message : error);
  process.exit(99);
});
