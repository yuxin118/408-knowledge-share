const ACCESS_TOKEN_STORAGE_KEY = 'APP_ACCESS_TOKEN';

export function setAccessToken(accessToken) {
  uni.setStorageSync(ACCESS_TOKEN_STORAGE_KEY, accessToken || '');
}

export function getAccessToken() {
  return uni.getStorageSync(ACCESS_TOKEN_STORAGE_KEY) || '';
}

export function clearAccessToken() {
  uni.removeStorageSync(ACCESS_TOKEN_STORAGE_KEY);
}
