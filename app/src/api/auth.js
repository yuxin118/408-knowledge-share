import { requestApi } from 'src/utils/request';
import { setAccessToken } from 'src/utils/storage';

export async function developmentLogin(openId) {
  const data = await requestApi({
    pathname: '/auth/dev-login',
    method: 'POST',
    data: { openId },
    requiresAuth: false,
  });
  if (data && data.accessToken) {
    setAccessToken(data.accessToken);
  }
  return data;
}
