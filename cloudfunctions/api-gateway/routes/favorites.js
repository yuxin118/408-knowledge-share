const { ApiError, ERROR_CODES } = require('../common/errors');
const { parseBearerToken, verifyAccessToken } = require('../common/token');
const { getFavoritesByOpenId, setFavoritesByOpenId, findUserByOpenId } = require('../services/user-service');
const { fetchKnowledgePointsByKpIds } = require('../services/knowledge-service');

function getAuthenticatedOpenIdOrThrow(requestContext) {
  const authorizationHeaderValue =
    requestContext.headers.authorization || requestContext.headers.Authorization || '';
  const accessToken = parseBearerToken(authorizationHeaderValue);
  const tokenPayload = verifyAccessToken(accessToken);
  return tokenPayload.sub;
}

async function handleGetMyFavoriteItems(requestContext) {
  if (requestContext.httpMethod !== 'GET') {
    throw new ApiError(ERROR_CODES.METHOD_NOT_ALLOWED, 'Method not allowed', 405);
  }

  const openId = getAuthenticatedOpenIdOrThrow(requestContext);
  const kpIds = await getFavoritesByOpenId(openId);

  const kpDocs = kpIds.length > 0 ? await fetchKnowledgePointsByKpIds(kpIds) : [];
  const byKpId = new Map((kpDocs || []).map((k) => [k.kp_id, k]));

  // 保持与 favorites 数组一致的顺序，便于前后切换展示
  const items = kpIds.map((kpId) => {
    const kp = byKpId.get(kpId);
    if (!kp) {
      return { kpId, name: kpId, subjectId: '', chapterId: '', chapterLabel: '' };
    }

    const chapterParts = String(kp.chapter_id || '').split('-');
    const chapterNum = chapterParts.length > 1 ? chapterParts[1] : '';
    const chapterName = kp.chapter_name || '';
    const chapterLabel = chapterNum ? `第${chapterNum}章 · ${chapterName}` : chapterName;

    return {
      kpId: kp.kp_id,
      name: kp.name,
      subjectId: kp.subject_id,
      chapterId: kp.chapter_id,
      chapterLabel,
    };
  });

  return {
    items,
    total: items.length,
  };
}

async function handleToggleFavorite(requestContext) {
  if (requestContext.httpMethod !== 'POST') {
    throw new ApiError(ERROR_CODES.METHOD_NOT_ALLOWED, 'Method not allowed', 405);
  }

  const openId = getAuthenticatedOpenIdOrThrow(requestContext);
  const requestBody = requestContext.requestBody || {};
  const kpId = typeof requestBody.kpId === 'string' ? requestBody.kpId.trim() : '';
  if (!kpId) {
    throw new ApiError(ERROR_CODES.INVALID_REQUEST, 'kpId is required');
  }

  const existingUser = await findUserByOpenId(openId);
  if (!existingUser) {
    throw new ApiError(ERROR_CODES.NOT_FOUND, 'User not found', 404);
  }

  const currentFavorites = Array.isArray(existingUser.favorites) ? existingUser.favorites : [];
  const set = new Set(currentFavorites.filter((x) => typeof x === 'string'));
  if (set.has(kpId)) {
    set.delete(kpId);
  } else {
    set.add(kpId);
  }

  const nextFavorites = Array.from(set);
  const finalFavorites = await setFavoritesByOpenId(openId, nextFavorites);

  return {
    isFavorited: finalFavorites.includes(kpId),
    favorites: finalFavorites,
  };
}

module.exports = {
  handleGetMyFavoriteItems,
  handleToggleFavorite,
};

