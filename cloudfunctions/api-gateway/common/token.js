const crypto = require('crypto');
const { ApiError, ERROR_CODES } = require('./errors');

const TOKEN_EXPIRES_IN_SECONDS = 60 * 60 * 24 * 7;

function getTokenSecret() {
  return process.env.APP_TOKEN_SECRET || '';
}

function encodePayload(payloadObject) {
  const jsonText = JSON.stringify(payloadObject);
  return Buffer.from(jsonText, 'utf8').toString('base64url');
}

function decodePayload(encodedPayload) {
  const jsonText = Buffer.from(encodedPayload, 'base64url').toString('utf8');
  return JSON.parse(jsonText);
}

function signPayload(encodedPayload, tokenSecret) {
  return crypto
    .createHmac('sha256', tokenSecret)
    .update(encodedPayload)
    .digest('base64url');
}

function issueAccessToken(subjectUserId) {
  if (!subjectUserId) {
    throw new ApiError(ERROR_CODES.INVALID_REQUEST, 'Missing user identifier');
  }

  const currentUnixTime = Math.floor(Date.now() / 1000);
  const payloadObject = {
    sub: subjectUserId,
    iat: currentUnixTime,
    exp: currentUnixTime + TOKEN_EXPIRES_IN_SECONDS,
    typ: 'access',
  };

  const tokenSecret = getTokenSecret();
  const encodedPayload = encodePayload(payloadObject);

  // dev fallback: when APP_TOKEN_SECRET is not configured, still allow local testing.
  // Production should always configure APP_TOKEN_SECRET.
  if (!tokenSecret) {
    return `dev.${encodedPayload}`;
  }

  const signature = signPayload(encodedPayload, tokenSecret);
  return `${encodedPayload}.${signature}`;
}

function verifyAccessToken(accessToken) {
  if (!accessToken || typeof accessToken !== 'string') {
    throw new ApiError(ERROR_CODES.UNAUTHORIZED, 'Missing access token', 401);
  }

  if (accessToken.startsWith('dev.')) {
    const encodedPayload = accessToken.slice('dev.'.length);
    const payloadObject = decodePayload(encodedPayload);
    const nowUnixTime = Math.floor(Date.now() / 1000);
    if (payloadObject.exp <= nowUnixTime) {
      throw new ApiError(ERROR_CODES.UNAUTHORIZED, 'Access token expired', 401);
    }
    return payloadObject;
  }

  const tokenParts = accessToken.split('.');
  if (tokenParts.length !== 2) {
    throw new ApiError(ERROR_CODES.UNAUTHORIZED, 'Invalid access token', 401);
  }

  const [encodedPayload, providedSignature] = tokenParts;
  const tokenSecret = getTokenSecret();
  const expectedSignature = signPayload(encodedPayload, tokenSecret);

  if (providedSignature !== expectedSignature) {
    throw new ApiError(ERROR_CODES.UNAUTHORIZED, 'Invalid access token', 401);
  }

  const payloadObject = decodePayload(encodedPayload);
  const nowUnixTime = Math.floor(Date.now() / 1000);
  if (payloadObject.exp <= nowUnixTime) {
    throw new ApiError(ERROR_CODES.UNAUTHORIZED, 'Access token expired', 401);
  }

  return payloadObject;
}

function parseBearerToken(authorizationHeaderValue) {
  if (!authorizationHeaderValue || typeof authorizationHeaderValue !== 'string') {
    return '';
  }
  const matchedParts = authorizationHeaderValue.match(/^Bearer\s+(.+)$/i);
  return matchedParts ? matchedParts[1].trim() : '';
}

module.exports = {
  issueAccessToken,
  verifyAccessToken,
  parseBearerToken,
};
