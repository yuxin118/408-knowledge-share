import { requestApi } from 'src/utils/request';

export function fetchMyFavoriteItems() {
  return requestApi({
    pathname: '/favorites/my-items',
    method: 'GET',
    requiresAuth: true,
  });
}

export function toggleFavorite({ kpId }) {
  return requestApi({
    pathname: '/favorites/toggle',
    method: 'POST',
    data: { kpId },
    requiresAuth: true,
  });
}
