import { getApiBaseUrl } from '@/config/env';

function joinUrl(base, pathname) {
  const b = base.replace(/\/$/, '');
  const p = pathname.startsWith('/') ? pathname : `/${pathname}`;
  return `${b}${p}`;
}

export function requestApi({ pathname, method = 'GET', data = null }) {
  const base = getApiBaseUrl();
  if (!base) {
    return Promise.reject(new Error('API_BASE_URL 未配置'));
  }
  const url = joinUrl(base, pathname);
  const header = { 'Content-Type': 'application/json' };
  return new Promise((resolve, reject) => {
    uni.request({
      url,
      method,
      data,
      header,
      success: (res) => {
        const status = res.statusCode;
        if (typeof status === 'number' && (status < 200 || status >= 300)) {
          reject(new Error(`请求失败 HTTP ${status}`));
          return;
        }
        let body = res.data;
        if (typeof body === 'string') {
          try {
            body = JSON.parse(body);
          } catch {
            reject(new Error(`无效响应 HTTP ${status || ''}`.trim()));
            return;
          }
        }
        if (!body || typeof body !== 'object') {
          reject(new Error('无效响应'));
          return;
        }
        if (body.success === false) {
          reject(new Error(body.message || body.code || '请求失败'));
          return;
        }
        resolve(body.data);
      },
      fail: (err) => {
        const msg = err && err.errMsg ? String(err.errMsg) : '网络错误';
        reject(new Error(msg));
      },
    });
  });
}
