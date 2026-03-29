import { APP_API_BASE_URL } from 'src/config/env.generated';

export function getApiBaseUrl() {
  if (typeof APP_API_BASE_URL === 'string' && APP_API_BASE_URL.trim()) {
    return APP_API_BASE_URL.trim();
  }
  try {
    const stored = uni.getStorageSync('API_BASE_URL');
    if (typeof stored === 'string' && stored.trim()) {
      return stored.trim();
    }
  } catch {
    /* ignore */
  }
  return '';
}
