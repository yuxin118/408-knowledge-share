const { ApiError, ERROR_CODES } = require('../common/errors');
const {
  fetchSubjects,
  fetchChaptersBySubjectId,
  fetchKnowledgePointsByChapterId,
  fetchKnowledgePointByKpId,
  fetchKnowledgePointsByKpIds,
  fetchKnowledgeContentByContentId,
  resolveKnowledgeBlocksForView,
  pendingKnowledgeContentHtml,
} = require('../services/knowledge-service');
const { parseBearerToken, verifyAccessToken } = require('../common/token');
const { findUserByOpenId } = require('../services/user-service');

function assertQueryHasString(query, key) {
  const value = query && typeof query[key] === 'string' ? query[key] : '';
  if (!value.trim()) {
    throw new ApiError(ERROR_CODES.INVALID_REQUEST, `${key} is required`);
  }
  return value.trim();
}

function getAuthorizationOpenIdIfValid(requestContext) {
  const authorizationHeaderValue =
    requestContext.headers.authorization || requestContext.headers.Authorization || '';
  const accessToken = parseBearerToken(authorizationHeaderValue);
  if (!accessToken) return null;

  try {
    const tokenPayload = verifyAccessToken(accessToken);
    return tokenPayload.sub;
  } catch {
    return null;
  }
}

async function handleGetSubjects(requestContext) {
  if (requestContext.httpMethod !== 'GET') {
    throw new ApiError(ERROR_CODES.METHOD_NOT_ALLOWED, 'Method not allowed', 405);
  }
  return await fetchSubjects();
}

async function handleGetChapters(requestContext) {
  if (requestContext.httpMethod !== 'GET') {
    throw new ApiError(ERROR_CODES.METHOD_NOT_ALLOWED, 'Method not allowed', 405);
  }
  const subjectId = assertQueryHasString(requestContext.query, 'subjectId');
  const chapters = await fetchChaptersBySubjectId(subjectId);
  return chapters;
}

async function handleGetPointsByChapterId(requestContext) {
  if (requestContext.httpMethod !== 'GET') {
    throw new ApiError(ERROR_CODES.METHOD_NOT_ALLOWED, 'Method not allowed', 405);
  }
  const chapterId = assertQueryHasString(requestContext.query, 'chapterId');
  const points = await fetchKnowledgePointsByChapterId(chapterId);
  return points;
}

async function handleGetPointContent(requestContext) {
  if (requestContext.httpMethod !== 'GET') {
    throw new ApiError(ERROR_CODES.METHOD_NOT_ALLOWED, 'Method not allowed', 405);
  }
  const contentId = assertQueryHasString(requestContext.query, 'contentId');
  const doc = await fetchKnowledgeContentByContentId(contentId);
  if (!doc) {
    return {
      renderMode: 'pending',
      contentHtml: pendingKnowledgeContentHtml(),
      contentBlocks: [],
      contentImageUrls: [],
    };
  }

  const blocksResolved = await resolveKnowledgeBlocksForView(doc.blocks || []);
  if (!blocksResolved || blocksResolved.length === 0) {
    return {
      renderMode: 'pending',
      contentHtml: pendingKnowledgeContentHtml(),
      contentBlocks: [],
      contentImageUrls: [],
    };
  }

  const contentImageUrls = blocksResolved
    .filter((b) => b && b.type === 'image')
    .map((b) => b.src);

  return {
    renderMode: 'blocks',
    contentHtml: '',
    contentBlocks: blocksResolved,
    contentImageUrls,
  };
}

async function handleGetPointDetail(requestContext) {
  if (requestContext.httpMethod !== 'GET') {
    throw new ApiError(ERROR_CODES.METHOD_NOT_ALLOWED, 'Method not allowed', 405);
  }

  const kpId = assertQueryHasString(requestContext.query, 'kpId');
  const kpIndexHintRaw = requestContext.query && requestContext.query.kpIndexHint;
  const kpIndexHint = kpIndexHintRaw ? parseInt(kpIndexHintRaw, 10) : -1;

  const kpDoc = await fetchKnowledgePointByKpId(kpId);
  if (!kpDoc) {
    throw new ApiError(ERROR_CODES.NOT_FOUND, 'Knowledge point not found', 404);
  }

  const subjectId = kpDoc.subject_id;
  const chapterId = kpDoc.chapter_id;

  const rows = await fetchKnowledgePointsByChapterId(chapterId);
  const knowledgeList = rows.map((k) => ({
    kp_id: k.kp_id,
    name: k.name,
    content_id: k.content_id,
  }));

  if (knowledgeList.length === 0) {
    throw new ApiError(ERROR_CODES.NOT_FOUND, 'Chapter has no knowledge points', 404);
  }

  let kpIndex = knowledgeList.findIndex((r) => r.kp_id === kpId);
  if (kpIndex < 0) kpIndex = 0;

  if (Number.isFinite(kpIndexHint) && kpIndexHint >= 0 && kpIndexHint < knowledgeList.length) {
    if (knowledgeList[kpIndexHint] && knowledgeList[kpIndexHint].kp_id === kpId) {
      kpIndex = kpIndexHint;
    }
  }

  const current = knowledgeList[kpIndex];

  const subjectName = kpDoc.subject_name || '';
  const chapterName = kpDoc.chapter_name || '';
  const chapterParts = String(chapterId).split('-');
  const chapterNum = chapterParts.length > 1 ? parseInt(chapterParts[1] || '1', 10) : 1;

  const contentState = await (async () => {
    const contentId = current.content_id;
    const contentDoc = await fetchKnowledgeContentByContentId(contentId);
    if (!contentDoc || !Array.isArray(contentDoc.blocks) || contentDoc.blocks.length === 0) {
      return {
        renderMode: 'pending',
        contentHtml: pendingKnowledgeContentHtml(),
        contentBlocks: [],
        contentImageUrls: [],
      };
    }

    const resolvedBlocks = await resolveKnowledgeBlocksForView(contentDoc.blocks || []);
    if (!resolvedBlocks || resolvedBlocks.length === 0) {
      return {
        renderMode: 'pending',
        contentHtml: pendingKnowledgeContentHtml(),
        contentBlocks: [],
        contentImageUrls: [],
      };
    }

    const contentImageUrls = resolvedBlocks
      .filter((b) => b && b.type === 'image')
      .map((b) => b.src);

    return {
      renderMode: 'blocks',
      contentHtml: '',
      contentBlocks: resolvedBlocks,
      contentImageUrls,
    };
  })();

  const openId = getAuthorizationOpenIdIfValid(requestContext);
  let isFavorited = false;
  if (openId) {
    const userRecord = await findUserByOpenId(openId);
    const favorites = userRecord && Array.isArray(userRecord.favorites) ? userRecord.favorites : [];
    isFavorited = favorites.includes(current.kp_id);
  }

  return {
    subjectId,
    subjectName,
    chapterId,
    chapterName,
    chapterNum,
    kpId: current.kp_id,
    knowledgeName: current.name,
    kpIndex,
    ...contentState,
    isFavorited,
    hasPrev: kpIndex > 0,
    hasNext: kpIndex < knowledgeList.length - 1,
    knowledgeList,
  };
}

module.exports = {
  handleGetSubjects,
  handleGetChapters,
  handleGetPointsByChapterId,
  handleGetPointContent,
  handleGetPointDetail,
  handleGetPointsByKpIds: async (requestContext) => {
    if (requestContext.httpMethod !== 'GET') {
      throw new ApiError(ERROR_CODES.METHOD_NOT_ALLOWED, 'Method not allowed', 405);
    }
    const kpIdsRaw = assertQueryHasString(requestContext.query, 'kpIds');
    const kpIds = kpIdsRaw
      .split(',')
      .map((x) => x.trim())
      .filter(Boolean);
    return await fetchKnowledgePointsByKpIds(kpIds);
  },
};

