const cloud = require('wx-server-sdk');
const { ApiError, ERROR_CODES } = require('../common/errors');
const { parseBearerToken, verifyAccessToken } = require('../common/token');

const database = cloud.database();

function getAuthenticatedOpenId(requestContext) {
  const authorizationHeaderValue =
    requestContext.headers.authorization || requestContext.headers.Authorization || '';
  const accessToken = parseBearerToken(authorizationHeaderValue);
  const tokenPayload = verifyAccessToken(accessToken);
  return tokenPayload.sub;
}

async function handleSubmitUserFeedback(requestContext) {
  if (requestContext.httpMethod !== 'POST') {
    throw new ApiError(ERROR_CODES.METHOD_NOT_ALLOWED, 'Method not allowed', 405);
  }

  const openId = getAuthenticatedOpenId(requestContext);
  const requestBody = requestContext.requestBody || {};
  const raw = typeof requestBody.content === 'string' ? requestBody.content : '';
  const trimmed = raw.trim();

  if (!trimmed || trimmed.length > 100) {
    throw new ApiError(ERROR_CODES.INVALID_REQUEST, '反馈内容需在1～100字');
  }

  await database.collection('user_feedback').add({
    data: {
      open_id: openId,
      content: trimmed,
      created_at: database.serverDate(),
    },
  });

  return { ok: true };
}

module.exports = {
  handleSubmitUserFeedback,
};
