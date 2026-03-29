const { ApiError, ERROR_CODES } = require('../common/errors');
const { issueAccessToken } = require('../common/token');
const { getOrCreateUserByOpenId } = require('../services/user-service');

function assertMethod(httpMethod, expectedMethod) {
  if (httpMethod !== expectedMethod) {
    throw new ApiError(ERROR_CODES.METHOD_NOT_ALLOWED, 'Method not allowed', 405);
  }
}

async function handleMiniProgramLogin(requestContext) {
  assertMethod(requestContext.httpMethod, 'POST');

  const wxContext = requestContext.wxContext || {};
  const openIdFromContext = wxContext.OPENID;
  if (!openIdFromContext) {
    throw new ApiError(
      ERROR_CODES.UNAUTHORIZED,
      'OPENID is unavailable for this request',
      401
    );
  }

  const { userRecord, isNewUser } = await getOrCreateUserByOpenId(openIdFromContext);
  const accessToken = issueAccessToken(openIdFromContext);

  return {
    tokenType: 'Bearer',
    accessToken,
    expiresIn: 60 * 60 * 24 * 7,
    isNewUser,
    userInfo: {
      openId: userRecord.openId,
      nickName: userRecord.nickName || '',
      avatarUrl: userRecord.avatarUrl || '',
      favorites: Array.isArray(userRecord.favorites) ? userRecord.favorites : [],
    },
  };
}

async function handleDevelopmentLogin(requestContext) {
  assertMethod(requestContext.httpMethod, 'POST');
  const requestBody = requestContext.requestBody || {};
  const userOpenId = typeof requestBody.openId === 'string' ? requestBody.openId.trim() : '';

  if (!userOpenId) {
    throw new ApiError(ERROR_CODES.INVALID_REQUEST, 'openId is required');
  }

  const { userRecord, isNewUser } = await getOrCreateUserByOpenId(userOpenId);
  const accessToken = issueAccessToken(userOpenId);

  return {
    tokenType: 'Bearer',
    accessToken,
    expiresIn: 60 * 60 * 24 * 7,
    isNewUser,
    userInfo: {
      openId: userRecord.openId,
      nickName: userRecord.nickName || '',
      avatarUrl: userRecord.avatarUrl || '',
      favorites: Array.isArray(userRecord.favorites) ? userRecord.favorites : [],
    },
  };
}

module.exports = {
  handleMiniProgramLogin,
  handleDevelopmentLogin,
};
