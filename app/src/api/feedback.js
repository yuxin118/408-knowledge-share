import { requestApi } from 'src/utils/request';

export function submitUserFeedback(content) {
  return requestApi({
    pathname: '/user/feedback',
    method: 'POST',
    data: { content },
    requiresAuth: true,
  });
}
