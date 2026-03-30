const https = require('https');
const { URL } = require('url');
const { ApiError, ERROR_CODES } = require('../common/errors');
const { issueAccessToken } = require('../common/token');
const { getOrCreateUserByOpenId } = require('../services/user-service');

function assertMethod(httpMethod, expectedMethod) {
  if (httpMethod !== expectedMethod) {
    throw new ApiError(ERROR_CODES.METHOD_NOT_ALLOWED, 'Method not allowed', 405);
  }
}

function buildAuthPayload(openId, userRecord, isNewUser) {
  const accessToken = issueAccessToken(openId);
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

/** 微信开放平台「移动应用」AppID / AppSecret（与小程序凭证不同） */
function getWeChatOpenAppCredentials() {
  const appId =
    process.env.WECHAT_OPEN_APP_ID ||
    process.env.WECHAT_APP_ID ||
    process.env.WECHAT_OPEN_APPID ||
    '';
  const secret =
    process.env.WECHAT_OPEN_APP_SECRET ||
    process.env.WECHAT_APP_SECRET ||
    process.env.WECHAT_OPEN_SECRET ||
    '';
  return {
    appId: typeof appId === 'string' ? appId.trim() : '',
    secret: typeof secret === 'string' ? secret.trim() : '',
  };
}

function fetchJsonFromHttps(urlString) {
  return new Promise((resolve, reject) => {
    https
      .get(urlString, (res) => {
        let raw = '';
        res.on('data', (chunk) => {
          raw += chunk;
        });
        res.on('end', () => {
          try {
            resolve(JSON.parse(raw));
          } catch (err) {
            reject(err);
          }
        });
      })
      .on('error', reject);
  });
}

async function exchangeOAuthCodeForOpenId(jsCode) {
  const { appId, secret } = getWeChatOpenAppCredentials();
  if (!appId || !secret) {
    throw new ApiError(
      ERROR_CODES.INTERNAL_ERROR,
      'Server WeChat open platform app credentials are not configured',
      500
    );
  }
  const u = new URL('https://api.weixin.qq.com/sns/oauth2/access_token');
  u.searchParams.set('appid', appId);
  u.searchParams.set('secret', secret);
  u.searchParams.set('code', jsCode);
  u.searchParams.set('grant_type', 'authorization_code');
  const json = await fetchJsonFromHttps(u.toString());
  if (json.errcode) {
    const msg = json.errmsg ? String(json.errmsg) : 'oauth2 access_token failed';
    throw new ApiError(ERROR_CODES.UNAUTHORIZED, msg, 401);
  }
  if (!json.openid) {
    throw new ApiError(ERROR_CODES.UNAUTHORIZED, 'WeChat did not return openid', 401);
  }
  return json;
}

async function verifyWeChatSnsAuth(accessToken, openId) {
  const u = new URL('https://api.weixin.qq.com/sns/auth');
  u.searchParams.set('access_token', accessToken);
  u.searchParams.set('openid', openId);
  const json = await fetchJsonFromHttps(u.toString());
  if (json.errcode !== 0) {
    const msg = json.errmsg ? String(json.errmsg) : 'sns auth failed';
    throw new ApiError(ERROR_CODES.UNAUTHORIZED, msg, 401);
  }
}

/**
 * uni-app App 端微信登录：
 * - 优先使用 code（oauth2/access_token）
 * - 否则使用 accessToken + openId（客户端 authResult，服务端 sns/auth 校验）
 */
async function handleWeChatAppLogin(requestContext) {
  assertMethod(requestContext.httpMethod, 'POST');
  const body = requestContext.requestBody || {};
  const code = typeof body.code === 'string' ? body.code.trim() : '';
  const accessToken = typeof body.accessToken === 'string' ? body.accessToken.trim() : '';
  const openId = typeof body.openId === 'string' ? body.openId.trim() : '';

  let resolvedOpenId = '';

  if (code) {
    const session = await exchangeOAuthCodeForOpenId(code);
    resolvedOpenId = session.openid;
  } else if (accessToken && openId) {
    await verifyWeChatSnsAuth(accessToken, openId);
    resolvedOpenId = openId;
  } else {
    throw new ApiError(ERROR_CODES.INVALID_REQUEST, 'code or (accessToken and openId) is required');
  }

  const { userRecord, isNewUser } = await getOrCreateUserByOpenId(resolvedOpenId);
  return buildAuthPayload(resolvedOpenId, userRecord, isNewUser);
}

async function handleDevelopmentLogin(requestContext) {
  assertMethod(requestContext.httpMethod, 'POST');
  const requestBody = requestContext.requestBody || {};
  const userOpenId = typeof requestBody.openId === 'string' ? requestBody.openId.trim() : '';

  if (!userOpenId) {
    throw new ApiError(ERROR_CODES.INVALID_REQUEST, 'openId is required');
  }

  const { userRecord, isNewUser } = await getOrCreateUserByOpenId(userOpenId);
  return buildAuthPayload(userOpenId, userRecord, isNewUser);
}

module.exports = {
  handleWeChatAppLogin,
  handleDevelopmentLogin,
};
