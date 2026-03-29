import { getApiBaseUrl } from 'src/config/env';
import { getAccessToken } from 'src/utils/storage';

function joinUrl(base, pathname) {
  const b = base.replace(/\/$/, '');
  const p = pathname.startsWith('/') ? pathname : `/${pathname}`;
  return `${b}${p}`;
}

export function requestApi({ pathname, method = 'GET', data = null, requiresAuth = false }) {
  const base = getApiBaseUrl();
  if (!base) {
    return Promise.reject(new Error('API_BASE_URL 未配置'));
  }
  const url = joinUrl(base, pathname);
  const header = { 'Content-Type': 'application/json' };
  if (requiresAuth) {
    const token = getAccessToken();
    if (token) {
      header.Authorization = `Bearer ${token}`;
    }
  }
  return new Promise((resolve, reject) => {
    uni.request({
      url,
      method,
      data,
      header,
      success: (res) => {
        const body = res.data;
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
        reject(err && err.errMsg ? new Error(err.errMsg) : new Error('网络错误'));
      },
    });
  });
}
