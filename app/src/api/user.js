import { requestApi } from 'src/utils/request';

export function fetchCurrentUser() {
  return requestApi({
    pathname: '/user/me',
    method: 'GET',
    requiresAuth: true,
  });
}

export function updateUserProfile({ nickName, avatarUrl }) {
  return requestApi({
    pathname: '/user/update-profile',
    method: 'POST',
    data: { nickName, avatarUrl },
    requiresAuth: true,
  });
}
