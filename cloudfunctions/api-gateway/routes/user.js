const { ApiError, ERROR_CODES } = require('../common/errors');
const { parseBearerToken, verifyAccessToken } = require('../common/token');
const { findUserByOpenId, updateUserProfileByOpenId } = require('../services/user-service');

function getAuthenticatedOpenId(requestContext) {
  const authorizationHeaderValue =
    requestContext.headers.authorization || requestContext.headers.Authorization || '';
  const accessToken = parseBearerToken(authorizationHeaderValue);
  const tokenPayload = verifyAccessToken(accessToken);
  return tokenPayload.sub;
}

async function handleGetCurrentUser(requestContext) {
  if (requestContext.httpMethod !== 'GET') {
    throw new ApiError(ERROR_CODES.METHOD_NOT_ALLOWED, 'Method not allowed', 405);
  }

  const authenticatedOpenId = getAuthenticatedOpenId(requestContext);
  const currentUserRecord = await findUserByOpenId(authenticatedOpenId);
  if (!currentUserRecord) {
    throw new ApiError(ERROR_CODES.NOT_FOUND, 'User not found', 404);
  }

  return {
    openId: currentUserRecord.openId,
    nickName: currentUserRecord.nickName || '',
    avatarUrl: currentUserRecord.avatarUrl || '',
    favorites: Array.isArray(currentUserRecord.favorites) ? currentUserRecord.favorites : [],
  };
}

async function handleUpdateProfile(requestContext) {
  if (requestContext.httpMethod !== 'POST') {
    throw new ApiError(ERROR_CODES.METHOD_NOT_ALLOWED, 'Method not allowed', 405);
  }

  const authenticatedOpenId = getAuthenticatedOpenId(requestContext);
  const requestBody = requestContext.requestBody || {};
  const trimmedNickName =
    typeof requestBody.nickName === 'string' ? requestBody.nickName.trim() : '';
  const avatarUrl = typeof requestBody.avatarUrl === 'string' ? requestBody.avatarUrl : '';

  if (!trimmedNickName) {
    throw new ApiError(ERROR_CODES.INVALID_REQUEST, 'nickName is required');
  }

  const updatedUserRecord = await updateUserProfileByOpenId(
    authenticatedOpenId,
    trimmedNickName,
    avatarUrl
  );

  if (!updatedUserRecord) {
    throw new ApiError(ERROR_CODES.NOT_FOUND, 'User not found', 404);
  }

  return {
    openId: updatedUserRecord.openId,
    nickName: updatedUserRecord.nickName || '',
    avatarUrl: updatedUserRecord.avatarUrl || '',
    favorites: Array.isArray(updatedUserRecord.favorites) ? updatedUserRecord.favorites : [],
  };
}

module.exports = {
  handleGetCurrentUser,
  handleUpdateProfile,
};
