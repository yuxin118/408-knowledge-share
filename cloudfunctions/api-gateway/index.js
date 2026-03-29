const cloud = require('wx-server-sdk');
cloud.init({ env: cloud.DYNAMIC_CURRENT_ENV });
const { ApiError, ERROR_CODES } = require('./common/errors');
const { createSuccessResponse, createErrorResponse } = require('./common/response');
const { handleMiniProgramLogin, handleDevelopmentLogin } = require('./routes/auth');
const { handleGetCurrentUser, handleUpdateProfile } = require('./routes/user');
const {
  handleGetSubjects,
  handleGetChapters,
  handleGetPointsByChapterId,
  handleGetPointContent,
  handleGetPointDetail,
  handleGetPointsByKpIds,
} = require('./routes/knowledge');
const { handleGetMyFavoriteItems, handleToggleFavorite } = require('./routes/favorites');
const { handleSubmitUserFeedback } = require('./routes/feedback');

function normalizeHeaders(maybeHeaders) {
  if (!maybeHeaders || typeof maybeHeaders !== 'object') {
    return {};
  }
  return maybeHeaders;
}

function parseQueryString(rawQueryString) {
  const out = {};
  if (!rawQueryString || typeof rawQueryString !== 'string') return out;

  const parts = rawQueryString.split('&');
  for (const part of parts) {
    if (!part) continue;
    const eqIndex = part.indexOf('=');
    if (eqIndex < 0) {
      out[decodeURIComponent(part)] = '';
      continue;
    }
    const key = decodeURIComponent(part.slice(0, eqIndex));
    const value = decodeURIComponent(part.slice(eqIndex + 1));
    out[key] = value;
  }
  return out;
}

function normalizePathAndQuery(rawPath) {
  if (!rawPath || typeof rawPath !== 'string') {
    return { path: '/', query: {} };
  }

  const [pathnameRaw, rawQueryString] = rawPath.split('?');
  const pathname = pathnameRaw && pathnameRaw.startsWith('/') ? pathnameRaw : `/${pathnameRaw || ''}`;
  return {
    path: pathname,
    query: parseQueryString(rawQueryString),
  };
}

/** HTTP 访问若挂在 /api-gateway 下，平台可能传入 /api-gateway/health，需归一成 /health 再路由 */
const GATEWAY_MOUNT_PREFIX = '/api-gateway';

function stripGatewayMountPrefix(pathname) {
  if (!pathname || typeof pathname !== 'string') return '/';
  if (pathname === GATEWAY_MOUNT_PREFIX || pathname === `${GATEWAY_MOUNT_PREFIX}/`) {
    return '/';
  }
  if (pathname.startsWith(`${GATEWAY_MOUNT_PREFIX}/`)) {
    const rest = pathname.slice(GATEWAY_MOUNT_PREFIX.length);
    return rest && rest.startsWith('/') ? rest : `/${rest || ''}`;
  }
  return pathname;
}

function parseRequestBody(event) {
  if (!event || typeof event !== 'object') {
    return {};
  }
  if (!Object.prototype.hasOwnProperty.call(event, 'body')) {
    return {};
  }

  let rawBody = event.body;
  if (rawBody === null || rawBody === undefined) {
    return {};
  }
  if (typeof rawBody !== 'string') {
    return typeof rawBody === 'object' && !Array.isArray(rawBody) ? rawBody : {};
  }

  // API 网关常见：body 为 base64
  if (event.isBase64Encoded) {
    try {
      rawBody = Buffer.from(rawBody, 'base64').toString('utf8');
    } catch {
      throw new ApiError(ERROR_CODES.INVALID_REQUEST, 'Invalid base64 body');
    }
  }

  const trimmed = rawBody.trim();
  if (!trimmed) {
    return {};
  }

  // 非 JSON（如 HTML 错误页）会触发 Unexpected token '<'
  if (trimmed[0] === '<') {
    throw new ApiError(ERROR_CODES.INVALID_REQUEST, 'Request body must be JSON, not HTML or plain text');
  }

  try {
    return JSON.parse(trimmed);
  } catch {
    throw new ApiError(ERROR_CODES.INVALID_REQUEST, 'Invalid JSON body');
  }
}

function resolveRequestContext(event) {
  const rawPath = event.path || event.requestPath || '/';
  const { path: rawRequestPath, query } = normalizePathAndQuery(rawPath);
  const requestPath = stripGatewayMountPrefix(rawRequestPath);
  const requestHeaders = normalizeHeaders(event.headers);
  const requestBody = parseRequestBody(event);
  const requestMethod = String(event.httpMethod || event.method || 'GET').toUpperCase();

  const eventQuery = event.query || event.queryStringParameters || {};
  const mergedQuery = { ...(query || {}) };
  if (eventQuery && typeof eventQuery === 'object') {
    for (const [key, value] of Object.entries(eventQuery)) {
      if (value === undefined || value === null) continue;
      mergedQuery[key] = typeof value === 'string' ? value : String(value);
    }
  }

  return {
    path: requestPath,
    query: mergedQuery,
    httpMethod: requestMethod,
    headers: requestHeaders,
    requestBody,
    wxContext: cloud.getWXContext(),
  };
}

async function routeRequest(requestContext) {
  if (requestContext.path === '/health') {
    return { now: Date.now(), status: 'ok' };
  }

  if (requestContext.path === '/auth/wx-context-login') {
    return handleMiniProgramLogin(requestContext);
  }

  if (requestContext.path === '/auth/dev-login') {
    return handleDevelopmentLogin(requestContext);
  }

  if (requestContext.path === '/user/me') {
    return handleGetCurrentUser(requestContext);
  }

  if (requestContext.path === '/user/update-profile') {
    return handleUpdateProfile(requestContext);
  }

  if (requestContext.path === '/user/feedback') {
    return handleSubmitUserFeedback(requestContext);
  }

  if (requestContext.path === '/knowledge/subjects') {
    return handleGetSubjects(requestContext);
  }

  if (requestContext.path === '/knowledge/chapters') {
    return handleGetChapters(requestContext);
  }

  if (requestContext.path === '/knowledge/points') {
    return handleGetPointsByChapterId(requestContext);
  }

  if (requestContext.path === '/knowledge/point-content') {
    return handleGetPointContent(requestContext);
  }

  if (requestContext.path === '/knowledge/point-detail') {
    return handleGetPointDetail(requestContext);
  }

  if (requestContext.path === '/knowledge/points-by-kp-ids') {
    return handleGetPointsByKpIds(requestContext);
  }

  if (requestContext.path === '/favorites/my-items') {
    return handleGetMyFavoriteItems(requestContext);
  }

  if (requestContext.path === '/favorites/toggle') {
    return handleToggleFavorite(requestContext);
  }

  throw new ApiError(ERROR_CODES.NOT_FOUND, 'Route not found', 404);
}

exports.main = async (event) => {
  try {
    const requestContext = resolveRequestContext(event);
    const data = await routeRequest(requestContext);
    return createSuccessResponse(data);
  } catch (error) {
    console.error('[api-gateway] request failed', {
      message: error && error.message ? error.message : 'unknown error',
      code: error && error.code ? error.code : 'INTERNAL_ERROR',
    });
    return createErrorResponse(error);
  }
};
